import AuthenticationManager from "../../AuthenticationManager"; // Add this import
import { apiSlice } from "../../api/baseQuery";
import { logOut } from "./authSlice";

export const authApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        login: builder.mutation({
            query: (credentials) => ({
                url: "/users/login",
                method: "POST",
                body: { ...credentials },
            }),
        }),
        requestPasswordReset: builder.mutation({
            query: (credentials) => ({
                url: "/auth/forgot-password",
                method: "POST",
                body: credentials,
            }),
        }),
        logOut: builder.mutation({
            query: () => ({
                url: "/users/logout",
                method: "POST",
            }),
            async onQueryStarted(_, { dispatch, queryFulfilled }) {
                try {
                    await queryFulfilled;
                } catch (err) {
                    console.error("Logout API call failed", err);
                } finally {
                    // Always clear local data regardless of API success
                    dispatch(logOut());
                    AuthenticationManager.deleteSavedUser();
                }
            },
        }),
        refreshToken: builder.mutation({
            query: (refreshToken) => ({
                url: "/users/refresh-token",
                method: "POST",
                body: { refreshToken },
            }),
        }),
        requestDemo: builder.mutation({
            query: (demoRequest) => ({
                url: "/demo-requests",
                method: "POST",
                body: demoRequest,
            }),
        }),
    }),
});

export const {
    useLoginMutation,
    useRequestPasswordResetMutation,
    useLogOutMutation,
    useRefreshTokenMutation,
    useRequestDemoMutation,
} = authApiSlice;
