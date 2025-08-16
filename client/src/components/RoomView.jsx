import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { resetRoom } from "../store/roomSlice";
import { socket } from "../lib/socket";
import Peer from "simple-peer";

export default function RoomView() {
  const dispatch = useDispatch();
  const roomId = useSelector((s) => s.room.currentRoomId);
  const role = useSelector((s) => s.room.role);

  const [presence, setPresence] = useState({ speakers: [], listeners: [] });
  const [error, setError] = useState("");
  const localStreamRef = useRef(null);
  const peersRef = useRef(new Map()); // targetSocketId -> Peer

  useEffect(() => {
    if (!roomId) return;

    let cancelled = false;

    const join = async () => {
      try {
        if (role === "speaker") {
          const stream = await navigator.mediaDevices.getUserMedia({
            audio: true,
          });
          localStreamRef.current = stream;
        }
        socket.emit("room:join", { roomId, role }, ({ error: joinError }) => {
          if (joinError) setError(joinError);
        });
      } catch (e) {
        setError(e?.message || "Microphone permission denied");
      }
    };

    join();

    const onPresence = (payload) => {
      if (cancelled) return;
      setPresence({ speakers: payload.speakers, listeners: payload.listeners });
      if (role === "listener") {
        // connect to all speakers
        for (const speakerId of payload.speakers) {
          ensurePeer(speakerId, false);
        }
      } else if (role === "speaker") {
        // connect to listeners and other speakers
        const targets = new Set([...payload.listeners, ...payload.speakers]);
        targets.delete(socket.id);
        for (const targetId of targets) {
          ensurePeer(targetId, true);
        }
      }
    };

    const onSignal = ({ from, data }) => {
      const peer = peersRef.current.get(from);
      if (peer) {
        peer.signal(data);
      } else {
        // late peer creation
        ensurePeer(from, role === "speaker");
        peersRef.current.get(from)?.signal(data);
      }
    };

    socket.on("room:presence", onPresence);
    socket.on("webrtc:signal", onSignal);

    return () => {
      cancelled = true;
      socket.off("room:presence", onPresence);
      socket.off("webrtc:signal", onSignal);
      socket.emit("room:leave", { roomId });
      for (const peer of peersRef.current.values()) peer.destroy();
      peersRef.current.clear();
      if (localStreamRef.current) {
        for (const t of localStreamRef.current.getTracks()) t.stop();
        localStreamRef.current = null;
      }
    };
  }, [roomId, role]);

  const ensurePeer = (targetSocketId, initiator) => {
    if (peersRef.current.has(targetSocketId))
      return peersRef.current.get(targetSocketId);
    // Decide initiator deterministically to avoid double-initiator when two speakers connect
    const shouldInitiate =
      typeof initiator === "boolean"
        ? initiator
        : (socket.id || "") > (targetSocketId || "");

    const peer = new Peer({
      initiator: shouldInitiate,
      trickle: true,
      stream: role === "speaker" ? localStreamRef.current : undefined,
      config: {
        iceServers: [
          { urls: "stun:stun.l.google.com:19302" },
          { urls: "stun:global.stun.twilio.com:3478?transport=udp" },
        ],
      },
    });
    peer.on("signal", (data) => {
      socket.emit("webrtc:signal", { roomId, targetSocketId, data });
    });
    peer.on("stream", (remoteStream) => {
      attachRemoteAudio(targetSocketId, remoteStream);
    });
    peer.on("error", () => {});
    peer.on("close", () => {
      peersRef.current.delete(targetSocketId);
      detachRemoteAudio(targetSocketId);
    });
    peersRef.current.set(targetSocketId, peer);
    return peer;
  };

  const attachRemoteAudio = (id, stream) => {
    const elId = `audio-${id}`;
    let audioEl = document.getElementById(elId);
    if (!audioEl) {
      audioEl = document.createElement("audio");
      audioEl.setAttribute("id", elId);
      audioEl.setAttribute("autoplay", "autoplay");
      audioEl.setAttribute("playsinline", "playsinline");
      audioEl.style.display = "none";
      document.body.appendChild(audioEl);
    }
    audioEl.srcObject = stream;
  };

  const detachRemoteAudio = (id) => {
    const el = document.getElementById(`audio-${id}`);
    if (el && el.parentNode) el.parentNode.removeChild(el);
  };

  if (!roomId) return null;

  return (
    <div className="container">
      <div className="toolbar">
        <div className="heading">Room</div>
        <span className="badge" style={{ marginLeft: "auto" }}>
          {role}
        </span>
        <button
          className="btn btn-danger"
          onClick={() => dispatch(resetRoom())}
        >
          Leave
        </button>
      </div>

      {error && <p style={{ color: "red" }}>{error}</p>}

      <div className="card" style={{ marginBottom: 14 }}>
        <div className="row" style={{ gap: 16 }}>
          <span className="badge">🎤 {presence.speakers.length} Speakers</span>
          <span className="badge">
            👂 {presence.listeners.length} Listeners
          </span>
        </div>
      </div>
    </div>
  );
}
