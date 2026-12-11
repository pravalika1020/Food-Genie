import React, { useState } from "react";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] =
    useState(false);
  const [rememberMe, setRememberMe] =
    useState(false);
  const [loading, setLoading] =
    useState(false);
  const [error, setError] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();

    setError("");

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    if (!password) {
      setError("Please enter your password.");
      return;
    }

    setLoading(true);

    setTimeout(() => {
      setLoading(false);

      localStorage.setItem(
        "cravecraft_restaurant_logged_in",
        "true",
      );

      window.location.href = "/dashboard";
    }, 700);
  };

  return (
    <div style={styles.page}>
      <div style={styles.leftPanel}>
        <div style={styles.brand}>
          <div style={styles.logo}>
            C
          </div>

          <span style={styles.brandName}>
            CraveCraft
          </span>
        </div>

        <div style={styles.hero}>
          <div style={styles.heroIcon}>
            🍽️
          </div>

          <h1 style={styles.heroTitle}>
            Grow your restaurant
            with CraveCraft
          </h1>

          <p style={styles.heroText}>
            Manage orders, update your menu,
            track performance, and connect
            with more hungry customers.
          </p>

          <div style={styles.features}>
            <Feature
              icon="📦"
              title="Manage Orders"
              text="Receive and manage customer orders in real time."
            />

            <Feature
              icon="📊"
              title="Track Performance"
              text="Monitor sales, orders, ratings and restaurant growth."
            />

            <Feature
              icon="🍔"
              title="Manage Your Menu"
              text="Keep your food items, prices and availability updated."
            />
          </div>
        </div>
      </div>

      <div style={styles.rightPanel}>
        <div style={styles.loginCard}>
          <div style={styles.mobileBrand}>
            <div style={styles.logo}>
              C
            </div>

            <span style={styles.brandName}>
              CraveCraft
            </span>
          </div>

          <div style={styles.heading}>
            <h2 style={styles.title}>
              Welcome back
            </h2>

            <p style={styles.subtitle}>
              Sign in to your restaurant
              dashboard
            </p>
          </div>

          {error && (
            <div style={styles.error}>
              <span>⚠</span>
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div style={styles.field}>
              <label style={styles.label}>
                Email Address
              </label>

              <div style={styles.inputWrapper}>
                <span style={styles.inputIcon}>
                  ✉
                </span>

                <input
                  type="email"
                  value={email}
                  onChange={(event) =>
                    setEmail(event.target.value)
                  }
                  placeholder="restaurant@example.com"
                  autoComplete="email"
                  style={styles.input}
                />
              </div>
            </div>

            <div style={styles.field}>
              <label style={styles.label}>
                Password
              </label>

              <div style={styles.inputWrapper}>
                <span style={styles.inputIcon}>
                  🔒
                </span>

                <input
                  type={
                    showPassword
                      ? "text"
                      : "password"
                  }
                  value={password}
                  onChange={(event) =>
                    setPassword(
                      event.target.value,
                    )
                  }
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  style={styles.input}
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowPassword(
                      (value) => !value,
                    )
                  }
                  style={styles.passwordButton}
                >
                  {showPassword
                    ? "Hide"
                    : "Show"}
                </button>
              </div>
            </div>

            <div style={styles.options}>
              <label style={styles.remember}>
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(event) =>
                    setRememberMe(
                      event.target.checked,
                    )
                  }
                />

                <span>
                  Remember me
                </span>
              </label>

              <button
                type="button"
                onClick={() => {
                  window.location.href =
                    "/forgot-password";
                }}
                style={styles.forgotButton}
              >
                Forgot password?
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                ...styles.loginButton,
                ...(loading
                  ? styles.loginButtonDisabled
                  : {}),
              }}
            >
              {loading
                ? "Signing in..."
                : "Sign In"}
            </button>
          </form>

          <div style={styles.divider}>
            <span />
            <span style={styles.dividerText}>
              OR
            </span>
            <span />
          </div>

          <div style={styles.signupBox}>
            <span>
              Don't have a restaurant
              account?
            </span>

            <button
              type="button"
              onClick={() => {
                window.location.href =
                  "/register";
              }}
              style={styles.signupButton}
            >
              Register Restaurant
            </button>
          </div>

          <p style={styles.footer}>
            By continuing, you agree to
            CraveCraft's Terms of Service and
            Privacy Policy.
          </p>
        </div>
      </div>
    </div>
  );
}

