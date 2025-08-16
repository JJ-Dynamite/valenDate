// cspell:ignore topbar Valen
import "./App.css";
import { Provider, useSelector } from "react-redux";
import React from "react";
import { store } from "./store";
import RoomList from "./components/RoomList";
import RoomView from "./components/RoomView";
import RandomScroll from "./components/RandomScroll";
import Search from "./components/Search";
import Chats from "./components/Chats";
import Notifications from "./components/Notifications";
import Profile from "./components/Profile";
import HomeScreen from "./components/HomeScreen";

function AppShell() {
  const currentRoomId = useSelector((s) => s.room.currentRoomId);
  const [tab, setTab] = React.useState("random");
  const [screen, setScreen] = React.useState("main"); // 'main' | 'notifications' | 'profile'
  return (
    <div className="shell">
      <header className="shell-header">
        <div className="topbar" style={{ width: "100%" }}>
          <div className="brand">
            <span className="brand-icon">
              <svg className="icon" viewBox="0 0 24 24">
                <path d="M12 2 4 6v8l8 8 8-8V6l-8-4Z" />
              </svg>
            </span>
            <span className="brand-text">Valen</span>
          </div>
          <div className="duo">
            <button
              className="duo-btn"
              onClick={() => setScreen("chats")}
              title="Messages"
              aria-label="Messages"
            >
              <svg className="icon" viewBox="0 0 24 24">
                <path d="M4 5h16v10H7l-3 3V5Z" />
              </svg>
            </button>
            <button
              className="duo-btn"
              onClick={() => setScreen("notifications")}
              title="Notifications"
              aria-label="Notifications"
            >
              <svg className="icon" viewBox="0 0 24 24">
                <path d="M12 22a2 2 0 0 0 2-2H10a2 2 0 0 0 2 2Zm6-6V11a6 6 0 1 0-12 0v5l-2 2v1h16v-1l-2-2Z" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      <main className="shell-content">
        {screen === "notifications" ? (
          <Notifications onBack={() => setScreen("main")} hideHeader />
        ) : screen === "profile" ? (
          <Profile />
        ) : tab === "random" ? (
          <div className="reels fit">
            <HomeScreen />
          </div>
        ) : tab === "search" ? (
          <Search />
        ) : (
          <Chats />
        )}
      </main>

      {screen === "main" && (
        <div className="dock">
          <div className="dock-inner">
            <button
              className={`dock-btn ${
                tab === "random" ? "dock-active" : "dock-round"
              }`}
              onClick={() => setTab("random")}
              aria-pressed={tab === "random"}
            >
              <svg className="dock-icon" viewBox="0 0 24 24">
                <path d="M12 3 3 9v12h6v-6h6v6h6V9l-9-6Z" />
              </svg>
              {tab === "random" && <span>Home</span>}
            </button>
            <button
              className="dock-btn dock-round"
              onClick={() => setTab("search")}
              aria-pressed={tab === "search"}
            >
              <svg className="dock-icon" viewBox="0 0 24 24">
                <path d="M21 20.3 16.7 16A8 8 0 1 0 16 16.7L20.3 21 21 20.3ZM4 11a7 7 0 1 1 7 7 7 7 0 0 1-7-7Z" />
              </svg>
            </button>
            <button
              className="dock-btn dock-round"
              onClick={() => setTab("chats")}
              aria-pressed={tab === "chats"}
            >
              <svg className="dock-icon" viewBox="0 0 24 24">
                <path d="M4 5h16v10H7l-3 3V5Z" />
              </svg>
            </button>
            <button
              className="dock-btn dock-round"
              onClick={() => setScreen("profile")}
              aria-pressed={screen === "profile"}
            >
              <svg className="dock-icon" viewBox="0 0 24 24">
                <path d="M12 12a5 5 0 1 0-5-5 5 5 0 0 0 5 5Zm0 2c-4 0-8 2-8 5v1h16v-1c0-3-4-5-8-5Z" />
              </svg>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <AppShell />
    </Provider>
  );
}
