import { createSelector, createEntityAdapter } from "@reduxjs/toolkit";
import { apiSlice } from "../../api/apiSlice";

const integratorAdapter = createEntityAdapter({
    selectId: (integrator) => integrator._id,
});

const initialState = integratorAdapter.getInitialState();

export const integratorApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getIntegrators: builder.query({
            query: () => "/integrators",
            keepUnusedDataFor: 3,
            transformResponse: (responseData) => {
                if (!responseData) {
                    return integratorAdapter.setAll(initialState, []);
                }
                return integratorAdapter.setAll(initialState, responseData.data);
            },
            providesTags: (result, error, arg) => {
                if (!result?.ids) {
                    return [{ type: "Integrator", id: "LIST" }];
                }
                return [
                    { type: "Integrator", id: "LIST" },
                    ...result.ids.map((id) => ({ type: "Integrator", id })),
                ];
            },
        }),
        addIntegrator: builder.mutation({
            query: (integratorData) => ({
                url: "/integrators",
                method: "POST",
                body: integratorData,
            }),
            invalidatesTags: (result, error) => [
                { type: "Integrator", id: "LIST" },
            ],
        }),
        updateIntegrator: builder.mutation({
            query: ({ integratorId, data }) => ({
                url: `/integrators/${integratorId}`,
                method: "PATCH",
                body: data,
            }),
            invalidatesTags: (result, error) => [
                { type: "Integrator", id: "LIST" },
            ],
        }),
        regenerateApiKey: builder.mutation({
            query: (integratorId) => ({
                url: `/integrators/${integratorId}/regenerate-key`,
                method: "POST",
            }),
            invalidatesTags: (result, error, integratorId) => [
                { type: "Integrator", id: integratorId },
            ],
        }),
        updateIntegratorStatus: builder.mutation({
            query: ({ integratorId, status }) => ({
                url: `/integrators/${integratorId}/status`,
                method: "PATCH",
                body: { active: status },
            }),
            invalidatesTags: (result, error, { integratorId }) => [
                { type: "Integrator", id: integratorId },
            ],
        }),
    }),
});

export const {
    useGetIntegratorsQuery,
    useAddIntegratorMutation,
    useUpdateIntegratorMutation,
    useRegenerateApiKeyMutation,
    useUpdateIntegratorStatusMutation,
} = integratorApiSlice;

export const selectIntegratorResult = 
    integratorApiSlice.endpoints.getIntegrators.select();

const selectIntegratorsData = createSelector(
    selectIntegratorResult,
    (integratorResult) => integratorResult.data
);

export const { 
    selectAll: selectAllIntegrators, 
    selectById: selectIntegratorById 
} = integratorAdapter.getSelectors(
    (state) => selectIntegratorsData(state) ?? initialState
);