import { createSelector, createEntityAdapter } from "@reduxjs/toolkit";
import { apiSlice } from '../../api/apiSlice';

const participantAdapter = createEntityAdapter({
    selectId: (participant) => participant._id,
});

const initialState = participantAdapter.getInitialState();

export const participantApiSlice = apiSlice.injectEndpoints({
    endpoints: builder => ({
        getParticipants: builder.query({
            query: () => '/links',
            keepUnusedDataFor: 3,
            transformResponse: (responseData) => {
                console.log("****************", responseData.data)
                // if (responseData.statusCode !== 200) {
                if (!responseData) {
                    return participantAdapter.setAll(initialState, []);
                };
                return participantAdapter.setAll(initialState, responseData.data);
            },
            providesTags: (result, error, arg) => {
                if (!result || !result.ids) {
                    return [{ type: "Participant", id: "LIST" }];
                };
                return [
                    { type: "Participant", id: "LIST" },
                    ...result.ids.map((id) => ({ type: "Participant", id })),
                ];
            },
        }),
        updateParticipantStatus: builder.mutation({
            query: ({ participantId, status }) => ({
                url: `/links/${participantId}/activate`,
                method: 'PATCH',
                body: { active: status }
            }),
            invalidatesTags: (result, error, { participantId }) => [
                { type: "Participant", id: participantId }
            ]
        }),
    })
})

export const { useGetParticipantsQuery, useUpdateParticipantStatusMutation } = participantApiSlice;
export const selectParticipantResult = participantApiSlice.endpoints.getParticipants.select();
const selectParticipantsData = createSelector(
    selectParticipantResult,
    participantResult => participantResult.data
);

export const {
    selectAll: selectAllParticipants,
    selectById: selectParticipantById,
} = participantAdapter.getSelectors(state => selectParticipantsData(state) ?? initialState);