import { createSelector, createEntityAdapter } from "@reduxjs/toolkit";
import { apiSlice } from '../../api/apiSlice';


const programAdapter = createEntityAdapter({
    selectId: (program) => program._id,
});
const initialState = programAdapter.getInitialState();

export const programApiSlice = apiSlice.injectEndpoints({
    endpoints: builder => ({
        getPrograms: builder.query({
            query: () => '/programs',
            keepUnusedDataFor: 3,
            transformResponse: (responseData) => {
                if (responseData.statusCode !== 200) {
                    return programAdapter.setAll(initialState, []);
                };
                return programAdapter.setAll(initialState, responseData.data);
            },
            providesTags: (result, error, arg) => {
                if (!result || !result.ids) {
                    return [{ type: "Program", id: "LIST" }];
                };
                return [
                    { type: "Program", id: "LIST" },
                    ...result.ids.map((id) => ({ type: "Program", id })),
                ];
            },
        }),
        getProgramAttendees: builder.query({
            query: (programId) => `/programs/${programId}/attends`,
            transformResponse: (responseData) => {
                if (responseData.statusCode !== 200) {
                    return programAdapter.setAll(initialState, null);
                };
                return programAdapter.setAll(initialState, responseData.data);
            },
            providesTags: (result, error, arg) => {
                if (!result || !result.ids) {
                    return [{ type: "Program", id: "LIST" }];
                };
                return [
                    { type: "Program", id: "LIST" },
                    ...result.ids.map((id) => ({ type: "Program", id })),
                ];
            },
        }),
        manuallyAuthenticateAttendee: builder.mutation({
            query: ({ programId, userId }) => ({
                url: `/programs/${programId}/persons/${userId}`,
                method: 'PATCH',
                body: {
                    is_authenticated: true,
					auth_type: "MANUAL",
                }
            }),
            invalidatesTags: (result, error, {programId}) => [
                { type: "Program", id: programId }
            ],
        }),
        addAttendeeToProgram: builder.mutation({
            query: ({ formData, programId }) => ({
                url: `/programs/${programId}`,
                method: 'POST',
                body: {
                    ...formData,
                    role: 'admin'
                }
            }),
            invalidatesTags: (result, error, {programId}) => [
                { type: "Program", id: programId }
            ],
        }),
    })
})

export const { 
    useGetProgramsQuery,
    useGetProgramAttendeesQuery,
    useManuallyAuthenticateAttendeeMutation,
    useAddAttendeeToProgramMutation
} = programApiSlice;

export const selectProgramResult = programApiSlice.endpoints.getPrograms.select();
const selectProgramsData = createSelector(
    selectProgramResult,
    (programsResult) => programsResult?.data
);

export const {
    selectAll: selectAllPrograms,
    selectById: selectProgramById,
} = programAdapter.getSelectors(state => selectProgramsData(state) ?? initialState);