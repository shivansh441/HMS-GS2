from datetime import date, timedelta
from uuid import uuid4

from fastapi.testclient import TestClient
from sqlalchemy import select

from app.core.security import create_access_token
from app.db.models import MessFacility, User


def _admin_headers(db_session) -> dict[str, str]:
    admin = db_session.scalar(select(User).where(User.email == "admin@havenstays.local"))
    assert admin is not None
    token = create_access_token(subject=admin.id, audience="admin", role=admin.role)
    return {"Authorization": f"Bearer {token}"}


def _create_mess_enabled_hostel(client: TestClient, headers: dict[str, str]) -> dict:
    suffix = uuid4().hex[:8]
    response = client.post(
        "/api/v1/properties",
        headers=headers,
        json={
            "name": f"Mess Test {suffix}",
            "type": "HOSTEL_BOYS",
            "floors": 1,
            "address": "1 Mess Road",
            "city": f"Mess{suffix}",
            "state": "Test State",
            "pincode": "10000",
            "contactPhone": "1234567890",
            "timezone": "Asia/Kolkata",
        },
    )
    assert response.status_code == 201, response.text
    prop = response.json()
    fee_response = client.post(
        f"/api/v1/properties/{prop['id']}/fee-configs",
        headers=headers,
        json={
            "feeType": "MESS_FEE",
            "name": "Monthly Mess",
            "amount": "1250.00",
            "isMandatory": True,
            "isActive": True,
        },
    )
    assert fee_response.status_code == 201, fee_response.text
    return prop


def test_mess_facility_default_meals_and_future_menu(client: TestClient, db_session):
    headers = _admin_headers(db_session)
    prop = _create_mess_enabled_hostel(client, headers)
    facilities_response = client.get(
        "/api/v1/mess/facilities",
        headers=headers,
        params={"propertyId": prop["id"]},
    )
    assert facilities_response.status_code == 200, facilities_response.text
    assert facilities_response.json() == []
    facility_response = client.post(
        "/api/v1/mess/facilities",
        headers=headers,
        json={"propertyId": prop["id"], "name": "Main Mess"},
    )
    assert facility_response.status_code == 201, facility_response.text
    facility = facility_response.json()
    assert facility["isDefault"] is True
    assert client.get(
        "/api/v1/mess/facilities",
        headers=headers,
        params={"propertyId": prop["id"]},
    ).json() == [facility]
    snake_case_facilities = client.get(
        "/api/v1/mess/facilities",
        headers=headers,
        params={"property_id": prop["id"]},
    )
    assert snake_case_facilities.status_code == 200
    assert len(snake_case_facilities.json()) == 1

    second_facility_response = client.post(
        "/api/v1/mess/facilities",
        headers=headers,
        json={"propertyId": prop["id"], "name": "Annex Mess", "capacity": 40},
    )
    assert second_facility_response.status_code == 409
    assert db_session.scalar(
        select(MessFacility).where(
            MessFacility.property_id == prop["id"],
            MessFacility.is_default.is_(True),
        )
    ).id == facility["id"]

    meal_response = client.post(
        "/api/v1/mess/meals",
        headers=headers,
        json={
            "name": "Vegetable Poha",
            "category": "BREAKFAST",
            "dietaryType": "VEG",
            "ingredients": "Rice flakes, vegetables",
        },
    )
    assert meal_response.status_code == 201, meal_response.text
    meal = meal_response.json()
    tomorrow = (date.today() + timedelta(days=1)).isoformat()
    menu_response = client.post(
        f"/api/v1/mess/{facility['id']}/menu",
        headers=headers,
        json={"scheduledDate": tomorrow, "mealItemIds": [meal["id"]]},
    )
    assert menu_response.status_code == 200, menu_response.text
    assert menu_response.json()["items"][0]["mealItem"]["name"] == "Vegetable Poha"
    repeated_menu_response = client.post(
        f"/api/v1/mess/{facility['id']}/menu",
        headers=headers,
        json={"scheduledDate": tomorrow, "mealItemIds": [meal["id"]]},
    )
    assert repeated_menu_response.status_code == 200, repeated_menu_response.text
    assert len(repeated_menu_response.json()["items"]) == 1
    fetched_menu = client.get(
        f"/api/v1/mess/{facility['id']}/menu",
        headers=headers,
        params={"date": tomorrow},
    )
    assert fetched_menu.status_code == 200
    assert fetched_menu.json()["items"][0]["mealCategory"] == "BREAKFAST"

    past_menu_response = client.post(
        f"/api/v1/mess/{facility['id']}/menu",
        headers=headers,
        json={"scheduledDate": (date.today() - timedelta(days=1)).isoformat(), "mealItemIds": []},
    )
    assert past_menu_response.status_code == 400

    update_meal_response = client.put(
        f"/api/v1/mess/meals/{meal['id']}",
        headers=headers,
        json={"dietaryType": "EGGETARIAN"},
    )
    assert update_meal_response.status_code == 200, update_meal_response.text
    assert update_meal_response.json()["dietaryType"] == "EGGETARIAN"
    preserved_menu = client.get(
        f"/api/v1/mess/{facility['id']}/menu",
        headers=headers,
        params={"date": tomorrow},
    )
    assert preserved_menu.status_code == 200
    assert preserved_menu.json()["items"][0]["mealItem"]["name"] == "Vegetable Poha"
    assert preserved_menu.json()["items"][0]["mealItem"]["dietaryType"] == "VEG"
    delete_scheduled_meal = client.delete(
        f"/api/v1/mess/meals/{meal['id']}",
        headers=headers,
    )
    assert delete_scheduled_meal.status_code == 409


