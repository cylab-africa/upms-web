import { createEntityAdapter, createSelector } from "@reduxjs/toolkit";
import { apiSlice } from "../../api/baseQuery";

const citizenAdapter = createEntityAdapter({
    selectId: (citizen) => citizen._id,
});

const initialState = citizenAdapter.getInitialState();

export const citizenApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getCitizens: builder.query({
            query: () => "/citizens",
            keepUnusedDataFor: 3,
            transformResponse: (responseData) => {
                if (!responseData) {
                    return citizenAdapter.setAll(initialState, []);
                }
                return citizenAdapter.setAll(initialState, responseData.data);
            },
            providesTags: (result, error, arg) => {
                if (!result?.ids) {
                    return [{ type: "Citizen", id: "LIST" }];
                }
                return [
                    { type: "Citizen", id: "LIST" },
                    ...result.ids.map((id) => ({ type: "Citizen", id })),
                ];
            },
        }),
        addCitizen: builder.mutation({
            query: (citizenData) => ({
                url: "/citizens",
                method: "POST",
                body: citizenData,
            }),
            invalidatesTags: (result, error) => [
                { type: "Citizen", id: "LIST" },
            ],
        }),

        updateCitizen: builder.mutation({
            query: ({ citizenId, data }) => ({
                url: `/citizens/${citizenId}`,
                method: "PATCH",
                body: data,
            }),
            invalidatesTags: (result, error) => [
                { type: "Citizen", id: "LIST" },
            ],
        }),
        uploadCitizens: builder.mutation({
            query: (formData) => ({
                url: `/citizens/file`,
                method: "POST",
                body: formData,
            }),
            invalidatesTags: (result, error) => [
                { type: "Citizen", id: "LIST" },
            ],
        }),

        updateCitizenUIN: builder.mutation({
            query: ({ citizenId, data }) => ({
                url: `/citizens/edit-vid/${citizenId}`,
                method: "PATCH",
                body: data,
            }),
            invalidatesTags: (result, error) => [
                { type: "Citizen", id: "LIST" },
            ],
        }),
        updateCitizenStatus: builder.mutation({
            query: ({ citizenId, status }) => ({
                url: `/citizens/${citizenId}/activate`,
                method: "PATCH",
                body: { active: status },
            }),
            invalidatesTags: (result, error, { citizenId }) => [
                { type: "Citizen", id: citizenId },
            ],
        }),
    }),
});

export const {
    useGetCitizensQuery,
    useUpdateCitizenStatusMutation,
    useAddCitizenMutation,
    useUpdateCitizenMutation,
    useUpdateCitizenUINMutation,
    useUploadCitizensMutation,
} = citizenApiSlice;
export const selectCitizenResult =
    citizenApiSlice.endpoints.getCitizens.select();
const selectCitizensData = createSelector(
    selectCitizenResult,
    (citizenResult) => citizenResult.data
);

export const { selectAll: selectAllCitizens, selectById: selectCitizenById } =
    citizenAdapter.getSelectors(
        (state) => selectCitizensData(state) ?? initialState
    );
