import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { ProgramItem, SliceState } from "../types";

export const fetchPrograms = createAsyncThunk<ProgramItem[]>(
  "programs/fetchPrograms",
  async () => {
    const res = await fetch("https://wildlifeguard-backend.onrender.com/program");
    return res.json();
  }
);

export const deleteProgram = createAsyncThunk<string | number, string | number>(
  "programs/deleteProgram",
  async (id) => {
    await fetch(`https://wildlifeguard-backend.onrender.com/program/${id}`, {
      method: "DELETE",
    });
    return id;
  }
);

const initialState: SliceState<ProgramItem> = {
  data: [],
  loading: false,
  error: null,
};

const programSlice = createSlice({
  name: "programs",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchPrograms.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchPrograms.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(fetchPrograms.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      .addCase(deleteProgram.fulfilled, (state, action) => {
        state.data = state.data.filter((p) => p.ID !== action.payload && p.id !== action.payload);
      });
  },
});

export default programSlice.reducer;
