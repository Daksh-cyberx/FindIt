import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const RegisterPage = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [campusId, setCampusId] = useState("");
  const [password, setPassword] = useState("");
  const [isStaff, setIsStaff] = useState(false);
  const [adminSecret, setAdminSecret] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const payload = {
        name,
        email,
        campusId,
        password,
        ...(isStaff ? { role: "admin", adminSecret } : {}),
      };
      const user = await register(payload);
      navigate(user.role === "admin" ? "/admin" : "/");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container">
      <div className="auth-wrapper card">
        <h2 style={{ marginTop: 0 }}>Create FindIt Account</h2>
        <p style={{ color: "var(--text-muted)", marginTop: -6 }}>
          Join the campus lost &amp; found community.
        </p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="reg-name">Full Name</label>
            <input
              id="reg-name"
              type="text"
              required
              placeholder="e.g. Riya Patel"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="reg-email">Campus Email</label>
            <input
              id="reg-email"
              type="email"
              required
              placeholder="riya@campus.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="reg-campus-id">Student / Staff ID (optional)</label>
            <input
              id="reg-campus-id"
              type="text"
              placeholder="e.g. STU-2026-305"
              value={campusId}
              onChange={(e) => setCampusId(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="reg-password">Password (min 6 chars)</label>
            <input
              id="reg-password"
              type="password"
              required
              minLength={6}
              placeholder="Create a strong password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
              <input
                type="checkbox"
                style={{ width: "auto" }}
                checked={isStaff}
                onChange={(e) => setIsStaff(e.target.checked)}
              />
              Register as Campus Security Staff (Admin)
            </label>
          </div>

          {isStaff && (
            <div className="form-group">
              <label htmlFor="reg-admin-secret">Security Staff Registration Code</label>
              <input
                id="reg-admin-secret"
                type="password"
                required
                placeholder="Default dev code: FINDIT_SECURITY_2026"
                value={adminSecret}
                onChange={(e) => setAdminSecret(e.target.value)}
              />
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: "100%" }}
            disabled={submitting}
          >
            {submitting ? "Creating account..." : "Register"}
          </button>
        </form>

        <p style={{ marginTop: 16, marginBottom: 0, fontSize: "0.9rem" }}>
          Already registered?{" "}
          <Link to="/login" style={{ color: "var(--primary)", fontWeight: 600 }}>
            Login here
          </Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;
