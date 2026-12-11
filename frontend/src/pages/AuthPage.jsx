import { useState } from "react";
import { login, register } from "../api";
import Brand from "../components/Brand";

export default function AuthPage({ onLoggedIn }) {
  const [mode, setMode] = useState("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setInfo("");
    setLoading(true);
    try {
      if (mode === "register") {
        await register(username, password);
        setInfo("Account created. You can log in now.");
        setMode("login");
        setPassword("");
      } else {
        const data = await login(username, password);
        onLoggedIn(data.token, data.username);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function switchMode() {
    setMode(mode === "login" ? "register" : "login");
    setError("");
    setInfo("");
  }

  return (
    <main className="auth">
      <section className="auth-intro">
        <Brand />
        <h1>Encrypt and decrypt with a key made by a BB84 simulation.</h1>
        <p className="lead">
          Scramble a message or a picture with a one-time key, then unlock it again with the same
          key. Share the key as text or as a QR code.
        </p>
        <ol className="how">
          <li>Alice and Bob send random bits and measure them in random bases.</li>
          <li>They keep only the rounds where both used the same basis.</li>
          <li>The kept bits become the key that scrambles your data.</li>
        </ol>
        <p className="note">This is a software simulation. It does not use quantum hardware.</p>
      </section>

      <section className="auth-form">
        <form className="panel" onSubmit={handleSubmit}>
          <h2>{mode === "login" ? "Log in" : "Create an account"}</h2>

          <label htmlFor="username">Username</label>
          <input
            id="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
            minLength={3}
            maxLength={30}
            required
          />
          <p className="help">3 to 30 characters.</p>

          <label htmlFor="password">Password</label>
          <div className="pw">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              minLength={6}
              required
            />
            <button type="button" className="btn-link" onClick={() => setShowPassword(!showPassword)}>
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
          <p className="help">At least 6 characters.</p>

          {error && (
            <div className="alert alert-error" role="alert">
              {error}
            </div>
          )}
          {info && (
            <div className="alert alert-ok" role="status">
              {info}
            </div>
          )}

          <button className="btn btn-primary btn-block" type="submit" disabled={loading}>
            {loading && <span className="spinner" aria-hidden="true" />}
            {loading ? "Please wait" : mode === "login" ? "Log in" : "Create account"}
          </button>

          <button type="button" className="btn-link switch" onClick={switchMode}>
            {mode === "login" ? "Need an account? Register" : "Have an account? Log in"}
          </button>
        </form>
      </section>
    </main>
  );
}