function Feature({
  icon,
  title,
  text,
}) {
  return (
    <div style={styles.feature}>
      <div style={styles.featureIcon}>
        {icon}
      </div>

      <div>
        <strong style={styles.featureTitle}>
          {title}
        </strong>

        <p style={styles.featureText}>
          {text}
        </p>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    display: "grid",
    gridTemplateColumns:
      "minmax(400px, 1fr) minmax(420px, 1fr)",
    backgroundColor: "#F8FAFC",
    fontFamily:
      "Inter, Arial, sans-serif",
  },

  leftPanel: {
    backgroundColor: "#1976D2",
    color: "#FFFFFF",
    padding: "38px 8%",
    display: "flex",
    flexDirection: "column",
  },

  brand: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },

  mobileBrand: {
    display: "none",
  },

  logo: {
    width: "42px",
    height: "42px",
    borderRadius: "11px",
    backgroundColor: "#FFFFFF",
    color: "#1976D2",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "23px",
    fontWeight: "900",
  },

  brandName: {
    fontSize: "22px",
    fontWeight: "800",
    letterSpacing: "-0.5px",
  },

  hero: {
    maxWidth: "520px",
    margin: "auto 0",
    padding: "70px 0",
  },

  heroIcon: {
    width: "60px",
    height: "60px",
    borderRadius: "16px",
    backgroundColor:
      "rgba(255,255,255,0.14)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "28px",
    marginBottom: "24px",
  },

  heroTitle: {
    margin: 0,
    fontSize: "42px",
    lineHeight: 1.12,
    fontWeight: "800",
    letterSpacing: "-1px",
  },

  heroText: {
    marginTop: "18px",
    color: "#E3F2FD",
    fontSize: "15px",
    lineHeight: 1.7,
    maxWidth: "480px",
  },

  features: {
    display: "flex",
    flexDirection: "column",
    gap: "18px",
    marginTop: "38px",
  },

  feature: {
    display: "flex",
    alignItems: "flex-start",
    gap: "13px",
  },

  featureIcon: {
    width: "38px",
    height: "38px",
    borderRadius: "10px",
    backgroundColor:
      "rgba(255,255,255,0.14)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },

  featureTitle: {
    display: "block",
    fontSize: "13px",
  },

  featureText: {
    margin: "3px 0 0",
    color: "#DCEEFF",
    fontSize: "11px",
    lineHeight: 1.5,
  },

  rightPanel: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "35px",
  },

  loginCard: {
    width: "100%",
    maxWidth: "440px",
  },

  heading: {
    marginBottom: "27px",
  },

  title: {
    margin: 0,
    color: "#1F2937",
    fontSize: "29px",
    fontWeight: "800",
  },

  subtitle: {
    margin: "7px 0 0",
    color: "#6B7280",
    fontSize: "13px",
  },

  error: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    backgroundColor: "#FEF2F2",
    border: "1px solid #FECACA",
    color: "#B91C1C",
    borderRadius: "8px",
    padding: "10px 12px",
    marginBottom: "18px",
    fontSize: "11px",
  },

  field: {
    marginBottom: "18px",
  },

  label: {
    display: "block",
    color: "#374151",
    fontSize: "12px",
    fontWeight: "700",
    marginBottom: "7px",
  },

  inputWrapper: {
    display: "flex",
    alignItems: "center",
    border: "1px solid #D1D5DB",
    borderRadius: "9px",
    backgroundColor: "#FFFFFF",
    transition: "border-color 0.2s",
  },

  inputIcon: {
    width: "40px",
    textAlign: "center",
    color: "#9CA3AF",
    fontSize: "14px",
  },

  input: {
    flex: 1,
    minWidth: 0,
    border: 0,
    outline: "none",
    padding: "12px 5px",
    color: "#1F2937",
    backgroundColor: "transparent",
    fontSize: "12px",
  },

  passwordButton: {
    border: 0,
    backgroundColor: "transparent",
    color: "#1976D2",
    padding: "8px 11px",
    cursor: "pointer",
    fontSize: "10px",
    fontWeight: "700",
  },

  options: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: "20px",
  },

  remember: {
    display: "flex",
    alignItems: "center",
    gap: "7px",
    color: "#6B7280",
    fontSize: "11px",
    cursor: "pointer",
  },

  forgotButton: {
    border: 0,
    backgroundColor: "transparent",
    color: "#1976D2",
    cursor: "pointer",
    padding: 0,
    fontSize: "11px",
    fontWeight: "600",
  },

  loginButton: {
    width: "100%",
    border: 0,
    borderRadius: "9px",
    backgroundColor: "#1976D2",
    color: "#FFFFFF",
    padding: "12px",
    cursor: "pointer",
    fontSize: "13px",
    fontWeight: "700",
  },

  loginButtonDisabled: {
    opacity: 0.65,
    cursor: "not-allowed",
  },

  divider: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    margin: "24px 0",
  },

  dividerText: {
    color: "#9CA3AF",
    fontSize: "9px",
    fontWeight: "700",
  },

  signupBox: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "5px",
    color: "#6B7280",
    fontSize: "11px",
    flexWrap: "wrap",
  },

  signupButton: {
    border: 0,
    backgroundColor: "transparent",
    color: "#1976D2",
    cursor: "pointer",
    padding: 0,
    fontSize: "11px",
    fontWeight: "700",
  },

  footer: {
    color: "#9CA3AF",
    fontSize: "9px",
    lineHeight: 1.5,
    textAlign: "center",
    marginTop: "25px",
  },
};