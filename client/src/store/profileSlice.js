import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  preferredMode: "audio", // "audio" | "video"
};

const profileSlice = createSlice({
  name: "profile",
  initialState,
  reducers: {
    setPreferredMode(state, action) {
      state.preferredMode = action.payload === "video" ? "video" : "audio";
    },
  },
});

export const { setPreferredMode } = profileSlice.actions;
export default profileSlice.reducer;
