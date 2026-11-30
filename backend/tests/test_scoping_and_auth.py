from fastapi.testclient import TestClient
from sqlalchemy import select

from app.core.crypto import decrypt_data
from app.core.permissions import ActionPermission, get_user_permissions
from app.core.security import create_access_token
from app.db.models import Property, User


def test_health_and_readiness(client: TestClient):
    res = client.get("/health")
    assert res.status_code == 200
    assert res.json()["status"] == "ok"

    res = client.get("/ready")
    assert res.status_code == 200
    assert res.json()["status"] == "ready"

def test_customer_registration_and_login_flow(client: TestClient, db_session):
    missing_dob = client.post(
        "/api/v1/auth/register",
        json={
            "email": "missing.dob@havenstays.com",
            "password": "StrongPassword123!@",
            "firstName": "Missing",
            "lastName": "DOB",
            "idDocumentType": "AADHAAR",
            "idDocumentNumber": "123456789012",
            "consent": True,
        },
    )
    assert missing_dob.status_code == 422

    # 1. Register customer
    reg_payload = {
        "email": "brandnew.guest@havenstays.com",
        "password": "StrongPassword123!@",
        "firstName": "New",
        "lastName": "Guest",
        "dateOfBirth": "1990-01-01",
        "idDocumentType": "AADHAAR",
        "idDocumentNumber": "123456789012",
        "consent": True,
    }
    reg_res = client.post("/api/v1/auth/register", json=reg_payload)
    assert reg_res.status_code == 202
    registered_user = db_session.scalar(
        select(User).where(User.email == "brandnew.guest@havenstays.com")
    )
    assert registered_user is not None
    assert registered_user.date_of_birth.isoformat() == "1990-01-01"
    assert registered_user.id_document_type == "AADHAAR"
    assert decrypt_data(registered_user.id_document_number_encrypted) == "123456789012"

    # Fetch token from dev outbox
    outbox_res = client.get("/api/v1/dev/outbox?destination=brandnew.guest@havenstays.com")
    assert outbox_res.status_code == 200
    outbox = outbox_res.json()
    assert len(outbox) >= 1
    raw_token = outbox[0]["body"].split("token=")[1].strip()

    # 2. Verify email
    ver_res = client.post("/api/v1/auth/verify-email", json={"token": raw_token})
    assert ver_res.status_code == 200
    ver_data = ver_res.json()
    assert "accessToken" in ver_data
    token = ver_data["accessToken"]

    # 3. GET /me profile
    me_res = client.get("/api/v1/me", headers={"Authorization": f"Bearer {token}"})
    assert me_res.status_code == 200
    assert me_res.json()["email"] == "brandnew.guest@havenstays.com"

    # 4. GET /me/overview (Registered no booking state)
    overview_res = client.get("/api/v1/me/overview", headers={"Authorization": f"Bearer {token}"})
    assert overview_res.status_code == 200
    overview_data = overview_res.json()
    assert overview_data["stage"] == "REGISTERED_NO_BOOKING"
    assert overview_data["bookingsCount"] == 0

    # 5. Sign in
    login_res = client.post("/api/v1/auth/login", json={
        "email": "brandnew.guest@havenstays.com",
        "password": "StrongPassword123!@"
    })
    assert login_res.status_code == 200
    assert "accessToken" in login_res.json()

def test_customer_registration_without_government_id(client: TestClient, db_session):
    email = "guest.without.id@havenstays.com"
    response = client.post(
        "/api/v1/auth/register",
        json={
            "email": email,
            "password": "StrongPassword123!@",
            "firstName": "Guest",
            "lastName": "Without ID",
            "dateOfBirth": "1990-01-01",
            "consent": True,
        },
    )

    assert response.status_code == 202
    registered_user = db_session.scalar(select(User).where(User.email == email))
    assert registered_user is not None
    assert registered_user.id_document_type is None
    assert registered_user.id_document_number_encrypted is None

