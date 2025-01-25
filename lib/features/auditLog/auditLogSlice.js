import { createSelector, createEntityAdapter } from "@reduxjs/toolkit";
import { apiSlice } from "../../api/apiSlice";

const auditLogAdapter = createEntityAdapter({
    selectId: (log) => log._id,
    // sortComparer: (a, b) => b.createdAt.localeCompare(a.createdAt)
});

const initialState = auditLogAdapter.getInitialState();

export const auditLogApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        // Regular fetch endpoint
        getAuditLogs: builder.query({
            query: ({ actor, object, limit = 50 } = {}) => ({
                url: "/audit-logs",
                method: "GET",
                params: {
                    actor,
                    object,
                    limit,
                },
            }),
            transformResponse: (responseData) => {
                // @TODO: Handle error response, not formatted as expected
                if (!responseData.success) {
                    return auditLogAdapter.setAll(initialState, []);
                }

                return auditLogAdapter.setAll(initialState, responseData.data);
            },
            providesTags: (result) => {
                if (!result?.ids) {
                    return [{ type: "AuditLog", id: "LIST" }];
                }
                return [
                    { type: "AuditLog", id: "LIST" },
                    ...result.ids.map((id) => ({ type: "AuditLog", id })),
                ];
            },
        }),

        // Filter endpoint
        filterAuditLogs: builder.mutation({
            query: (filters) => ({
                url: "/audit-logs/filter/",
                method: "POST",
                body: {
                    actor: filters.actor || "",
                    start_date: filters.start_date || "",
                    end_date: filters.end_date || "",
                    limit: 20,
                },
            }),
            transformResponse: (responseData) => {
                // console.log("responseData", responseData);
                return auditLogAdapter.setAll(initialState, responseData);
            },
            invalidatesTags: ["AuditLog"],
        }),
    }),
});

export const { useGetAuditLogsQuery, useFilterAuditLogsMutation } =
    auditLogApiSlice;

// Selectors
export const selectAuditLogResult =
    auditLogApiSlice.endpoints.getAuditLogs.select();

const selectAuditLogsData = createSelector(
    selectAuditLogResult,
    (auditLogsResult) => auditLogsResult?.data
);

export const {
    selectAll: selectAllAuditLogs,
    selectById: selectAuditLogById,
    selectIds: selectAuditLogIds,
} = auditLogAdapter.getSelectors(
    (state) => selectAuditLogsData(state) ?? initialState
);
