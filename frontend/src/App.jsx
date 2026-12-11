import { useState } from "react";
import AuthPage from "./pages/AuthPage";
import ChatPage from "./pages/ChatPage";
import ImagePage from "./pages/ImagePage";
import Brand from "./components/Brand";

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem("token"));
  const [username, setUsername] = useState(() => localStorage.getItem("username"));
  const [tab, setTab] = useState("messages");

  function handleLoggedIn(newToken, name) {
    localStorage.setItem("token", newToken);
    localStorage.setItem("username", name);
    setToken(newToken);
    setUsername(name);
  }

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    setToken(null);
    setUsername(null);
  }

  if (!token) {
    return <AuthPage onLoggedIn={handleLoggedIn} />;
  }

  return (
    <div className="shell">
      <header className="nav">
        <Brand />
        <nav className="tabs" aria-label="Main">
          <button
            type="button"
            className={tab === "messages" ? "tab active" : "tab"}
            aria-current={tab === "messages" ? "page" : undefined}
            onClick={() => setTab("messages")}
          >
            Messages
          </button>
          <button
            type="button"
            className={tab === "images" ? "tab active" : "tab"}
            aria-current={tab === "images" ? "page" : undefined}
            onClick={() => setTab("images")}
          >
            Images
          </button>
        </nav>
        <div className="user">
          <span>{username}</span>
          <button type="button" className="btn btn-ghost btn-sm" onClick={handleLogout}>
            Log out
          </button>
        </div>
      </header>

      {/* Both pages stay mounted so results are kept when you switch tabs */}
      <main>
        <div hidden={tab !== "messages"}>
          <ChatPage token={token} onSessionExpired={handleLogout} />
        </div>
        <div hidden={tab !== "images"}>
          <ImagePage token={token} onSessionExpired={handleLogout} />
        </div>
      </main>

      <footer className="foot">A software simulation of BB84. It does not use quantum hardware.</footer>
    </div>
  );
}