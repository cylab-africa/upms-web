import { createSlice } from "@reduxjs/toolkit";

// Add to authSlice.js
const authSlice = createSlice({
    name: "auth",
    initialState: {
        id: null,
        email: null,
        name: null,
        role: null,
        accessToken: null,
        refreshToken: null,
        isRefreshing: false, // Add this
    },
    reducers: {
        setCredentials: (state, action) => {
            const { _id, email, name, role, token, refreshToken } = action.payload.data;
            state.id = _id;
            state.email = email;
            state.name = name;
            state.role = role;
            state.accessToken = token;
            state.refreshToken = refreshToken;
        },
        logOut: (state, action) => {
            state.id = null;
            state.email = null;
            state.name = null;
            state.role = null;
            state.accessToken = null;
            state.refreshToken = null;
            state.isRefreshing = false; // Add this
        },
        updateTokens: (state, action) => {
            const { accessToken, refreshToken } = action.payload;
            if (accessToken) state.accessToken = accessToken;
            if (refreshToken) state.refreshToken = refreshToken;
        },
        setRefreshing: (state, action) => {
            state.isRefreshing = action.payload;
        },
        clearTokens: (state) => {
            state.accessToken = null;
            state.refreshToken = null;
        },
    },
});

// Export the new action
export const { setCredentials, logOut, updateTokens, setRefreshing, clearTokens } = authSlice.actions;

export default authSlice.reducer;

export const selectCurrentId = (state) => state.auth.id;
export const selectCurrentEmail = (state) => state.auth.email;
export const selectCurrentName = (state) => state.auth.name;
export const selectCurrentRole = (state) => state.auth.role;
export const selectCurrentAccessToken = (state) => state.auth.accessToken;
export const selectCurrentRefreshToken = (state) => state.auth.refreshToken;