def test_customer_token_rejected_on_admin_routes(client: TestClient):
    """Audience separation test: customer token must be rejected on /admin/* routes"""
    login_res = client.post("/api/v1/auth/login", json={
        "email": "guest.nobooking1@gmail.com",
        "password": "CustomerPass123!@"
    })
    if login_res.status_code != 200:
        # Register or grab valid customer
        client.post("/api/v1/auth/register", json={
            "email": "aud.test@customer.com",
            "password": "CustomerPass123!@",
            "firstName": "Audit",
            "lastName": "Test",
            "dateOfBirth": "1990-01-01",
            "idDocumentType": "PAN",
            "idDocumentNumber": "ABCDE1234F",
            "consent": True,
        })
        login_res = client.post("/api/v1/auth/login", json={
            "email": "aud.test@customer.com",
            "password": "CustomerPass123!@"
        })

    token = login_res.json()["accessToken"]

    # Attempt to access admin routes
    res = client.get("/api/v1/admin/me", headers={"Authorization": f"Bearer {token}"})
    assert res.status_code in (401, 403)

    res2 = client.get("/api/v1/admin/properties", headers={"Authorization": f"Bearer {token}"})
    assert res2.status_code in (401, 403)

    res3 = client.get("/api/v1/admin/users", headers={"Authorization": f"Bearer {token}"})
    assert res3.status_code in (401, 403)

def test_admin_mfa_step(client: TestClient):
    """Admin login requires MFA step when enforced"""
    res = client.post("/api/v1/admin/auth/login", json={
        "identifier": "admin@havenstays.com",
        "password": "AdminSecurePass123!"
    })
    assert res.status_code == 200
    data = res.json()
    assert data["requiresMfa"] is True
    assert "mfaChallengeToken" in data

def test_admin_login_does_not_accept_username(client: TestClient):
    response = client.post(
        "/api/v1/admin/auth/login",
        json={"identifier": "admin_legacy", "password": "AdminSecurePass123!"},
    )
    assert response.status_code == 401

def test_staff_scoping_and_cross_property_access(client: TestClient, db_session):
    """
    Staff assigned to HQ-01 only:
    - sees only HQ-01 in GET /admin/properties
    - accessing out-of-scope user returns 404 (not 403)
    - invalid X-Property-Id returns 403
    - no-booking user does NOT appear for Staff
    """
    # Staff assigned to HQ-01
    staff_res = client.post("/api/v1/admin/auth/login", json={
        "identifier": "staff.desk@havenstays.local",
        "password": "StaffDesk2026!#"
    })
    assert staff_res.status_code == 200
    staff_token = staff_res.json()["accessToken"]
    headers = {"Authorization": f"Bearer {staff_token}"}

    # 1. Properties: should only return 1 property (HQ-01)
    props_res = client.get("/api/v1/admin/properties", headers=headers)
    assert props_res.status_code == 200
    props = props_res.json()
    assert len(props) == 1
    assert props[0]["code"] == "HQ-01"

    # Retrieve HQ-02 ID from DB
    hq02 = db_session.scalar(select(Property).where(Property.code == "HQ-02"))
    assert hq02 is not None

    # 2. Sending invalid or out-of-scope X-Property-Id (HQ-02) returns 403
    res_forbidden = client.get("/api/v1/admin/users", headers={
        "Authorization": f"Bearer {staff_token}",
        "X-Property-Id": hq02.id
    })
    assert res_forbidden.status_code == 403

    # 3. Cross-property read returns 404
    # Julian Thorne is linked only to HQ-02
    hostel_guest = db_session.scalar(select(User).where(User.email == "guest.hostel@gmail.com"))
    assert hostel_guest is not None

    cross_res = client.get(f"/api/v1/admin/users/{hostel_guest.id}", headers=headers)
    assert cross_res.status_code == 404
    assert cross_res.json()["error"]["code"] == "NOT_FOUND"

    # 4. No-booking user should NOT appear in Staff's user list
    users_res = client.get("/api/v1/admin/users", headers=headers)
    assert users_res.status_code == 200
    user_emails = [u["email"] for u in users_res.json()["items"]]
    assert "guest.nobooking1@gmail.com" not in user_emails
    assert "guest.nobooking2@gmail.com" not in user_emails

    # 5. Staff trying to filter by 'registered_no_booking' segment gets 403
    seg_res = client.get("/api/v1/admin/users?segment=registered_no_booking", headers=headers)
    assert seg_res.status_code == 403


