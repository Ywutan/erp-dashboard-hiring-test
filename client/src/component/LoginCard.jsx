import React from "react";

export function LoginCard({ onLogin, loading }) {
  const [username, setUsername] = React.useState("candidate");
  const [password, setPassword] = React.useState("test123");

  return (
    <div className="card">
      <h3 style={{ marginTop: 0 }}>Login</h3>
      <div className="row">
        <input value={username} onChange={e => setUsername(e.target.value)} placeholder="username" />
        <input value={password} onChange={e => setPassword(e.target.value)} placeholder="password" type="password" />
        <button className="primary" onClick={() => onLogin(username, password)} disabled={loading}>
          {loading ? "Signing in..." : "Sign in"}
        </button>
      </div>
      <div className="small" style={{ marginTop: 8 }}>
        Use the provided credentials in README.
      </div>
    </div>
  );
}