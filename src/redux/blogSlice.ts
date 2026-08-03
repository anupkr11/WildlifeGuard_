import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { BlogPost, SliceState } from "../types";

export const fetchBlogs = createAsyncThunk<BlogPost[]>(
  "blogs/fetchBlogs",
  async () => {
    const res = await fetch("https://wildlifeguard-backend.onrender.com/blog");
    return await res.json();
  }
);

const initialState: SliceState<BlogPost> = {
  data: [],
  loading: false,
  error: null,
};

const blogSlice = createSlice({
  name: "blogs",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchBlogs.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchBlogs.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(fetchBlogs.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      });
  },
});

export default blogSlice.reducer;
