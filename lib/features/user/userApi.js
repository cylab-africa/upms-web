import { createSelector, createEntityAdapter } from "@reduxjs/toolkit";
import { apiSlice } from "../../api/baseQuery";

const userAdapter = createEntityAdapter({
    selectId: (user) => user._id,
});

const initialState = userAdapter.getInitialState();

export const userApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getUsers: builder.query({
            query: () => "/users",
            keepUnusedDataFor: 3,
            transformResponse: (responseData) => {
                if (responseData.statusCode !== 200) {
                    return userAdapter.setAll(initialState, []);
                }
                return userAdapter.setAll(initialState, responseData.data);
            },
            providesTags: (result, error, arg) => {
                if (!result?.ids) {
                    return [{ type: "User", id: "LIST" }];
                }
                return [{ type: "User", id: "LIST" }, ...result.ids.map((id) => ({ type: "User", id }))];
            },
        }),
        updateUserStatus: builder.mutation({
            query: ({ userId, status }) => ({
                url: `/users/activate/${userId}`,
                method: "PATCH",
                body: { active: status },
            }),
            invalidatesTags: (result, error, { userId }) => [
                { type: "User", id: userId },
                { type: "User", id: "LIST" },
            ],
        }),

        changePassword: builder.mutation({
            query: (passwordData) => ({
                url: "/users/change-password",
                method: "PATCH",
                body: passwordData,
            }),
            invalidatesTags: (result, error, arg) => [{ type: "User", id: "CURRENT" }],
        }),

        // Add forgot password mutation
        forgotPassword: builder.mutation({
            query: (emailData) => ({
                url: "/users/forgot-password",
                method: "POST",
                body: emailData,
            }),
        }),
        // Add reset password mutation
        resetPassword: builder.mutation({
            query: (resetData) => ({
                url: "/users/reset-password",
                method: "POST",
                body: resetData,
            }),
        }),

        updateUserData: builder.mutation({
            query: ({ userId, formData, userRole }) => ({
                url: `/users/${userId}`,
                method: "PATCH",
                body: {
                    ...formData,
                    role: userRole,
                },
            }),
            invalidatesTags: (result, error, { userId }) => [
                { type: "User", id: userId },
                { type: "User", id: "LIST" },
            ],
        }),
        addUserData: builder.mutation({
            query: ({ formData, userRole }) => ({
                url: `/users/`,
                method: "POST",
                body: {
                    ...formData,
                    role: userRole,
                },
            }),
            invalidatesTags: (result, error) => [{ type: "User", id: "LIST" }],
        }),
    }),
});

export const {
    useGetUsersQuery,
    useUpdateUserStatusMutation,
    useUpdateUserDataMutation,
    useAddUserDataMutation,
    useChangePasswordMutation,
    useForgotPasswordMutation,
    useResetPasswordMutation,
} = userApiSlice;
export const selectUserResult = userApiSlice.endpoints.getUsers.select();
const selectUsersData = createSelector(selectUserResult, (usersResult) => usersResult.data);

export const { selectAll: selectAllUsers, selectById: selectUserById } = userAdapter.getSelectors(
    (state) => selectUsersData(state) ?? initialState
);

export const selectUsersByRole = createSelector([selectAllUsers, (state, role) => role], (users, role) =>
    users.filter((user) => {
        return user.role === role;
    })
); 
