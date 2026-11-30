import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Link, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from '../lib/auth-context';
import { AdminLogin } from '../features/auth/AdminLogin';
import { Dashboard } from '../features/dashboard/Dashboard';
import { UserList } from '../features/users/UserList';
import { PropertyList } from '../features/properties/PropertyList';
import { PropertyInventory } from '../features/properties/PropertyInventory';
import { AdminSecurity } from '../features/security/AdminSecurity';
import { AuditLogs } from '../features/security/AuditLogs';
import { ReservationsBoard } from '../features/reservations/ReservationsBoard';
import { ReservationHistoryPage } from '../features/reservations/ReservationHistoryPage';
import { StaysAndBillingPage } from '../features/stays/StaysAndBillingPage';
import { StaffPayrollBoard } from '../features/staff/StaffPayrollBoard';
import { AdminMessPage } from '../features/mess/AdminMessPage';
import { WebsiteMonitor } from '../features/website/WebsiteMonitor';
import { canAccess, PermissionKey } from '../lib/permissions';
import { LoadingIndicator } from '../components/ui/LoadingIndicator';
import { OperationOverlay } from '../components/ui/OperationOverlay';
import {
  LayoutDashboard,
  Users,
  Building2,
  FileText,
  LogOut,
  Sun,
  Moon,
  Building,
  Receipt,
  Shield,
  AlertOctagon,
  Clock,
  WalletCards,
  Utensils,
  Globe2,
} from 'lucide-react';

// Route Guards
const RequireAuth: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100 dark:bg-slate-900">
        <LoadingIndicator label="Authenticating session" />
      </div>
    );
  }

  if (!user) {
    return <AdminLogin />;
  }

  return <>{children}</>;
};

const RequirePermission: React.FC<{ permission: PermissionKey; children: React.ReactNode }> = ({
  permission,
  children,
}) => {
  const { user } = useAuth();
  if (!user || !canAccess(user.role, user.staffRole, permission)) {
    return (
      <div className="p-8 bg-red-50 dark:bg-red-950/30 border border-red-300 dark:border-red-800 text-red-900 dark:text-red-300">
        <div className="flex items-center space-x-2 font-bold text-sm">
          <AlertOctagon className="w-5 h-5 text-red-600" />
          <span>403 Forbidden: Insufficient Permissions</span>
        </div>
        <p className="text-xs mt-2 text-red-700 dark:text-red-400">
          Your role (<span className="font-mono">{user?.role}</span>) does not have authorization to view this resource.
        </p>
      </div>
    );
  }
  return <>{children}</>;
};

