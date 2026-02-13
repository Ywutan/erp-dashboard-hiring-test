import React from "react";
import { api, setToken, clearToken } from "./api.js";
import DebugPanel from "./component/DebugPanel.jsx";
import { LoginCard } from "./component/LoginCard.jsx";
import { Dashboard } from "./component/Dashboard.jsx";

function todayISO() {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mm}-${dd}`;
}

export default function App() {
  const [token, setTokenState] = React.useState(null);

  const [banner, setBanner] = React.useState(null); // { type: 'ok'|'err', text }
  const [loading, setLoading] = React.useState(false);

  // Auth
  async function handleLogin(username, password) {
    setBanner(null);
    setLoading(true);
    try {
      const r = await api.login(username, password);
      setToken(r.token);
      setTokenState(r.token);
    } catch (e) {
      setBanner({ type: "err", text: e.message || "Login failed" });
    } finally {
      setLoading(false);
    }
  }

  function handleLogout() {
    clearToken();
    setTokenState(null);
  }

  return (
    <div className="container">
      <div className="space-between" style={{ marginBottom: 12 }}>
        <h2 style={{ margin: 0 }}>ERP Dashboard Hiring Test (Phase 1)</h2>
        {token && <button className="danger" onClick={handleLogout}>Logout</button>}
      </div>

      {banner && <div className={`banner ${banner.type}`}>{banner.text}</div>}

      {!token ? (
        <LoginCard onLogin={handleLogin} loading={loading} />
      ) : (
        <Dashboard setBanner={setBanner} />
      )}

      <DebugPanel />
    </div>
  );
}
