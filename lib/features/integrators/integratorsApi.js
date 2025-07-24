import { createEntityAdapter, createSelector } from "@reduxjs/toolkit";
import { apiSlice } from "../../api/baseQuery";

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
                return [{ type: "Integrator", id: "LIST" }, ...result.ids.map((id) => ({ type: "Integrator", id }))];
            },
        }),
        addIntegrator: builder.mutation({
            query: (integratorData) => ({
                url: "/integrators",
                method: "POST",
                body: integratorData,
            }),
            invalidatesTags: (result, error) => [{ type: "Integrator", id: "LIST" }],
        }),
        updateIntegrator: builder.mutation({
            query: ({ integratorId, data }) => ({
                url: `/integrators/${integratorId}`,
                method: "PATCH",
                body: data,
            }),
            invalidatesTags: (result, error) => [{ type: "Integrator", id: "LIST" }],
        }),
        regenerateApiKey: builder.mutation({
            query: (integratorId) => ({
                url: `/integrators/${integratorId}/regenerate-api-key`,
                method: "PATCH",
            }),
            invalidatesTags: (result, error, integratorId) => [{ type: "Integrator", id: integratorId }],
        }),

        getWebhookTypes: builder.query({
            query: () => "/integrators/webhook/types",
            transformResponse: (responseData) => {
                if (!responseData) {
                    return [];
                }
                return responseData.data;
            },
            providesTags: (result, error, arg) => [{ type: "Integrator", id: "LIST" }],
        }),
        updateIntegratorStatus: builder.mutation({
            query: ({ integratorId, status }) => ({
                url: `/integrators/${integratorId}/activate`,
                method: "PATCH",
                body: { isActive: status },
            }),
            invalidatesTags: (result, error, { integratorId }) => [{ type: "Integrator", id: integratorId }],
        }),
    }),
});

export const {
    useGetIntegratorsQuery,
    useAddIntegratorMutation,
    useUpdateIntegratorMutation,
    useRegenerateApiKeyMutation,
    useUpdateIntegratorStatusMutation,
    useGetIntegratorByApiKeyQuery,
    useGetWebhookTypesQuery,
} = integratorApiSlice;

export const selectIntegratorResult = integratorApiSlice.endpoints.getIntegrators.select();

const selectIntegratorsData = createSelector(selectIntegratorResult, (integratorResult) => integratorResult.data);

export const { selectAll: selectAllIntegrators, selectById: selectIntegratorById } = integratorAdapter.getSelectors(
    (state) => selectIntegratorsData(state) ?? initialState
);
