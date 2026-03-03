import { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import "./register.css";

const CheckCircleIcon = () => (
  <svg className="w-16 h-16 text-green-500 mx-auto mb-4" fill="currentColor" viewBox="0 0 20 20">
    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
  </svg>
);

const ErrorIcon = () => (
  <svg className="w-16 h-16 text-red-500 mx-auto mb-4" fill="currentColor" viewBox="0 0 20 20">
    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd"/>
  </svg>
);

const LoadingIcon = () => (
  <svg className="w-16 h-16 text-blue-500 mx-auto mb-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
  </svg>
);

export default function VerifyEmail() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState("loading"); // loading, success, error
  const [message, setMessage] = useState("");
  const token = searchParams.get("token");

  useEffect(() => {
    const verifyEmail = async () => {
      if (!token) {
        setStatus("error");
        setMessage("No verification token found. Please check your email link.");
        return;
      }

      try {
        const response = await fetch(`/api/auth/verify/${token}`);
        const data = await response.json();

        if (response.ok) {
          setStatus("success");
          setMessage(data.message || "Email verified successfully! You can now log in.");
          // Redirect to login after 3 seconds
          setTimeout(() => {
            navigate("/login");
          }, 3000);
        } else {
          setStatus("error");
          setMessage(data.message || "Failed to verify email. Please try again or sign up again.");
        }
      } catch (err) {
        console.error("Verification error:", err);
        setStatus("error");
        setMessage("An error occurred while verifying your email. Please try again.");
      }
    };

    verifyEmail();
  }, [token, navigate]);

  return (
    <div className="signup-bg">
      <div className="signup-card">
        <div className="signup-form-panel" style={{ textAlign: "center", padding: "60px 40px" }}>
          {status === "loading" && (
            <>
              <LoadingIcon />
              <h1 style={{ fontSize: "28px", fontWeight: "bold", color: "#fff", marginBottom: "20px", marginTop: "0" }}>
                Verifying Email...
              </h1>
              <p style={{ color: "#9ca3af" }}>Please wait while we verify your email address.</p>
            </>
          )}

          {status === "success" && (
            <>
              <CheckCircleIcon />
              <h1 style={{ fontSize: "28px", fontWeight: "bold", color: "#fff", marginBottom: "20px", marginTop: "0" }}>
                Email Verified!
              </h1>
              <p style={{ color: "#9ca3af", marginBottom: "30px", lineHeight: "1.6" }}>
                {message}
              </p>
              <p style={{ color: "#6b7280", fontSize: "14px" }}>
                Redirecting to login in 3 seconds...
              </p>
              <button
                onClick={() => navigate("/login")}
                style={{
                  backgroundColor: "#4CAF50",
                  color: "white",
                  padding: "12px 30px",
                  border: "none",
                  borderRadius: "6px",
                  fontSize: "16px",
                  fontWeight: "600",
                  cursor: "pointer",
                  width: "100%",
                  marginTop: "30px"
                }}
              >
                Go to Login Now
              </button>
            </>
          )}

          {status === "error" && (
            <>
              <ErrorIcon />
              <h1 style={{ fontSize: "28px", fontWeight: "bold", color: "#fff", marginBottom: "20px", marginTop: "0" }}>
                Verification Failed
              </h1>
              <p style={{ color: "#9ca3af", marginBottom: "30px", lineHeight: "1.6" }}>
                {message}
              </p>
              <div style={{ display: "flex", gap: "10px", flexDirection: "column" }}>
                <button
                  onClick={() => navigate("/register")}
                  style={{
                    backgroundColor: "#4CAF50",
                    color: "white",
                    padding: "12px 30px",
                    border: "none",
                    borderRadius: "6px",
                    fontSize: "16px",
                    fontWeight: "600",
                    cursor: "pointer",
                    width: "100%"
                  }}
                >
                  Sign Up Again
                </button>
                <button
                  onClick={() => navigate("/login")}
                  style={{
                    backgroundColor: "#666",
                    color: "white",
                    padding: "12px 30px",
                    border: "none",
                    borderRadius: "6px",
                    fontSize: "16px",
                    fontWeight: "600",
                    cursor: "pointer",
                    width: "100%"
                  }}
                >
                  Go to Login
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
