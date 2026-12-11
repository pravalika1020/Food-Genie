import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";

const Login = () => {
  const navigate = useNavigate();
  const { login, isAuthenticated, loading } = useAuth();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!form.email.trim() || !form.password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      const result = await login(
        form.email.trim(),
        form.password
      );

      if (
        result?.success === false ||
        result?.data?.success === false
      ) {
        setError(
          result?.message ||
            result?.data?.message ||
            "Login failed."
        );
        return;
      }

      navigate("/dashboard", {
        replace: true,
      });
    } catch (requestError) {
      setError(
        requestError?.response?.data?.message ||
          requestError?.message ||
          "Invalid email or password."
      );
    }
  };

  return (
    <div className="cc-auth-page">
      <div className="cc-auth-card">
        <div className="cc-auth-header">
          <div className="cc-auth-logo">
            <span>CC</span>
          </div>

          <h1>CraveCraft Admin</h1>

          <p>
            Sign in to manage your food ordering
            platform.
          </p>
        </div>

        {error ? (
          <div
            className="cc-form-error"
            role="alert"
          >
            {error}
          </div>
        ) : null}

        <form
          className="cc-auth-form"
          onSubmit={handleSubmit}
        >
          <div className="cc-form-group">
            <label htmlFor="email">
              Email address
            </label>

            <input
              id="email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="admin@cravecraft.com"
              autoComplete="email"
              required
            />
          </div>

          <div className="cc-form-group">
            <label htmlFor="password">
              Password
            </label>

            <input
              id="password"
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Enter your password"
              autoComplete="current-password"
              required
            />
          </div>

          <button
            type="submit"
            className="cc-button cc-button-primary cc-auth-submit"
            disabled={loading}
          >
            {loading
              ? "Signing in..."
              : "Sign in"}
          </button>
        </form>

        <div className="cc-auth-footer">
          <span>
            CraveCraft Admin Dashboard
          </span>
        </div>
      </div>
    </div>
  );
};

export default Login;