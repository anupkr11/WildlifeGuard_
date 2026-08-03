import React from "react";
import { render } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";

import wildlifeReducer from "./redux/wildlifeSlice";
import programReducer from "./redux/programSlice";
import blogReducer from "./redux/blogSlice";
import type { RootState } from "./redux/store";

interface ExtendedRenderOptions {
  preloadedState?: Partial<RootState>;
  store?: any;
}

export function renderWithProviders(
  ui: React.ReactElement,
  {
    preloadedState,
    store = configureStore({
      reducer: {
        wildlife: wildlifeReducer,
        programs: programReducer,
        blogs: blogReducer,
      },
      preloadedState,
    }),
  }: ExtendedRenderOptions = {}
) {
  return {
    store,
    ...render(<Provider store={store}>{ui}</Provider>),
  };
}
