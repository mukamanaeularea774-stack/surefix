import { useState, Suspense, lazy, Component } from 'react';
import { Routes, Route, useNavigate, Navigate } from 'react-router-dom';
import '@fortawesome/fontawesome-free/css/all.min.css';

// Direct import for LoginPage to ensure it loads properly
import LoginPage from "./pages/LoginPage";
import VerifyEmail from "./pages/VerifyEmail";

// Safe component wrapper - shows placeholder if component file doesn't exist yet
const safeLazy = (importFn, name) => {
  try {
    return lazy(importFn);
  } catch {
    return () => <PlaceholderPage title={name} icon="wrench" />;
  }
};

// Placeholder for missing pages
function PlaceholderPage({ title = "Coming Soon", icon = "wrench" }) {
  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      justifyContent: 'center', height: '100vh', gap: 16,
      fontFamily: 'Outfit, system-ui, sans-serif', color: '#64748b',
    }}>
      <i className={`fas fa-${icon}`} style={{ fontSize: 48, color: '#cbd5e1' }} />
      <h2 style={{ margin: 0, fontSize: '1.5rem', color: '#334155' }}>{title}</h2>
      <p style={{ margin: 0, fontSize: '0.9rem' }}>This page is under construction</p>
    </div>
  );
}

// Loading fallback
function LoadingFallback() {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      height: '100vh', fontFamily: 'Outfit, system-ui, sans-serif', color: '#64748b',
    }}>
      <div>
        <i className="fas fa-spinner fa-spin" style={{ fontSize: 32, color: '#3b82f6' }} />
        <p style={{ marginTop: 12 }}>Loading...</p>
      </div>
    </div>
  );
}

// Error boundary to catch missing component crashes
class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return <PlaceholderPage title={this.props.fallbackTitle || 'Something went wrong'} />;
    }
    return this.props.children;
  }
}

function withFallback(Component, fallbackTitle) {
  return function SafeComponent(props) {
    return (
      <ErrorBoundary fallbackTitle={fallbackTitle}>
        <Component {...props} />
      </ErrorBoundary>
    );
  };
}

// ── Lazy imports (gracefully handles missing files) ──────────────────────────
// Layout
const Sidebar = safeLazy(() => import('./components/layout/Sidebar'), 'Sidebar');
const Topbar  = safeLazy(() => import('./components/layout/Topbar'),  'Topbar');

const RegisterPage = safeLazy(() => import('./pages/Register'), 'Register');

// Landing
const LandingPage = safeLazy(() => import('./pages/Home'), 'Home');

// Shared
const AppointmentHistory = safeLazy(() => import('./pages/shared/AppointmentHistory'), 'Appointments');
const ShopLocations      = safeLazy(() => import('./pages/ShopLocations'), 'Shop Locations');

// Customer pages
const CustomerDashboard = safeLazy(() => import('./pages/customer/CustomerDashboard'), 'Dashboard');
const FindRepairCenter  = safeLazy(() => import('./pages/customer/FindRepairCenter'),  'Find Repair Center');
const BookRepairFlow    = safeLazy(() => import('./pages/customer/BookRepairFlow'),    'Book Repair');
const MyDevices         = safeLazy(() => import('./pages/customer/MyDevices'),         'My Devices');
const CustomerProfile   = safeLazy(() => import('./pages/customer/CustomerProfile'),   'My Profile');