def test_mess_expenses_are_scoped_to_the_selected_month(client: TestClient, db_session):
    headers = _admin_headers(db_session)
    prop = _create_mess_enabled_hostel(client, headers)
    facility_response = client.post(
        "/api/v1/mess/facilities",
        headers=headers,
        json={"propertyId": prop["id"], "name": "Main Mess"},
    )
    assert facility_response.status_code == 201, facility_response.text
    mess_id = facility_response.json()["id"]
    current_month = date.today().strftime("%Y-%m")
    previous_month = (date.today().replace(day=1) - timedelta(days=1)).strftime("%Y-%m")
    expense_date = f"{current_month}-05"

    created = client.post(
        f"/api/v1/mess/{mess_id}/expenses",
        headers=headers,
        params={"month": current_month},
        json={
            "expenseDate": expense_date,
            "description": "Vegetables",
            "amount": "250.50",
        },
    )
    assert created.status_code == 201, created.text
    expense = created.json()
    assert expense["amount"] == "250.50"
    assert len(
        client.get(
            f"/api/v1/mess/{mess_id}/expenses",
            headers=headers,
            params={"month": current_month},
        ).json()
    ) == 1
    assert client.get(
        f"/api/v1/mess/{mess_id}/expenses",
        headers=headers,
        params={"month": previous_month},
    ).json() == []

    updated = client.put(
        f"/api/v1/mess/{mess_id}/expenses/{expense['id']}",
        headers=headers,
        params={"month": current_month},
        json={
            "expenseDate": expense_date,
            "description": "Vegetables and groceries",
            "amount": "300.00",
        },
    )
    assert updated.status_code == 200, updated.text
    assert updated.json()["description"] == "Vegetables and groceries"
    assert updated.json()["amount"] == "300.00"
    invalid_month_update = client.put(
        f"/api/v1/mess/{mess_id}/expenses/{expense['id']}",
        headers=headers,
        params={"month": previous_month},
        json={
            "expenseDate": f"{previous_month}-05",
            "description": "Wrong month",
            "amount": "10.00",
        },
    )
    assert invalid_month_update.status_code == 404


def test_mess_requires_active_mess_fee(client: TestClient, db_session):
    headers = _admin_headers(db_session)
    prop = _create_mess_enabled_hostel(client, headers)
    property_summary = client.get("/api/v1/admin/properties", headers=headers)
    assert property_summary.status_code == 200
    assert next(item for item in property_summary.json() if item["id"] == prop["id"])["hasMessFee"] is True
    fee_update = client.post(
        f"/api/v1/properties/{prop['id']}/fee-configs",
        headers=headers,
        json={
            "feeType": "MESS_FEE",
            "name": "Monthly Mess",
            "amount": "1250.00",
            "isMandatory": True,
            "isActive": False,
        },
    )
    assert fee_update.status_code == 201, fee_update.text
    property_summary = client.get("/api/v1/admin/properties", headers=headers)
    assert next(item for item in property_summary.json() if item["id"] == prop["id"])["hasMessFee"] is False
    facilities = client.get("/api/v1/mess/facilities", headers=headers)
    assert facilities.status_code == 200
    assert all(facility["propertyId"] != prop["id"] for facility in facilities.json())
    create_response = client.post(
        "/api/v1/mess/facilities",
        headers=headers,
        json={"propertyId": prop["id"], "name": "Main Mess"},
    )
    assert create_response.status_code == 404


def test_mess_menu_rejects_non_admin_and_non_mess_property(client: TestClient, db_session):
    headers = _admin_headers(db_session)
    suffix = uuid4().hex[:8]
    response = client.post(
        "/api/v1/properties",
        headers=headers,
        json={
            "name": f"Not Mess {suffix}",
            "type": "HOTEL",
            "floors": 1,
            "address": "1 Hotel Road",
            "city": f"Hotel{suffix}",
            "state": "Test State",
            "pincode": "10000",
            "contactPhone": "1234567890",
            "timezone": "Asia/Kolkata",
        },
    )
    assert response.status_code == 201, response.text
    create_facility = client.post(
        "/api/v1/mess/facilities",
        headers=headers,
        json={"propertyId": response.json()["id"], "name": "Hotel Mess"},
    )
    assert create_facility.status_code == 400

    staff = db_session.scalar(select(User).where(User.role == "STAFF"))
    assert staff is not None
    staff_token = create_access_token(subject=staff.id, audience="admin", role=staff.role)
    staff_response = client.get(
        "/api/v1/mess/facilities",
        headers={"Authorization": f"Bearer {staff_token}"},
    )
    assert staff_response.status_code == 403
