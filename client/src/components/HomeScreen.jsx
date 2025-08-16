import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { setPreferredMode } from "../store/profileSlice";
import RandomScroll from "./RandomScroll";

export default function HomeScreen() {
  const dispatch = useDispatch();
  const [viewMode, setViewMode] = useState("audio"); // 'audio' | 'video'

  useEffect(() => {
    // Keep global preference in sync for the RandomScroll implementation
    dispatch(setPreferredMode(viewMode === "video" ? "video" : "audio"));
  }, [viewMode, dispatch]);

  const avatars = [
    "https://i.pravatar.cc/120?img=32",
    "https://i.pravatar.cc/120?img=15",
    "https://i.pravatar.cc/120?img=5",
    "https://i.pravatar.cc/120?img=8",
    "https://i.pravatar.cc/120?img=20",
    "https://i.pravatar.cc/120?img=30",
    "https://i.pravatar.cc/120?img=16",
    "https://i.pravatar.cc/120?img=40",
    "https://i.pravatar.cc/120?img=22",
    "https://i.pravatar.cc/120?img=45",
    "https://i.pravatar.cc/120?img=10",
    "https://i.pravatar.cc/120?img=48",
  ];

  return (
    <div className="home">
      <div
        className="row-wrap"
        style={{ alignItems: "center", marginBottom: 12 }}
      >
        <div className="home-title" style={{ marginBottom: 0 }}>
          Building your brand
        </div>
        <div
          style={{
            marginLeft: "auto",
            display: "flex",
            gap: 8,
            flexWrap: "wrap",
          }}
        >
          <button
            className={`btn ${
              viewMode === "audio" ? "btn-primary" : "btn-ghost"
            }`}
            onClick={() => setViewMode("audio")}
            aria-pressed={viewMode === "audio"}
          >
            Audio
          </button>
          <button
            className={`btn ${
              viewMode === "video" ? "btn-primary" : "btn-ghost"
            }`}
            onClick={() => setViewMode("video")}
            aria-pressed={viewMode === "video"}
          >
            Video
          </button>
        </div>
      </div>

      {viewMode === "video" ? (
        <div className="reels fit">
          <RandomScroll />
        </div>
      ) : (
        <>
          <div className="home-header">
            <div className="home-user"></div>
          </div>

          <div className="home-subtitle">Speaking now …</div>

          <div className="home-stage">
            <div className="home-center">
              <img src="https://i.pravatar.cc/180?img=64" alt="host" />
            </div>
          </div>

          <div className="home-grid">
            {avatars.map((src, i) => (
              <div key={i} className="avatar">
                <img src={src} alt="person" />
              </div>
            ))}
          </div>

          <div className="home-controls">
            <button className="ctrl" aria-label="Close room">
              <svg className="icon" viewBox="0 0 24 24">
                <path d="M6.225 4.811 4.811 6.225 9.586 11l-4.775 4.775 1.414 1.414L11 12.414l4.775 4.775 1.414-1.414L12.414 11l4.775-4.775-1.414-1.414L11 9.586 6.225 4.811Z" />
              </svg>
            </button>
            <button className="ctrl-lg" aria-label="Mic">
              <svg className="icon-lg" viewBox="0 0 24 24">
                <path d="M12 14a3 3 0 0 0 3-3V6a3 3 0 1 0-6 0v5a3 3 0 0 0 3 3Zm-7-3a1 1 0 0 0-2 0 9 9 0 0 0 8 8v3h2v-3a9 9 0 0 0 8-8 1 1 0 1 0-2 0 7 7 0 0 1-14 0Z" />
              </svg>
            </button>
            <button className="ctrl" aria-label="Emoji">
              <svg className="icon" viewBox="0 0 24 24">
                <path d="M12 2a10 10 0 1 0 10 10A10.011 10.011 0 0 0 12 2Zm-4 6a1.5 1.5 0 1 1-1.5 1.5A1.5 1.5 0 0 1 8 8Zm8 0a1.5 1.5 0 1 1-1.5 1.5A1.5 1.5 0 0 1 16 8Zm-4 9a6 6 0 0 1-5.291-3h10.582A6 6 0 0 1 12 17Z" />
              </svg>
            </button>
          </div>
        </>
      )}
    </div>
  );
}
