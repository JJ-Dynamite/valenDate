import { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setPreferredMode } from "../store/profileSlice";
import { socket } from "../lib/socket";
import Peer from "simple-peer";

export default function RandomScroll() {
  const dispatch = useDispatch();
  const mode = useSelector((s) => s.profile.preferredMode);

  const [group, setGroup] = useState({ groupId: null, members: [] });
  const [error, setError] = useState("");
  const localStreamRef = useRef(null);
  const peersRef = useRef(new Map()); // socketId -> Peer
  const reelsRef = useRef(null);
  const touchStartYRef = useRef(null);
  const lastTriggerRef = useRef(0);
  const micOnRef = useRef(true);
  const camOnRef = useRef(true);

  const cleanupSession = useCallback(() => {
    for (const peer of peersRef.current.values()) peer.destroy();
    peersRef.current.clear();
    if (localStreamRef.current) {
      for (const t of localStreamRef.current.getTracks()) t.stop();
      localStreamRef.current = null;
    }
  }, []);

  useEffect(() => {
    // Ensure placeholders exist initially
    resetPlaceholders();

    const onGroup = async ({ groupId, mode: m, members }) => {
      try {
        if (!localStreamRef.current) {
          const constraints =
            m === "video" ? { audio: true, video: true } : { audio: true };
          localStreamRef.current = await navigator.mediaDevices.getUserMedia(
            constraints
          );
          micOnRef.current = true;
          camOnRef.current = m === "video";
        }
        setGroup({ groupId, members });
        // Connect to all others
        for (const id of members) {
          if (id === socket.id) continue;
          ensurePeer(id, socket.id > id, m);
        }
      } catch (e) {
        setError(e?.message || "Media permission denied");
      }
    };
    const onPresence = ({ groupId, members }) => {
      setGroup({ groupId, members });
    };
    const onSignal = ({ from, data }) => {
      peersRef.current.get(from)?.signal(data);
    };
    socket.on("random:group", onGroup);
    socket.on("random:presence", onPresence);
    socket.on("webrtc:signal", onSignal);
    return () => {
      socket.off("random:group", onGroup);
      socket.off("random:presence", onPresence);
      socket.off("webrtc:signal", onSignal);
    };
  }, []);

  const ensurePeer = (targetSocketId, initiator, m) => {
    if (peersRef.current.has(targetSocketId))
      return peersRef.current.get(targetSocketId);
    const peer = new Peer({
      initiator,
      trickle: true,
      stream: localStreamRef.current || undefined,
      config: {
        iceServers: [
          { urls: "stun:stun.l.google.com:19302" },
          { urls: "stun:global.stun.twilio.com:3478?transport=udp" },
        ],
      },
    });
    peer.on("signal", (data) => {
      socket.emit("webrtc:signal", {
        roomId: group.groupId,
        targetSocketId,
        data,
      });
    });
    peer.on("stream", (remoteStream) => {
      attachMedia(targetSocketId, remoteStream, m);
    });
    peer.on("close", () => {
      peersRef.current.delete(targetSocketId);
      detachMedia(targetSocketId);
    });
    peer.on("error", () => {});
    peersRef.current.set(targetSocketId, peer);
    return peer;
  };

  const attachMedia = (id, stream, m) => {
    const containerId = `tile-${id}`;
    let container = document.getElementById(containerId);
    if (!container) {
      container = document.createElement("div");
      container.setAttribute("id", containerId);
      container.style.width = "48%";
      container.style.aspectRatio = "1/1";
      container.style.background = "#111";
      container.style.display = "flex";
      container.style.alignItems = "center";
      container.style.justifyContent = "center";
      container.style.borderRadius = "8px";
      container.style.overflow = "hidden";
      document.getElementById("grid").appendChild(container);
    }
    if (m === "video") {
      let video = container.querySelector("video");
      if (!video) {
        video = document.createElement("video");
        video.setAttribute("autoplay", "autoplay");
        video.setAttribute("playsinline", "playsinline");
        video.muted = false;
        video.style.width = "100%";
        video.style.height = "100%";
        video.style.objectFit = "cover";
        container.appendChild(video);
      }
      video.srcObject = stream;
    } else {
      let audio = container.querySelector("audio");
      if (!audio) {
        audio = document.createElement("audio");
        audio.setAttribute("autoplay", "autoplay");
        audio.setAttribute("playsinline", "playsinline");
        container.appendChild(audio);
      }
      audio.srcObject = stream;
      container.textContent = "🎧";
    }
  };

  const detachMedia = (id) => {
    const container = document.getElementById(`tile-${id}`);
    if (container && container.parentNode)
      container.parentNode.removeChild(container);
  };

  const joinNext = async () => {
    setError("");
    resetPlaceholders();
    cleanupSession();
    socket.emit("random:join", { mode }, () => {});
  };

  const leaveGroup = () => {
    resetPlaceholders();
    cleanupSession();
    socket.emit("random:leave", {});
    setGroup({ groupId: null, members: [] });
  };

  const resetPlaceholders = () => {
    const grid = document.getElementById("grid");
    if (!grid) return;
    grid.innerHTML = "";
    for (let i = 1; i <= 4; i += 1) {
      const d = document.createElement("div");
      d.className = "tile placeholder";
      d.textContent = String(i);
      grid.appendChild(d);
    }
  };

  useEffect(() => {
    const onWheel = (e) => {
      if (Math.abs(e.deltaY) > 40) {
        const now = Date.now();
        if (now - lastTriggerRef.current > 900) {
          lastTriggerRef.current = now;
          joinNext();
        }
      }
    };
    const onTouchStart = (e) => {
      touchStartYRef.current = e.touches?.[0]?.clientY ?? 0;
    };
    const onTouchEnd = (e) => {
      const y0 = touchStartYRef.current ?? 0;
      const y1 = e.changedTouches?.[0]?.clientY ?? y0;
      if (y0 - y1 > 40) {
        const now = Date.now();
        if (now - lastTriggerRef.current > 900) {
          lastTriggerRef.current = now;
          joinNext();
        }
      }
      touchStartYRef.current = null;
    };
    const el = reelsRef.current;
    if (el) {
      el.addEventListener("wheel", onWheel, { passive: true });
      el.addEventListener("touchstart", onTouchStart, { passive: true });
      el.addEventListener("touchend", onTouchEnd, { passive: true });
    }
    return () => {
      if (el) {
        el.removeEventListener("wheel", onWheel);
        el.removeEventListener("touchstart", onTouchStart);
        el.removeEventListener("touchend", onTouchEnd);
      }
    };
  }, [joinNext]);

  const toggleMic = () => {
    const stream = localStreamRef.current;
    if (!stream) return;
    micOnRef.current = !micOnRef.current;
    for (const t of stream.getAudioTracks()) t.enabled = micOnRef.current;
  };

  const toggleCam = () => {
    const stream = localStreamRef.current;
    if (!stream) return;
    camOnRef.current = !camOnRef.current;
    for (const t of stream.getVideoTracks()) t.enabled = camOnRef.current;
  };

  return (
    <div className="reels" ref={reelsRef}>
      <div className="reel">
        <div className="overlay-top">
          <span className="badge">GROUP CALL</span>
          <div className="row" style={{ marginLeft: "auto" }}>
            <label className="subtle">Mode</label>
            <select
              className="input"
              value={mode}
              onChange={(e) => dispatch(setPreferredMode(e.target.value))}
              style={{ minWidth: 120 }}
            >
              <option value="audio">Audio</option>
              <option value="video">Video</option>
            </select>
          </div>
        </div>

        <div className="grid-call" id="grid">
          <div className="tile placeholder">1</div>
          <div className="tile placeholder">2</div>
          <div className="tile placeholder">3</div>
          <div className="tile placeholder">4</div>
        </div>

        <div className="overlay-bottom">
          <div className="row" style={{ gap: 12 }}>
            <button
              className="ctrl"
              onClick={toggleMic}
              title="Toggle mic"
              aria-label="Toggle mic"
            >
              <svg className="icon" viewBox="0 0 24 24">
                <path d="M12 14a3 3 0 0 0 3-3V6a3 3 0 1 0-6 0v5a3 3 0 0 0 3 3Zm-7-3a1 1 0 0 0-2 0 9 9 0 0 0 8 8v3h2v-3a9 9 0 0 0 8-8 1 1 0 1 0-2 0 7 7 0 0 1-14 0Z" />
              </svg>
            </button>
            <button
              className="ctrl-lg"
              onClick={toggleCam}
              title="Toggle camera"
              aria-label="Toggle camera"
            >
              <svg className="icon-lg" viewBox="0 0 24 24">
                <path d="M4 7a3 3 0 0 0-3 3v4a3 3 0 0 0 3 3h9a3 3 0 0 0 3-3V8a1 1 0 0 0-1-1H4Zm15.5 1.5 3.5-2v11l-3.5-2V8.5Z" />
              </svg>
            </button>
            <button
              className="ctrl"
              onClick={joinNext}
              title="Next group"
              aria-label="Next group"
            >
              <svg className="icon" viewBox="0 0 24 24">
                <path d="M5 4l8 8-8 8V4Zm10 0h4v16h-4V4Z" />
              </svg>
            </button>
          </div>
          {group.groupId && (
            <span className="badge">
              Group: {group.groupId.slice(0, 6)} · {group.members.length}/4
            </span>
          )}
        </div>
      </div>
      {error && (
        <p style={{ color: "red", position: "absolute", top: 60, left: 16 }}>
          {error}
        </p>
      )}
    </div>
  );
}
