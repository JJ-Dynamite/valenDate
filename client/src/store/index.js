import { configureStore } from "@reduxjs/toolkit";
import roomReducer from "./roomSlice";
import profileReducer from "./profileSlice";

export const store = configureStore({
  reducer: {
    room: roomReducer,
    profile: profileReducer,
  },
});