def test_staff_permissions_ignore_staff_role_and_empty_scope_is_empty(client: TestClient, db_session):
    front_desk_permissions = get_user_permissions("STAFF", "FRONT_DESK")
    maintenance_permissions = get_user_permissions("STAFF", "MAINTENANCE")
    assert front_desk_permissions == maintenance_permissions
    assert ActionPermission.VIEW_USERS in front_desk_permissions
    assert ActionPermission.MANAGE_PROPERTIES not in front_desk_permissions
    assert ActionPermission.ONBOARD_CUSTOMER not in front_desk_permissions

    staff = User(
        email="staff.unassigned@example.com",
        password_hash="not-used-in-this-test",
        role="STAFF",
        status="ACTIVE",
    )
    db_session.add(staff)
    db_session.commit()
    token = create_access_token(subject=staff.id, audience="admin", role="STAFF")
    headers = {"Authorization": f"Bearer {token}"}

    properties = client.get("/api/v1/admin/properties", headers=headers)
    users = client.get("/api/v1/admin/users", headers=headers)
    assert properties.status_code == 200
    assert properties.json() == []
    assert users.status_code == 200
    assert users.json()["items"] == []
    assert users.json()["total"] == 0


def test_staff_write_routes_are_blocked_globally(client: TestClient, db_session):
    staff = db_session.scalar(select(User).where(User.email == "frontdesk@havenstays.com"))
    token = create_access_token(subject=staff.id, audience="admin", role="STAFF")
    response = client.post(
        f"/api/v1/admin/users/{staff.id}/force-logout",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert response.status_code == 403


def test_admin_sees_all_and_unassigned_pool(client: TestClient, db_session):
    """
    Admin:
    - sees all properties
    - sees all users, including the no-booking unassigned pool
    """
    # Create Admin access token directly
    admin_user = db_session.scalar(select(User).where(User.email == "admin@havenstays.com"))
    token = create_access_token(
        subject=admin_user.id,
        audience="admin",
        role="ADMIN",
    )
    headers = {"Authorization": f"Bearer {token}"}

    # 1. Sees all properties
    props_res = client.get("/api/v1/admin/properties", headers=headers)
    assert props_res.status_code == 200
    assert len(props_res.json()) >= 2

    # 2. Sees unassigned no-booking customer
    seg_res = client.get("/api/v1/admin/users?segment=registered_no_booking", headers=headers)
    assert seg_res.status_code == 200
    seg_items = seg_res.json()["items"]
    seg_emails = [u["email"] for u in seg_items]
    assert "guest.nobooking1@gmail.com" in seg_emails

    selected_property_id = props_res.json()[0]["id"]
    property_admins = client.get(
        "/api/v1/admin/users",
        headers={**headers, "X-Property-Id": selected_property_id},
        params={"role": "ADMIN"},
    )
    assert property_admins.status_code == 200
    assert "admin@havenstays.com" in {
        user["email"] for user in property_admins.json()["items"]
    }

    # 3. Can read any user details
    hostel_guest = db_session.scalar(select(User).where(User.email == "guest.hostel@gmail.com"))
    detail_res = client.get(f"/api/v1/admin/users/{hostel_guest.id}", headers=headers)
    assert detail_res.status_code == 200
    assert detail_res.json()["email"] == "guest.hostel@gmail.com"
