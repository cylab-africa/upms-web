import { apiSlice } from "../../api/apiSlice";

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
    }),
});

export const { useLoginMutation, useRequestPasswordResetMutation } = authApiSlice;