// Shop pages
const ShopDashboard = safeLazy(() => import('./pages/shop/ShopDashboard'), 'Shop Dashboard');
const CustomersPage = safeLazy(() => import('./pages/shop/CustomersPage'), 'Customers');
const ShopProfile   = safeLazy(() => import('./pages/shop/ShopProfile'),   'Shop Profile');

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [page, setPage] = useState('dashboard');
  const [redirectAfterLogin, setRedirectAfterLogin] = useState(null);
  const navigate = useNavigate();

  const goToLogin = (redirectTo = null) => {
    setRedirectAfterLogin(redirectTo);
    navigate('/login');
  };

  const goToLoginForBooking = () => {
    setRedirectAfterLogin('bookRepair');
    navigate('/login');
  };

  const goToShopLocations = () => navigate('/shops');

  const handleLogin = (user) => {
    setCurrentUser(user);
    if (user.role === 'customer' && redirectAfterLogin) {
      setPage(redirectAfterLogin);
    } else {
      setPage('dashboard');
    }
    setRedirectAfterLogin(null);
    navigate('/app');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setPage('dashboard');
    setRedirectAfterLogin(null);
    navigate('/');
  };

  const renderAppPage = () => {
    const role = currentUser?.role;

    if (role === 'customer') {
      switch (page) {
        case 'dashboard':     return <CustomerDashboard onNavigate={setPage} currentUser={currentUser} />;
        case 'findRepair':    return <FindRepairCenter />;
        case 'bookRepair':    return <BookRepairFlow onDone={() => setPage('appointments')} />;
        case 'myDevices':     return <MyDevices onBook={() => setPage('bookRepair')} currentUser={currentUser} />;
        case 'appointments':
        case 'repairHistory': return <AppointmentHistory role="customer" />;
        case 'profile':       return <CustomerProfile currentUser={currentUser} />;
        default:              return <CustomerDashboard onNavigate={setPage} currentUser={currentUser} />;
      }
    } else {
      switch (page) {
        case 'dashboard':    return <ShopDashboard onNavigate={setPage} currentUser={currentUser} />;
        case 'appointments': return <AppointmentHistory role="shop" />;
        case 'customers':    return <CustomersPage />;
        case 'services':     return <PlaceholderPage title="Services Management"  icon="wrench" />;
        case 'status':       return <PlaceholderPage title="Availability Status"  icon="satellite-dish" />;
        case 'reports':      return <PlaceholderPage title="Reports & Analytics"  icon="chart-bar" />;
        case 'profile':      return <ShopProfile currentUser={currentUser} />;
        default:             return <ShopDashboard onNavigate={setPage} currentUser={currentUser} />;
      }
    }
  };

  // Protected route wrapper
  const ProtectedRoute = ({ children }) => {
    if (!currentUser) {
      return <Navigate to="/login" replace />;
    }
    return children;
  };

  return (
    <Suspense fallback={<LoadingFallback />}>
      <Routes>
        {/* Landing Page */}
        <Route path="/" element={
          <LandingPage
            onLogin={() => goToLogin()}
            onBookClick={goToLoginForBooking}
            onShopClick={goToShopLocations}
          />
        } />

        {/* Shop Locations */}
        <Route path="/shops" element={
          <ShopLocations onClose={() => navigate('/')} />
        } />

        {/* Login */}
        <Route path="/login" element={
          <div>
            <LoginPage onLogin={handleLogin} />
            <button
              onClick={() => navigate('/')}
              style={{
                position: 'fixed', top: 20, left: 20,
                background: 'rgba(255,255,255,.15)', border: '1.5px solid rgba(255,255,255,.3)',
                color: '#fff', borderRadius: 10, padding: '8px 16px',
                fontWeight: 600, fontFamily: 'Outfit,sans-serif', fontSize: '.82rem',
                cursor: 'pointer', backdropFilter: 'blur(4px)', zIndex: 9999,
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,.25)')}
              onMouseLeave={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,.15)')}
            >
              ← Back to Home
            </button>
            {redirectAfterLogin && (
              <div style={{
                position: 'fixed', top: 20, left: '50%', transform: 'translateX(-50%)',
                background: 'linear-gradient(135deg,#1d4ed8,#1e40af)', color: '#fff',
                borderRadius: 12, padding: '10px 20px', fontSize: '.82rem', fontWeight: 600,
                fontFamily: 'Outfit,sans-serif', zIndex: 9999,
                boxShadow: '0 4px 16px rgba(29,78,216,.4)',
                display: 'flex', alignItems: 'center', gap: 8,
              }}>
                <i className="fas fa-lock" style={{ marginRight: 8 }} />
                Sign in to continue to your booking
              </div>
            )}
          </div>
        } />

        {/* Register */}
        <Route path="/register" element={
          <div>
            <RegisterPage onLogin={handleLogin} />
            <button
              onClick={() => navigate('/')}
              style={{
                position: 'fixed', top: 20, left: 20,
                background: 'rgba(255,255,255,.15)', border: '1.5px solid rgba(255,255,255,.3)',
                color: '#fff', borderRadius: 10, padding: '8px 16px',
                fontWeight: 600, fontFamily: 'Outfit,sans-serif', fontSize: '.82rem',
                cursor: 'pointer', backdropFilter: 'blur(4px)', zIndex: 9999,
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,.25)')}
              onMouseLeave={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,.15)')}
            >
              ← Back to Home
            </button>
          </div>
        } />

        {/* Email Verification */}
        <Route path="/verify" element={
          <div>
            <VerifyEmail />
            <button
              onClick={() => navigate('/')}
              style={{
                position: 'fixed', top: 20, left: 20,
                background: 'rgba(255,255,255,.15)', border: '1.5px solid rgba(255,255,255,.3)',
                color: '#fff', borderRadius: 10, padding: '8px 16px',
                fontWeight: 600, fontFamily: 'Outfit,sans-serif', fontSize: '.82rem',
                cursor: 'pointer', backdropFilter: 'blur(4px)', zIndex: 9999,
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,.25)')}
              onMouseLeave={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,.15)')}
            >
              ← Back to Home
            </button>
          </div>
        } />

        {/* App (authenticated) */}
        <Route path="/app" element={
          <ProtectedRoute>
            <Sidebar active={page} onChange={setPage} role={currentUser?.role} onLogout={handleLogout} />
            <Topbar user={currentUser} onLogout={handleLogout} />
            {renderAppPage()}
          </ProtectedRoute>
        } />

        {/* Customer routes */}
        <Route path="/my-devices" element={
          <ProtectedRoute>
            <Sidebar active="myDevices" onChange={setPage} role="customer" onLogout={handleLogout} />
            <Topbar user={currentUser} onLogout={handleLogout} />
            <MyDevices onBook={() => setPage('bookRepair')} currentUser={currentUser} />
          </ProtectedRoute>
        } />

        <Route path="/find-centres" element={
          <ProtectedRoute>
            <Sidebar active="findRepair" onChange={setPage} role="customer" onLogout={handleLogout} />
            <Topbar user={currentUser} onLogout={handleLogout} />
            <FindRepairCenter />
          </ProtectedRoute>
        } />

        <Route path="/profile" element={
          <ProtectedRoute>
            <Sidebar active="profile" onChange={setPage} role={currentUser?.role} onLogout={handleLogout} />
            <Topbar user={currentUser} onLogout={handleLogout} />
            {currentUser?.role === 'customer' 
              ? <CustomerProfile currentUser={currentUser} />
              : <ShopProfile currentUser={currentUser} />
            }
          </ProtectedRoute>
        } />

        {/* Catch all - redirect to home */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}