import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setRooms, setCurrentRoom } from "../store/roomSlice";
import { socket } from "../lib/socket";

export default function RoomList() {
  const dispatch = useDispatch();
  const rooms = useSelector((s) => s.room.rooms);
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("My Room");

  useEffect(() => {
    const fetchRooms = () => {
      socket.emit("room:list", null, (list) => dispatch(setRooms(list)));
    };
    fetchRooms();
    const interval = setInterval(fetchRooms, 2000);
    return () => clearInterval(interval);
  }, [dispatch]);

  const createRoom = () => {
    if (creating) return;
    setCreating(true);
    socket.emit("room:create", { name }, ({ roomId }) => {
      setCreating(false);
      dispatch(setCurrentRoom({ roomId, role: "speaker" }));
    });
  };

  const joinAsListener = (roomId) => {
    dispatch(setCurrentRoom({ roomId, role: "listener" }));
  };

  const joinAsSpeaker = (roomId) => {
    dispatch(setCurrentRoom({ roomId, role: "speaker" }));
  };

  return (
    <div className="container">
      <div className="toolbar">
        <div className="heading">Live Rooms</div>
        <div className="subtle" style={{ marginLeft: "auto" }}>
          {rooms.length} rooms
        </div>
      </div>

      <div className="card" style={{ marginBottom: 14 }}>
        <div className="row-wrap">
          <input
            className="input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Name your room"
          />
          <button
            className="btn btn-primary"
            onClick={createRoom}
            disabled={creating}
          >
            {creating ? "Creating…" : "Create & Speak"}
          </button>
          <span className="muted-hint">
            Create a new stage and start speaking
          </span>
        </div>
      </div>

      <div className="list">
        {rooms.map((r) => (
          <div key={r.id} className="card room-item">
            <div>
              <div className="heading" style={{ fontSize: 16 }}>
                {r.name}
              </div>
              <div className="row" style={{ marginTop: 6 }}>
                <span className="badge">🎤 {r.speakers}</span>
                <span className="badge">👂 {r.listeners}</span>
              </div>
            </div>
            <div className="row">
              <button
                className="btn btn-ghost"
                onClick={() => joinAsListener(r.id)}
              >
                Listen
              </button>
              <button
                className="btn btn-primary"
                onClick={() => joinAsSpeaker(r.id)}
              >
                Speak
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
