import { FormEvent, useState } from "react";
import { LoaderCircle, LockKeyhole } from "lucide-react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { getToken, saveToken } from "../api/client";
import { login } from "../api/zyaku";
import { DemoTitle } from "../components/DemoTitle";
import { Notice } from "../components/Notice";

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (getToken()) return <Navigate to="/posts" replace />;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const response = await login(username.trim(), password);
      saveToken(response.token);
      const destination = (location.state as { from?: string } | null)?.from || "/posts";
      navigate(destination, { replace: true });
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Sign-in failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-page">
      <header className="login-topbar">
        <DemoTitle linked={false} />
        <span className="login-top-note">Independent demo</span>
      </header>
      <section className="login-panel">
        <div className="login-mark"><LockKeyhole size={19} aria-hidden="true" /></div>
        <p className="eyebrow">Welcome back</p>
        <h1>Sign in</h1>
        <p className="login-description">Save the posts worth coming back to.</p>
        <form className="login-form" onSubmit={submit}>
          <label htmlFor="username">Username</label>
          <input
            id="username"
            className="text-input"
            autoComplete="username"
            required
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            placeholder="Your username"
          />
          <label htmlFor="password">Password</label>
          <input
            id="password"
            className="text-input"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Your password"
          />
          {error && <Notice kind="error">{error}</Notice>}
          <button className="button button-primary login-submit" type="submit" disabled={loading}>
            {loading ? <LoaderCircle className="spin" size={17} aria-hidden="true" /> : null}
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>
        <p className="login-footnote">Sign in with an account on the connected backend.</p>
      </section>
    </main>
  );
}
