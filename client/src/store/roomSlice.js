import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  rooms: [],
  currentRoomId: null,
  role: "listener", // 'speaker' | 'listener'
};

const roomSlice = createSlice({
  name: "room",
  initialState,
  reducers: {
    setRooms(state, action) {
      state.rooms = action.payload;
    },
    setCurrentRoom(state, action) {
      state.currentRoomId = action.payload?.roomId || null;
      if (action.payload?.role) state.role = action.payload.role;
    },
    resetRoom(state) {
      state.currentRoomId = null;
      state.role = "listener";
    },
  },
});

export const { setRooms, setCurrentRoom, resetRoom } = roomSlice.actions;
export default roomSlice.reducer;
