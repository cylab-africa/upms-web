import { createSelector, createEntityAdapter } from "@reduxjs/toolkit";
import { apiSlice } from "../../api/apiSlice";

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
                return [
                    { type: "User", id: "LIST" },
                    ...result.ids.map((id) => ({ type: "User", id })),
                ];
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
} = userApiSlice;
export const selectUserResult = userApiSlice.endpoints.getUsers.select();
const selectUsersData = createSelector(
    selectUserResult,
    (usersResult) => usersResult.data
);

export const { selectAll: selectAllUsers, selectById: selectUserById } =
    userAdapter.getSelectors((state) => selectUsersData(state) ?? initialState);

export const selectUsersByRole = createSelector(
    [selectAllUsers, (state, role) => role],
    (users, role) =>
        users.filter((user) => {
            console.log("ROLE", role);

            return user.role === role;
        })
);
