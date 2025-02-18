import { createSelector, createEntityAdapter } from "@reduxjs/toolkit";
import { apiSlice } from "../../api/apiSlice";

const participantAdapter = createEntityAdapter({
    selectId: (participant) => participant._id,
});

const initialState = participantAdapter.getInitialState();

export const participantApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getParticipants: builder.query({
            query: () => "/links",
            keepUnusedDataFor: 3,
            transformResponse: (responseData) => {
                if (!responseData) {
                    return participantAdapter.setAll(initialState, []);
                }
                return participantAdapter.setAll(
                    initialState,
                    responseData.data
                );
            },
            providesTags: (result, error, arg) => {
                if (!result?.ids) {
                    return [{ type: "Participant", id: "LIST" }];
                }
                return [
                    { type: "Participant", id: "LIST" },
                    ...result.ids.map((id) => ({ type: "Participant", id })),
                ];
            },
        }),
        addParticipant: builder.mutation({
            query: (participantData) => ({
                url: "/links",
                method: "POST",
                body: participantData,
            }),
            invalidatesTags: (result, error) => [
                { type: "Participant", id: "LIST" },
            ],
        }),

        updateParticipant: builder.mutation({
            query: ({ participantId, data }) => ({
                url: `/persons/${participantId}`,
                method: "PATCH",
                body: data,
            }),
            invalidatesTags: (result, error) => [
                { type: "Participant", id: "LIST" },
            ],
        }),
        uploadParticipants: builder.mutation({
            query: (formData) => ({
                url: `/persons/file`,
                method: "POST",
                body: formData,
            }),
            invalidatesTags: (result, error) => [
                { type: "Participant", id: "LIST" },
            ],
        }),

        updateParticipantVID: builder.mutation({
            query: ({ participantId, data }) => ({
                url: `/persons/edit-vid/${participantId}`,
                method: "PATCH",
                body: data,
            }),
            invalidatesTags: (result, error) => [
                { type: "Participant", id: "LIST" },
            ],
        }),
        updateParticipantStatus: builder.mutation({
            query: ({ participantId, status }) => ({
                url: `/links/${participantId}/activate`,
                method: "PATCH",
                body: { active: status },
            }),
            invalidatesTags: (result, error, { participantId }) => [
                { type: "Participant", id: participantId },
            ],
        }),
    }),
});

export const {
    useGetParticipantsQuery,
    useUpdateParticipantStatusMutation,
    useAddParticipantMutation,
    useUpdateParticipantMutation,
    useUpdateParticipantVIDMutation,
    useUploadParticipantsMutation,
} = participantApiSlice;
export const selectParticipantResult =
    participantApiSlice.endpoints.getParticipants.select();
const selectParticipantsData = createSelector(
    selectParticipantResult,
    (participantResult) => participantResult.data
);

export const {
    selectAll: selectAllParticipants,
    selectById: selectParticipantById,
} = participantAdapter.getSelectors(
    (state) => selectParticipantsData(state) ?? initialState
);
