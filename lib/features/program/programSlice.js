import { createSelector, createEntityAdapter } from "@reduxjs/toolkit";
import { apiSlice } from "../../api/apiSlice";
import dayjs from "dayjs";

const programAdapter = createEntityAdapter({
    selectId: (program) => program._id,
});
const attendeeAdapter = createEntityAdapter({
    selectId: (attendee) => attendee._id,
});

const initialState = programAdapter.getInitialState();
const initialAttendeeState = attendeeAdapter.getInitialState();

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
                url: `/programs/${programId}`,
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
        getProgramAttendees: builder.query({
            query: ({ id }) => `/programs/${id}/attends`,
            transformResponse: (responseData) => {
                if (responseData.statusCode !== 200) {
                    return attendeeAdapter.setAll(initialAttendeeState, []);
                }

                return attendeeAdapter.setAll(
                    initialAttendeeState,
                    responseData.data
                );
            },
            providesTags: (result, error, arg) => {
                if (!result?.ids) {
                    return [{ type: "ProgramAttendee", id: "LIST" }];
                }
                return [
                    { type: "ProgramAttendee", id: "LIST" },
                    ...result.ids.map((id) => ({
                        type: "ProgramAttendee",
                        id,
                    })),
                ];
            },
        }),
        manuallyAuthenticateAttendee: builder.mutation({
            query: ({ programId, userId }) => ({
                url: `/programs/${programId}/persons/${userId}`,
                method: "PATCH",
                body: {
                    is_authenticated: true,
                    auth_type: "MANUAL",
                },
            }),
            invalidatesTags: (result, error, { programId }) => [
                { type: "Program", id: programId },
            ],
        }),
        addAttendeeToProgram: builder.mutation({
            query: ({ formData, programId }) => ({
                url: `/programs/${programId}`,
                method: "POST",
                body: {
                    ...formData,
                    role: "admin",
                },
            }),
            invalidatesTags: (result, error, { programId }) => [
                { type: "Program", id: programId },
            ],
        }),
    }),
});

export const {
    useGetProgramsQuery,
    useGetProgramAttendeesQuery,
    useManuallyAuthenticateAttendeeMutation,
    useAddAttendeeToProgramMutation,
    useCreateProgramMutation,
    useUpdateProgramMutation,
    useUploadMissingFilesMutation,
    useUpdateProgramStatusMutation,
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

const selectProgramAttendeesResult =
    programApiSlice.endpoints.getProgramAttendees.select();
const selectProgramAttendeesData = createSelector(
    selectProgramAttendeesResult,
    (attendeesResult) => attendeesResult?.data
);

export const {
    selectAll: selectAllProgramAttendees,
    selectById: selectProgramAttendeeById,
} = attendeeAdapter.getSelectors(
    (state) => selectProgramAttendeesData(state) ?? initialAttendeeState
);

export const selectProgramsByDate = createSelector(
    [selectAllPrograms, (_, date) => date],
    (programs, date) => {
        if (!date || !programs) return [];

        const selectedDate = dayjs(date).format("YYYY-MM-DD");
        return programs.filter((program) => {
            const programDate = dayjs(program.startDate).format("YYYY-MM-DD");
            return programDate === selectedDate;
        });
    }
);

// export const selectProgramsByDate = createSelector(
//     [selectAllPrograms, (state, selectedDate) => selectedDate],
//     // (programs, selectedDate) => programs.filter(selectedDate => programs.startDate === selectedDate)
//     (programs, selectedDate) => {
//         console.log("***************", selectAllPrograms);
//     }
// );
