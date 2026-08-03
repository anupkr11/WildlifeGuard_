import { configureStore } from "@reduxjs/toolkit";
import wildlifeReducer from "./wildlifeSlice";
import programReducer from "./programSlice";
import blogReducer from "./blogSlice";

export const store = configureStore({
  reducer: {
    wildlife: wildlifeReducer,
    programs: programReducer,
    blogs: blogReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
