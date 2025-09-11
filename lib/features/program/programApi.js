import { createSelector, createEntityAdapter } from "@reduxjs/toolkit";
import { apiSlice } from "../../api/baseQuery";

const programAdapter = createEntityAdapter({
    selectId: (program) => program._id,
});
const beneficiaryAdapter = createEntityAdapter({
    selectId: (beneficiary) => beneficiary._id,
});

const initialState = programAdapter.getInitialState();
const initialBeneficiaryState = beneficiaryAdapter.getInitialState();

export const programApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getPrograms: builder.query({
            query: () => "/programs",
            keepUnusedDataFor: 3,
            transformResponse: (responseData) => {
                if (responseData.statusCode !== 200) {
                    return programAdapter.setAll(initialState, []);
                }
                return programAdapter.setAll(initialState, responseData.data);
            },
            providesTags: (result, error, arg) => {
                if (!result || !result.ids) {
                    return [{ type: "Program", id: "LIST" }];
                }
                return [{ type: "Program", id: "LIST" }, ...result.ids.map((id) => ({ type: "Program", id }))];
            },
        }),
        updateProgramStatus: builder.mutation({
            query: ({ programId, status }) => ({
                url: `/programs/${programId}/updates`,
                method: "PATCH",
                body: { status },
            }),
            invalidatesTags: (result, error, { programId }) => [
                { type: "Program", id: programId },
                { type: "Program", id: "LIST" },
                { type: "Beneficiaries", id: "LIST" },
            ],
        }),
        uploadMissingFiles: builder.mutation({
            query: ({ programId, files }) => ({
                url: `/programs/${programId}/files`,
                method: "PATCH",
                body: files,
            }),
            invalidatesTags: (result, error, { programId }) => [{ type: "Program", id: programId }],
        }),

        uploadParticipants: builder.mutation({
            query: ({ programId, formData }) => {
                return {
                    url: `/programs/${programId}/import-beneficiaries?action=add`,
                    method: "PATCH",
                    body: formData,
                    // Don't set Content-Type header - let the browser set it for FormData
                };
            },
            transformResponse: (response) => {
                console.log("Upload participants response:", response);
                return response;
            },
            transformErrorResponse: (response) => {
                console.error("Upload participants error:", response);
                return response.data || response;
            },
            invalidatesTags: (result, error, { programId }) => [
                { type: "Program", id: programId },
                { type: "Program", id: "LIST" },
                { type: "Beneficiaries", id: "LIST" },
            ],
        }),

        updateProgram: builder.mutation({
            query: ({ programId, programData }) => ({
                url: `/programs/${programId}`,
                method: "PATCH",
                body: programData,
            }),
            invalidatesTags: (result, error, { programId }) => [
                { type: "Program", id: programId },
                { type: "Program", id: "LIST" },
                { type: "Beneficiaries", id: "LIST" },
            ],
        }),
        createProgram: builder.mutation({
            query: (formData) => ({
                url: "/programs",
                method: "POST",
                body: formData,
            }),
            invalidatesTags: (result, error) => [
                { type: "Program", id: "LIST" },
                { type: "Beneficiaries", id: "LIST" },
            ],
        }),
        getProgramBeneficiaries: builder.query({
            query: ({ id }) => `/programs/${id}/beneficiaries`,
            transformResponse: (responseData) => {
                if (responseData.statusCode !== 200) {
                    return beneficiaryAdapter.setAll(initialBeneficiaryState, []);
                }

                return beneficiaryAdapter.setAll(initialBeneficiaryState, responseData.data);
            },
            providesTags: (result, error, arg) => {
                if (!result?.ids) {
                    return [{ type: "Beneficiaries", id: "LIST" }];
                }
                return [
                    { type: "Beneficiaries", id: "LIST" },
                    ...result.ids.map((id) => ({
                        type: "Beneficiaries",
                        id,
                    })),
                ];
            },
        }),
        manuallyAuthenticateBeneficiary: builder.mutation({
            query: ({ programId, uin }) => ({
                url: `/programs/${programId}/citizen/${uin}`,
                method: "PATCH",
                body: {
                    is_authenticated: true,
                    auth_type: "MANUAL",
                },
            }),
            invalidatesTags: (result, error, { programId }) => [
                { type: "Program", id: programId },
                { type: "Beneficiaries", id: "LIST" },
            ],
        }),
        addBeneficiaryToProgram: builder.mutation({
            query: (payload) => ({
                url: `/programs/${payload.programId}/beneficiary-subsidy`,
                method: "POST",
                body: payload,
            }),
            invalidatesTags: (result, error, arg) => [
                { type: "Beneficiaries", id: "LIST" },
                { type: "Program", id: "LIST" },
            ],
        }),

        deleteBeneficiary: builder.mutation({
            query: ({ beneficiaryId }) => ({
                url: `/programs/beneficiary/${beneficiaryId}`,
                method: "DELETE",
            }),
            invalidatesTags: (result, error, { beneficiaryId }) => [
                { type: "Beneficiaries", id: "LIST" },
                { type: "Beneficiaries", id: beneficiaryId },
                { type: "Program", id: "LIST" },
            ],
        }),

        updateBeneficiarySubsidy: builder.mutation({
            query: ({ id, body }) => ({
                url: `/programs/${id}/beneficiary-subsidy`,
                method: "PATCH",
                body: body,
            }),
            invalidatesTags: (result, error, { body }) => [
                { type: "Beneficiaries", id: "LIST" },
                { type: "Beneficiaries", id: body.uin },
                { type: "Program", id: "LIST" },
            ],
        }),

        updateProgramCoordinators: builder.mutation({
            query: ({ id, coordinators }) => ({
                url: `/programs/${id}/coordinators`,
                method: "PATCH",
                body: { coordinators },
            }),
            invalidatesTags: (result, error, { id }) => [
                { type: "Program", id },
                { type: "Program", id: "LIST" },
                { type: "Beneficiaries", id: "LIST" },
            ],
        }),
        updateProgramIntegrators: builder.mutation({
            query: ({ id, integrators }) => ({
                url: `/programs/${id}/integrators`,
                method: "PATCH",
                body: { integrators },
            }),
            invalidatesTags: (result, error, { id }) => [
                { type: "Program", id },
                { type: "Program", id: "LIST" },
                { type: "Beneficiaries", id: "LIST" },
            ],
        }),
        updateProgramProducts: builder.mutation({
            query: (data) => {
                const id = data?.id;
                const products = data?.products || [];
                return {
                    url: `/programs/${id}/products`,
                    method: "PATCH",
                    body: {
                        products,
                    },
                };
            },

            invalidatesTags: (result, error, { id }) => [
                { type: "Program", id },
                { type: "Program", id: "LIST" },
                { type: "Beneficiaries", id: "LIST" },
            ],
        }),
    }),
});

