import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { register } from "../api/auth";

export default function RegisterPage() {
  const { user } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to="/" replace />;

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await register({ name, email, password });
      setSubmitted(true);
    } catch (requestError) {
      setError(requestError.message || "Unable to submit registration.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="register-title">
        <Link className="brand" to="/" aria-label="AccessPulse home">AccessPulse</Link>
        <p className="eyebrow">GET STARTED</p>
        <h1 id="register-title">
          {submitted ? "Continue to sign in" : "Create your account"}
        </h1>
        {submitted ? (
          <>
            <p className="muted" role="status">
              If an account can be created, you can now sign in.
            </p>
            <Link className="button button-primary button-wide auth-link-button" to="/login">
              Go to sign in
            </Link>
          </>
        ) : (
          <>
            <p className="muted">Join your community in making places accessible.</p>
            <form className="auth-form" onSubmit={handleSubmit}>
              {error && <p className="form-error" role="alert">{error}</p>}
              <label className="field">
                <span>Full name</span>
                <input
                  type="text"
                  name="name"
                  autoComplete="name"
                  minLength={2}
                  maxLength={100}
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  required
                />
              </label>
              <label className="field">
                <span>Email address</span>
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  maxLength={254}
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                />
              </label>
              <label className="field">
                <span>Password</span>
                <input
                  type="password"
                  name="password"
                  autoComplete="new-password"
                  minLength={8}
                  maxLength={72}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                />
                <small>Use at least 8 characters.</small>
              </label>
              <button className="button button-primary button-wide" disabled={submitting}>
                {submitting ? "Submitting…" : "Create account"}
              </button>
            </form>

            <p className="auth-switch">
              Already registered? <Link to="/login">Sign in</Link>
            </p>
          </>
        )}
      </section>
    </main>
  );
}
