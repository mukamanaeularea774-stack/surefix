import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import  "./register.css"; // Import the CSS file for styling

const LOGIN_LAPTOP = "https://images.unsplash.com/photo-1588508065123-287b28e013da?w=600&q=80";

const MailIcon = () => (
  <svg className="w-4 h-4 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
    <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z"/>
    <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z"/>
  </svg>
);

const LockIcon = () => (
  <svg className="w-4 h-4 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
    <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd"/>
  </svg>
);

const UserIcon = () => (
  <svg className="w-4 h-4 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
    <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd"/>
  </svg>
);

const ShieldIcon = () => (
  <svg className="w-4 h-4 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
    <path fillRule="evenodd" d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
  </svg>
);

const CheckCircleIcon = () => (
  <svg className="w-16 h-16 text-green-500 mx-auto mb-4" fill="currentColor" viewBox="0 0 20 20">
    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
  </svg>
);

const ROLES = ["Customer", "Shop"];

// pills that appear over the image use same list but display text
const ROLE_PILLS = ["Customer", "Shop"]; // kept separate in case we want different labels

// Verification pending screen
function VerificationPending({ email }) {
  const navigate = useNavigate();

  return (
    <div className="signup-bg">
      <div className="signup-card">
        <div className="signup-form-panel" style={{ textAlign: 'center', padding: '60px 40px' }}>
          <CheckCircleIcon />

          <h1 style={{ fontSize: '28px', fontWeight: 'bold', color: '#fff', marginBottom: '20px', marginTop: '0' }}>
            Verification Email Sent!
          </h1>

          <p style={{ color: '#9ca3af', marginBottom: '20px', lineHeight: '1.6' }}>
            We've sent a verification link to:
          </p>

          <p style={{ color: '#fff', fontSize: '16px', fontWeight: '600', marginBottom: '30px', wordBreak: 'break-all' }}>
            {email}
          </p>

          <p style={{ color: '#9ca3af', marginBottom: '10px', lineHeight: '1.6' }}>
            Click the link in the email to verify your account. The link expires in 24 hours.
          </p>

          <p style={{ color: '#6b7280', fontSize: '14px', marginBottom: '40px' }}>
            Didn't receive the email? Check your spam folder.
          </p>

          <button
            onClick={() => navigate('/login')}
            style={{
              backgroundColor: '#4CAF50',
              color: 'white',
              padding: '12px 30px',
              border: 'none',
              borderRadius: '6px',
              fontSize: '16px',
              fontWeight: '600',
              cursor: 'pointer',
              width: '100%'
            }}
          >
            Go to Login
          </button>

          <p className="mt-5 text-sm text-gray-400">
            Once you verify your email, you'll be able to log in.
          </p>
        </div>
      </div>
    </div>
  );
}

