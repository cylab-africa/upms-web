import { createEntityAdapter, createSelector } from "@reduxjs/toolkit";
import { apiSlice } from "../../api/baseQuery";

const reportsAdapter = createEntityAdapter({
    selectId: (report) => report._id,
});

const initialState = reportsAdapter.getInitialState();

export const reportsApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getReports: builder.query({
            query: ({ startDate, endDate } = {}) => ({
                url: "/reports",
                params:
                    startDate && endDate
                        ? { start: startDate, end: endDate }
                        : {},
            }),
            transformResponse: (response) => {
                const transformedData = {
                    events: reportsAdapter.setAll(
                        initialState,
                        response.events.map((event) => ({
                            ...event,
                            attendees: event.attendees_number,
                            id: event._id,
                        }))
                    ),
                    stats: {
                        eventsNumber: response.eventsNumber,
                        verified: response.verified,
                        unverified: response.unverified,
                        manual: response.manual,
                        biometric: response.biometric,
                        statuses: [
                            { value: response.open, label: "Open" },
                            { value: response.close, label: "Close" },
                            { value: response.pending, label: "Pending" },
                        ],
                    },
                };
				console.log('transformedData', response);
                return transformedData;
            },
        }),
    }),
});

export const { useGetReportsQuery } = reportsApiSlice;

// Selectors
export const selectReportsResult =
    reportsApiSlice.endpoints.getReports.select();

const selectReportsData = createSelector(
    selectReportsResult,
    (reportsResult) => reportsResult?.data
);

export const { selectAll: selectAllReports, selectById: selectReportById } =
    reportsAdapter.getSelectors(
        (state) => selectReportsData(state)?.events ?? initialState
    );

export const selectReportStats = createSelector(
    selectReportsData,
    (data) => data?.stats
);
