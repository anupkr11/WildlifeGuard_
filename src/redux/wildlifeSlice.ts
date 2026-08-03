import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { WildlifeItem, SliceState } from "../types";

export const fetchWildlife = createAsyncThunk<WildlifeItem[]>(
  "wildlife/fetchWildlife",
  async () => {
    const res = await fetch("https://wildlifeguard-backend.onrender.com/wildlife/");
    return await res.json();
  }
);

const initialState: SliceState<WildlifeItem> = {
  data: [],
  loading: false,
  error: null,
};

const wildlifeSlice = createSlice({
  name: "wildlife",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchWildlife.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchWildlife.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(fetchWildlife.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      });
  },
});

export default wildlifeSlice.reducer;
