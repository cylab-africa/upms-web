import { createSelector, createEntityAdapter } from "@reduxjs/toolkit";
import { apiSlice } from "../../api/apiSlice";

const programAdapter = createEntityAdapter({
    selectId: (program) => program._id,
});
const beneficiaryAdapter = createEntityAdapter({
    selectId: (beneficiary) => beneficiary._id,
});

const initialState = programAdapter.getInitialState();
const initialAttendeeState = beneficiaryAdapter.getInitialState();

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
                return [
                    { type: "Program", id: "LIST" },
                    ...result.ids.map((id) => ({ type: "Program", id })),
                ];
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
            ],
        }),
        uploadMissingFiles: builder.mutation({
            query: ({ programId, files }) => ({
                url: `/programs/${programId}/files`,
                method: "PATCH",
                body: files,
            }),
            invalidatesTags: (result, error, { programId }) => [
                { type: "Program", id: programId },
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
            ],
        }),
        getProgramBeneficiaries: builder.query({
            query: ({ id }) => `/programs/${id}/beneficiaries`,
            transformResponse: (responseData) => {
                if (responseData.statusCode !== 200) {
                    return beneficiaryAdapter.setAll(initialAttendeeState, []);
                }

                return beneficiaryAdapter.setAll(
                    initialAttendeeState,
                    responseData.data
                );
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
                { type: "Beneficiaries" },
            ],
        }),
        addBeneficiaryToProgram: builder.mutation({
            query: (payload) => ({
                url: `/programs/${payload.programId}/beneficiary-subsidy`,
                method: "POST",
                body: payload,
            }),
            invalidatesTags: ["Beneficiaries"],
        }),

        // addBeneficiaryToProgram: builder.mutation({
        //     query: ({ programId, formData, program }) => ({
        //         url: `/programs/${programId}/beneficiary-subsidy`,
        //         method: "POST",
        //         body: {
        //             programId: programId,
        //             uin: formData.uin,
        //             vid: formData.vid || "",
        //             subsidies:
        //                 formData.productSubsidies.length > 0
        //                     ? formData.productSubsidies
        //                           .filter(
        //                               (subsidy) => subsidy.productCode !== ""
        //                           )
        //                           .map((subsidy) => ({
        //                               item: {
        //                                   code: subsidy.productCode,
        //                                   name:
        //                                       program?.products?.find(
        //                                           (p) =>
        //                                               p.code ===
        //                                               subsidy.productCode
        //                                       )?.name || subsidy.productCode,
        //                               },
        //                               percentage: Number(subsidy.discount),
        //                           }))
        //                     : [],
        //         },
        //     }),
        //     invalidatesTags: ["Beneficiaries"],
        // }),
        updateBeneficiarySubsidy: builder.mutation({
            query: ({ id, body }) => ({
                url: `/programs/${id}/beneficiary-subsidy`,
                method: "PATCH",
                body: body,
            }),
            invalidatesTags: ["Beneficiaries"],
        }),

        updateProgramCoordinators: builder.mutation({
            query: ({ id, coordinatorId }) => ({
                url: `/programs/${id}/coordinators`,
                method: "PATCH",
                body: { coordinatorId },
            }),
            invalidatesTags: ["Program"],
        }),
        updateProgramIntegrators: builder.mutation({
            query: ({ id, integrators }) => ({
                url: `/programs/${id}/integrators`,
                method: "PATCH",
                body: { integrators },
            }),
            invalidatesTags: ["Program"],
        }),
        updateProgramProducts: builder.mutation({
            query: ({ id, items }) => ({
                url: `/programs/${id}/products`,
                method: "PATCH",
                body: { items },
            }),
            invalidatesTags: ["Program"],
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
} = programApiSlice;

export const selectProgramResult =
    programApiSlice.endpoints.getPrograms.select();
const selectProgramsData = createSelector(
    selectProgramResult,
    (programsResult) => programsResult?.data
);

export const { selectAll: selectAllPrograms, selectById: selectProgramById } =
    programAdapter.getSelectors(
        (state) => selectProgramsData(state) ?? initialState
    );

const selectBeneficiariesResult =
    programApiSlice.endpoints.getProgramBeneficiaries.select();
const selectBeneficiariesData = createSelector(
    selectBeneficiariesResult,
    (beneficiary) => beneficiary?.data
);

export const {
    selectAll: selectAllBeneficiaries,
    selectById: selectBeneficiaryById,
} = beneficiaryAdapter.getSelectors(
    (state) => selectBeneficiariesData(state) ?? initialAttendeeState
);