export default function SignupPage({ onLogin }) {
  const [name, setName]         = useState("");
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole]         = useState("customer");
  const [roleOpen, setRoleOpen] = useState(false);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState("");
  const [phone, setPhone]       = useState("");
  const [verificationPending, setVerificationPending] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState("");

  const navigate = useNavigate();
  const { register } = useAuth();

  const validateForm = () => {
    if (!name.trim()) {
      setError("Full name is required");
      return false;
    }
    if (!email.trim()) {
      setError("Email is required");
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email");
      return false;
    }
    if (!password.trim()) {
      setError("Password is required");
      return false;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return false;
    }
    // phone only if provided
    if (phone && !/^\d{7,15}$/.test(phone)) {
      setError("Please enter a valid phone number (digits only)");
      return false;
    }
    if (!role) {
      setError("Please choose a role");
      return false;
    }
    return true;
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setError("");

    if (!validateForm()) return;

    setLoading(true);
    try {
      const userData = {
        name: name,
        email: email,
        password: password,
        role: role.toLowerCase(),
        phone: phone || undefined,
      };

      const result = await register(userData);

      if (result.success) {
        // Show verification pending screen instead of auto-logging in
        setRegisteredEmail(email);
        setVerificationPending(true);
      } else {
        throw new Error(result.message || "Registration failed");
      }
    } catch (err) {
      // network issue will usually be a TypeError("Failed to fetch")
      let msg = err.message || "Registration failed. Please try again.";
      if (msg.includes("Failed to fetch")) {
        msg = "Unable to reach the server. Please ensure the backend is running.";
      }
      setError(msg);
      console.error("Registration error:", err);
    } finally {
      setLoading(false);
    }
  };

  // If verification is pending, show that screen
  if (verificationPending) {
    return <VerificationPending email={registeredEmail} />;
  }

  return (
    <div className="signup-bg">
      <div className="signup-card">

        {/* ── Left: image + role toggle ── */}
        <div className="signup-image hidden sm:block">
          <img
            src={LOGIN_LAPTOP}
            alt="Repair workshop"
          />
          <div className="signup-overlay"/>

          {/* Role pills on image */}
          <div className="role-pills">
            {["Customer", "Repair"].map(t => (
              <button
                key={t}
                onClick={() => setRole(t)}
                className={`role-pill ${role === t.toLowerCase() ? "active" : ""}`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* ── Right: form panel ── */}
        <div className="signup-form-panel">
          {/* Brand */}
          <p className="signup-brand">SureFix</p>
          <p className="signup-subtitle">Customer Form</p>

          {/* Error Message */}
          {error && (
            <div className="signup-error">
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSignup}>
            {/* Full Name */}
            <div className="role-dropdown">
              <span className="input-icon"><UserIcon/></span>
              <input
                type="text"
                placeholder="Full Name"
                value={name}
                onChange={e => {
                  setName(e.target.value);
                  setError("");
                }}
                disabled={loading}
                className="signup-input"
              />
            </div>

            {/* Email */}
            <div className="role-dropdown">
              <span className="input-icon"><MailIcon/></span>
              <input
                type="email"
                placeholder="E-mail"
                value={email}
                onChange={e => {
                  setEmail(e.target.value);
                  setError("");
                }}
                disabled={loading}
                className="signup-input"
              />
            </div>

            {/* Password */}
            <div className="role-dropdown">
              <span className="input-icon"><LockIcon/></span>
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={e => {
                  setPassword(e.target.value);
                  setError("");
                }}
                disabled={loading}
                className="signup-input"
              />
            </div>

            {/* Phone (optional) */}
            <div className="role-dropdown">
              <span className="input-icon"><UserIcon/></span>
              <input
                type="tel"
                placeholder="Phone (optional)"
                value={phone}
                onChange={e => {
                  setPhone(e.target.value);
                  setError("");
                }}
                disabled={loading}
                className="signup-input"
              />
            </div>

            {/* Role dropdown */}
            <div className="role-dropdown">
              <span className="input-icon"><ShieldIcon/></span>
              <button
                type="button"
                onClick={() => setRoleOpen(o => !o)}
                disabled={loading}
                className="signup-input"
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
              >
                <span style={{ color: role ? "#374151" : "#9ca3af" }}>
                  {role ? role.charAt(0).toUpperCase() + role.slice(1) : "Select Role"}
                </span>
                <svg className={`w-4 h-4 text-gray-400 transition-transform ${roleOpen ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7"/>
                </svg>
              </button>

              {roleOpen && (
                <div className="role-dropdown-menu">
                  {ROLES.map(r => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => { setRole(r.toLowerCase()); setRoleOpen(false); setError(""); }}
                      className={role === r.toLowerCase() ? "active" : ""}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Sign Up button */}
            <button
              type="submit"
              disabled={loading}
              className="signup-btn"
            >
              {loading ? "Creating Account..." : "Sign Up"}
            </button>
          </form>

          {/* Footer links */}
          <p className="mt-5 text-sm text-gray-300">
            Already have an account?{" "}
            <span className="font-bold text-white">or</span>{" "}
            <Link to="/login" style={{ color: 'white', textDecoration: 'underline', textUnderlineOffset: '2px', fontWeight: '600' }}>
              Login
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
}