export const {
    useGetProgramsQuery,
    useGetProgramBeneficiariesQuery,
    useManuallyAuthenticateBeneficiaryMutation,
    useAddBeneficiaryToProgramMutation,
    useCreateProgramMutation,
    useUpdateProgramMutation,
    useUploadMissingFilesMutation,
    useUpdateBeneficiarySubsidyMutation,
    useUpdateProgramStatusMutation,
    useUpdateProgramIntegratorsMutation,
    useUpdateProgramCoordinatorsMutation,
    useUpdateProgramProductsMutation,
    useDeleteBeneficiaryMutation,
    useUploadParticipantsMutation,
} = programApiSlice;

export const selectProgramResult = programApiSlice.endpoints.getPrograms.select();
const selectProgramsData = createSelector(selectProgramResult, (programsResult) => programsResult?.data);

export const { selectAll: selectAllPrograms, selectById: selectProgramById } = programAdapter.getSelectors(
    (state) => selectProgramsData(state) ?? initialState
);

const selectBeneficiariesResult = programApiSlice.endpoints.getProgramBeneficiaries.select();
const selectBeneficiariesData = createSelector(selectBeneficiariesResult, (beneficiary) => beneficiary?.data);

export const { selectAll: selectAllBeneficiaries, selectById: selectBeneficiaryById } = beneficiaryAdapter.getSelectors(
    (state) => selectBeneficiariesData(state) ?? initialBeneficiaryState
);