// Layout Shell
const AdminLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    user,
    properties,
    allowedPropertyIds,
    selectedPropertyId,
    setSelectedPropertyId,
    logout,
    theme,
    setTheme,
    idleWarningVisible,
    idleCountdown,
    dismissIdleWarning,
  } = useAuth();
  const location = useLocation();
  const activeProperty = properties.find((property) => property.id === selectedPropertyId);
  const showMessManagement = selectedPropertyId === 'ALL'
    ? properties.some((property) => property.hasMessFee)
    : activeProperty?.hasMessFee === true;
  if (!user) return null;
  const showSystemSection =
    user.role === 'ADMIN' ||
    canAccess(user.role, user.staffRole, 'VIEW_AUDIT_LOGS') ||
    canAccess(user.role, user.staffRole, 'VIEW_SECURITY');

  return (
    <div className="h-screen overflow-hidden flex flex-col bg-slate-100 dark:bg-slate-900 text-slate-900 dark:text-slate-100">
      {/* Idle Logout Warning Modal */}
      {idleWarningVisible && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-800 border-2 border-red-600 max-w-sm w-full p-6 space-y-4">
            <div className="flex items-center space-x-2 text-red-600 font-bold text-sm">
              <Clock className="w-5 h-5" />
              <span>Session Inactivity Notice</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              You have been inactive. For compliance, your session will automatically terminate in{' '}
              <span className="font-mono font-bold text-red-600">{idleCountdown}s</span>.
            </p>
            <div className="flex space-x-2 pt-2">
              <button
                onClick={dismissIdleWarning}
                className="flex-1 py-1.5 bg-slate-900 text-white hover:bg-slate-800 text-xs font-bold rounded-none cursor-pointer uppercase"
              >
                Stay Signed In
              </button>
              <button
                onClick={logout}
                className="px-3 py-1.5 border border-slate-300 dark:border-slate-700 text-xs font-mono rounded-none cursor-pointer"
              >
                Sign Out Now
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Top Header */}
      <header className="h-14 bg-white dark:bg-slate-800 border-b border-slate-300 dark:border-slate-700 px-4 flex items-center justify-between z-10 shrink-0">
        <div className="flex items-center space-x-4">
          <div className="font-bold text-sm tracking-wider uppercase font-mono flex items-center space-x-2">
            <Shield className="w-4 h-4 text-blue-600" />
            <span>Haven Stays Admin</span>
          </div>

          {/* Property scope is sourced from the authenticated profile, never from an arbitrary stored ID. */}
          {properties.length > 0 && <div className="flex items-center space-x-2 border-l border-slate-200 dark:border-slate-700 pl-4">
            <Building className="w-3.5 h-3.5 text-slate-400" />
            <label htmlFor="property-switcher" className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Property Scope:
            </label>
            <select
              id="property-switcher"
              value={selectedPropertyId || (properties.length > 1 ? 'ALL' : properties[0].id)}
              onChange={(e) => setSelectedPropertyId(e.target.value === 'ALL' ? 'ALL' : e.target.value)}
              className="bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-mono px-2 py-1 rounded-none text-slate-900 dark:text-white focus:outline-none focus:border-blue-600"
            >
              {properties.length > 1 && <option value="ALL">All my properties ({properties.length})</option>}
              {properties.map((p) => (
                <option key={p.id} value={p.id}>
                  [{p.code}] {p.name}
                </option>
              ))}
            </select>
          </div>}
        </div>

        {/* Right Header items */}
        <div className="flex items-center space-x-3 text-xs">
          {/* User badge */}
          <div className="text-right hidden sm:block">
            <div className="font-medium text-slate-900 dark:text-white">{user.full_name || user.email}</div>
            <div className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">
              {user.role} {user.staffRole ? `• ${user.staffRole}` : ''}
            </div>
          </div>
          {user.role === 'STAFF' && user.staffRole !== 'FRONT_DESK' && (
            <span className="border border-amber-400 bg-amber-50 dark:bg-amber-950/40 dark:border-amber-800 text-amber-900 dark:text-amber-200 px-2 py-1 text-[10px] font-bold uppercase tracking-wider">
              Read-only
            </span>
          )}

          {/* Theme toggle */}
          <button
            onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
            className="p-1.5 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-none cursor-pointer"
            aria-label="Toggle theme"
          >
            {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </button>

          {/* Logout button */}
          <button
            onClick={logout}
            className="flex items-center space-x-1 px-2.5 py-1.5 bg-slate-200 dark:bg-slate-700 hover:bg-red-600 hover:text-white dark:hover:bg-red-600 text-slate-800 dark:text-slate-200 font-mono text-xs rounded-none cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </header>

      {/* Main Container */}
      <div className="flex-1 min-h-0 flex overflow-hidden">
        {/* Role-Aware Sidebar */}
        <aside className="w-56 bg-white dark:bg-slate-800 border-r border-slate-300 dark:border-slate-700 flex flex-col shrink-0">
          <nav className="p-2 space-y-0.5 text-xs font-mono">
            {canAccess(user.role, user.staffRole, 'VIEW_DASHBOARD') && (
              <Link
                to="/"
                className={`flex items-center space-x-2.5 px-3 py-2 rounded-none ${
                  location.pathname === '/'
                    ? 'bg-slate-900 text-white dark:bg-blue-600'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                }`}
              >
                <LayoutDashboard className="w-4 h-4" />
                <span>Dashboard</span>
              </Link>
            )}

            {canAccess(user.role, user.staffRole, 'VIEW_PROPERTIES') && (
              <Link
                to="/properties"
                className={`flex items-center space-x-2.5 px-3 py-2 rounded-none ${
                  location.pathname === '/properties'
                    ? 'bg-slate-900 text-white dark:bg-blue-600'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                }`}
              >
                <Building2 className="w-4 h-4" />
                <span>Properties</span>
              </Link>
            )}

            {canAccess(user.role, user.staffRole, 'VIEW_PROPERTIES') && (
              <Link
                to="/inventory"
                className={`flex items-center space-x-2.5 px-3 py-2 rounded-none ${
                  location.pathname === '/inventory' || location.pathname.startsWith('/properties/') && location.pathname.endsWith('/inventory')
                    ? 'bg-slate-900 text-white dark:bg-blue-600'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                }`}
              >
                <Building2 className="w-4 h-4" />
                <span>Unit Inventory</span>
              </Link>
            )}

            {canAccess(user.role, user.staffRole, 'VIEW_USERS') && (
              <Link
                to="/users"
                className={`flex items-center space-x-2.5 px-3 py-2 rounded-none ${
                  location.pathname === '/users'
                    ? 'bg-slate-900 text-white dark:bg-blue-600'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                }`}
              >
                <Users className="w-4 h-4" />
                <span>User Directory</span>
              </Link>
            )}

            {user.role === 'ADMIN' && (
              <Link
                to="/admin/staff"
                className={`flex items-center space-x-2.5 px-3 py-2 rounded-none ${
                  location.pathname === '/admin/staff'
                    ? 'bg-slate-900 text-white dark:bg-blue-600'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                }`}
              >
                <WalletCards className="w-4 h-4" />
                <span>Staff & Payroll</span>
              </Link>
            )}

            {canAccess(user.role, user.staffRole, 'VIEW_RESERVATIONS') && (
              <Link
                to="/admin/reservations"
                className={`flex items-center space-x-2.5 px-3 py-2 rounded-none ${
                  location.pathname === '/reservations' || location.pathname === '/admin/reservations'
                    ? 'bg-slate-900 text-white dark:bg-blue-600'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                }`}
              >
                <FileText className="w-4 h-4" />
                <span>Reservations</span>
              </Link>
            )}

            {canAccess(user.role, user.staffRole, 'VIEW_RESERVATIONS') && (
              <Link
                to="/admin/stays"
                className={`flex items-center space-x-2.5 px-3 py-2 rounded-none ${
                  location.pathname === '/admin/stays'
                    ? 'bg-slate-900 text-white dark:bg-blue-600'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                }`}
              >
                <Receipt className="w-4 h-4" />
                <span>Stays &amp; Billing</span>
              </Link>
            )}

            {user.role === 'ADMIN' && showMessManagement && (
              <Link
                to="/admin/mess"
                className={`flex items-center space-x-2.5 px-3 py-2 rounded-none ${
                  location.pathname.startsWith('/admin/mess')
                    ? 'bg-slate-900 text-white dark:bg-blue-600'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                }`}
              >
                <Utensils className="w-4 h-4" />
                <span>Mess Management</span>
              </Link>
            )}

            {showSystemSection && (
              <div
                role="group"
                aria-labelledby="system-sidebar-heading"
                className="mt-3 border-t border-slate-200 pt-2 dark:border-slate-700"
              >
                <div
                  id="system-sidebar-heading"
                  className="px-3 py-2 text-[10px] font-bold uppercase tracking-widest text-slate-400"
                >
                  System
                </div>
                {user.role === 'ADMIN' && (
                  <Link
                    to="/admin/website"
                    className={`flex items-center space-x-2.5 px-3 py-2 rounded-none ${
                      location.pathname === '/admin/website'
                        ? 'bg-slate-900 text-white dark:bg-blue-600'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                    }`}
                  >
                    <Globe2 className="w-4 h-4" />
                    <span>Platform Monitor</span>
                  </Link>
                )}
                {canAccess(user.role, user.staffRole, 'VIEW_AUDIT_LOGS') && (
                  <Link
                    to="/admin/audit"
                    className={`flex items-center space-x-2.5 px-3 py-2 rounded-none ${
                      location.pathname === '/audit' || location.pathname === '/admin/audit'
                        ? 'bg-slate-900 text-white dark:bg-blue-600'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                    }`}
                  >
                    <FileText className="w-4 h-4" />
                    <span>Audit Logs</span>
                  </Link>
                )}
                {canAccess(user.role, user.staffRole, 'VIEW_SECURITY') && (
                  <Link
                    to="/security"
                    className={`flex items-center space-x-2.5 px-3 py-2 rounded-none ${
                      location.pathname === '/security'
                        ? 'bg-slate-900 text-white dark:bg-blue-600'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                    }`}
                  >
                    <Shield className="w-4 h-4" />
                    <span>Security & Sessions</span>
                  </Link>
                )}
              </div>
            )}
          </nav>

          <div className="mt-auto p-3 border-t border-slate-200 dark:border-slate-700 text-[10px] text-slate-400 font-mono">
            <div>STATIC UI · PROGRESS INDICATOR</div>
            <div className="text-slate-500">v0.1.0 • React + Vite</div>
          </div>
        </aside>

        {/* Content View */}
        <main className="min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain p-6">
          {allowedPropertyIds.length === 0 && (
            <div className="mb-5 border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 p-3 text-xs font-semibold text-amber-900 dark:text-amber-200">
              No property assigned yet, contact an admin
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <>
          <RequireAuth>
            <AdminLayout>
              <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route
                path="/users"
                element={
                  <RequirePermission permission="VIEW_USERS">
                    <UserList />
                  </RequirePermission>
                }
              />
              <Route
                path="/admin/staff"
                element={
                  <RequirePermission permission="VIEW_USERS">
                    <StaffPayrollBoard />
                  </RequirePermission>
                }
              />
              <Route
                path="/admin/website"
                element={
                  <RequirePermission permission="VIEW_WEBSITE_MONITOR">
                    <WebsiteMonitor />
                  </RequirePermission>
                }
              />
              <Route
                path="/properties"
                element={
                  <RequirePermission permission="VIEW_PROPERTIES">
                    <PropertyList />
                  </RequirePermission>
                }
              />
              <Route
                path="/inventory"
                element={
                  <RequirePermission permission="VIEW_PROPERTIES">
                    <PropertyInventory />
                  </RequirePermission>
                }
              />
              <Route
                path="/fee-ledger"
                element={<Navigate to="/admin/stays" replace />}
              />
              <Route
                path="/admin/billing"
                element={<Navigate to="/admin/stays" replace />}
              />
              <Route
                path="/admin/mess"
                element={
                  <RequirePermission permission="VIEW_PROPERTIES">
                    <AdminMessPage />
                  </RequirePermission>
                }
              />
              <Route
                path="/admin/mess/expenses"
                element={
                  <RequirePermission permission="VIEW_PROPERTIES">
                    <AdminMessPage />
                  </RequirePermission>
                }
              />
              <Route
                path="/properties/:propertyId/fee-ledger"
                element={<Navigate to="/admin/stays" replace />}
              />
              <Route
                path="/reservations"
                element={
                  <RequirePermission permission="VIEW_RESERVATIONS">
                    <ReservationsBoard />
                  </RequirePermission>
                }
              />
              <Route
                path="/admin/reservations"
                element={
                  <RequirePermission permission="VIEW_RESERVATIONS">
                    <ReservationsBoard />
                  </RequirePermission>
                }
              />
              <Route
                path="/admin/reservations/history"
                element={
                  <RequirePermission permission="VIEW_RESERVATIONS">
                    <ReservationHistoryPage />
                  </RequirePermission>
                }
              />
              <Route
                path="/admin/stays"
                element={
                  <RequirePermission permission="VIEW_RESERVATIONS">
                    <StaysAndBillingPage />
                  </RequirePermission>
                }
              />
              <Route
                path="/properties/:propertyId/inventory"
                element={
                  <RequirePermission permission="VIEW_PROPERTIES">
                    <PropertyInventory />
                  </RequirePermission>
                }
              />
              <Route
                path="/admin/audit"
                element={
                  <RequirePermission permission="VIEW_AUDIT_LOGS">
                    <AuditLogs />
                  </RequirePermission>
                }
              />
              <Route
                path="/audit"
                element={
                  <RequirePermission permission="VIEW_AUDIT_LOGS">
                    <AuditLogs />
                  </RequirePermission>
                }
              />
              <Route
                path="/security"
                element={
                  <RequirePermission permission="VIEW_SECURITY">
                    <AdminSecurity />
                  </RequirePermission>
                }
              />
              <Route
                path="*"
                element={
                  <div className="p-8 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-center space-y-2">
                    <h2 className="text-xl font-bold font-mono">404 - Resource Not Found</h2>
                    <p className="text-xs text-slate-500">The route requested does not exist or has been moved.</p>
                  </div>
                }
              />
              </Routes>
            </AdminLayout>
          </RequireAuth>
          <OperationOverlay />
        </>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
