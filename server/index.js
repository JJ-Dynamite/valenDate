import express from "express";
import http from "http";
import { Server as SocketIOServer } from "socket.io";
import cors from "cors";
import dotenv from "dotenv";
import { v4 as uuidv4 } from "uuid";

dotenv.config();

const app = express();
app.use(cors());
app.get("/", (_req, res) => {
  res.json({ status: "ok" });
});

const server = http.createServer(app);
const io = new SocketIOServer(server, {
  cors: { origin: "*", methods: ["GET", "POST"] },
});

// In-memory room state: { [roomId]: { name, speakers: Set<socketId>, listeners: Set<socketId> } }
const rooms = new Map();
// Random scroll queues by mode and group membership tracking
const randomQueues = {
  audio: new Set(),
  video: new Set(),
};
const socketToRandomGroup = new Map(); // socketId -> groupId
const randomGroups = new Map(); // groupId -> Set<socketId>

io.on("connection", (socket) => {
  socket.on("room:create", ({ name }, cb) => {
    const roomId = uuidv4();
    rooms.set(roomId, {
      name: name || "Room",
      speakers: new Set(),
      listeners: new Set(),
    });
    cb?.({ roomId });
  });

  socket.on("room:list", (_payload, cb) => {
    const list = Array.from(rooms.entries()).map(([id, r]) => ({
      id,
      name: r.name,
      speakers: r.speakers.size,
      listeners: r.listeners.size,
    }));
    cb?.(list);
  });

  socket.on("room:join", ({ roomId, role }, cb) => {
    const room = rooms.get(roomId);
    if (!room) return cb?.({ error: "not_found" });
    socket.join(roomId);
    if (role === "speaker") room.speakers.add(socket.id);
    else room.listeners.add(socket.id);
    io.to(roomId).emit("room:presence", {
      roomId,
      speakers: Array.from(room.speakers),
      listeners: Array.from(room.listeners),
    });
    cb?.({ ok: true });
  });

  socket.on("room:leave", ({ roomId }) => {
    const room = rooms.get(roomId);
    if (!room) return;
    room.speakers.delete(socket.id);
    room.listeners.delete(socket.id);
    socket.leave(roomId);
    io.to(roomId).emit("room:presence", {
      roomId,
      speakers: Array.from(room.speakers),
      listeners: Array.from(room.listeners),
    });
  });

  // WebRTC signaling via socket.io
  socket.on("webrtc:signal", ({ roomId, targetSocketId, data }) => {
    io.to(targetSocketId).emit("webrtc:signal", {
      from: socket.id,
      roomId,
      data,
    });
  });

  socket.on("disconnect", () => {
    // Remove from classic rooms
    for (const [roomId, room] of rooms.entries()) {
      const removed =
        room.speakers.delete(socket.id) || room.listeners.delete(socket.id);
      if (removed) {
        io.to(roomId).emit("room:presence", {
          roomId,
          speakers: Array.from(room.speakers),
          listeners: Array.from(room.listeners),
        });
      }
    }

    // Remove from random queues/groups
    randomQueues.audio.delete(socket.id);
    randomQueues.video.delete(socket.id);
    const gid = socketToRandomGroup.get(socket.id);
    if (gid) {
      const members = randomGroups.get(gid);
      if (members) {
        members.delete(socket.id);
        socket.leave(`random:${gid}`);
        if (members.size === 0) {
          randomGroups.delete(gid);
        } else {
          io.to(`random:${gid}`).emit("random:presence", {
            groupId: gid,
            members: Array.from(members),
          });
        }
      }
      socketToRandomGroup.delete(socket.id);
    }
  });

  // Random Scroll API
  socket.on("random:join", ({ mode }, cb) => {
    const m = mode === "video" ? "video" : "audio";
    // Leave previous group if any
    const prev = socketToRandomGroup.get(socket.id);
    if (prev) {
      const members = randomGroups.get(prev);
      if (members) {
        members.delete(socket.id);
        socket.leave(`random:${prev}`);
        if (members.size === 0) randomGroups.delete(prev);
        else
          io.to(`random:${prev}`).emit("random:presence", {
            groupId: prev,
            members: Array.from(members),
          });
      }
      socketToRandomGroup.delete(socket.id);
    }

    // Enqueue
    randomQueues.audio.delete(socket.id);
    randomQueues.video.delete(socket.id);
    randomQueues[m].add(socket.id);

    // Try to form a group of 4
    const q = randomQueues[m];
    if (q.size >= 4) {
      const selected = Array.from(q).slice(0, 4);
      for (const id of selected) q.delete(id);
      const groupId = uuidv4();
      const memberSet = new Set(selected);
      randomGroups.set(groupId, memberSet);
      for (const id of selected) {
        const s = io.sockets.sockets.get(id);
        if (s) {
          s.join(`random:${groupId}`);
          socketToRandomGroup.set(id, groupId);
          s.emit("random:group", { groupId, mode: m, members: selected });
        }
      }
    }
    cb?.({ ok: true });
  });

  socket.on("random:leave", (_payload, cb) => {
    randomQueues.audio.delete(socket.id);
    randomQueues.video.delete(socket.id);
    const gid = socketToRandomGroup.get(socket.id);
    if (gid) {
      const members = randomGroups.get(gid);
      if (members) {
        members.delete(socket.id);
        socket.leave(`random:${gid}`);
        if (members.size === 0) randomGroups.delete(gid);
        else
          io.to(`random:${gid}`).emit("random:presence", {
            groupId: gid,
            members: Array.from(members),
          });
      }
      socketToRandomGroup.delete(socket.id);
    }
    cb?.({ ok: true });
  });
});

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
  console.log(`signaling server listening on :${PORT}`);
});
