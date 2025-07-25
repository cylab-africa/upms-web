import { createEntityAdapter, createSelector } from "@reduxjs/toolkit";
import { apiSlice } from "../../api/baseQuery";

const auditLogAdapter = createEntityAdapter({
    selectId: (log) => log._id,
    sortComparer: (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
});

const initialState = auditLogAdapter.getInitialState({
    // Add loading and error states
    loading: false,
    error: null,
    lastFetch: null,
    filters: null,
});

export const auditLogApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        // Regular fetch endpoint
        getAuditLogs: builder.query({
            query: ({ actor, object, limit = 50 } = {}) => ({
                url: "/audit-logs",
                method: "GET",
                params: {
                    ...(actor && { actor }),
                    ...(object && { object }),
                    limit,
                },
            }),
            transformResponse: (responseData) => {
                // Handle both success and error responses consistently
                if (!responseData || !responseData.success) {
                    console.warn("Audit logs fetch returned unsuccessful response:", responseData);
                    return auditLogAdapter.setAll(initialState, []);
                }

                // Ensure data is an array
                const logs = Array.isArray(responseData.data) ? responseData.data : [];
                return auditLogAdapter.setAll(initialState, logs);
            },
            transformErrorResponse: (response, meta, arg) => {
                console.error("Audit logs fetch error:", response);
                return response.data || { message: "Failed to fetch audit logs" };
            },
            providesTags: (result, error) => {
                if (error || !result?.ids) {
                    return [{ type: "AuditLog", id: "LIST" }];
                }
                return [{ type: "AuditLog", id: "LIST" }, ...result.ids.map((id) => ({ type: "AuditLog", id }))];
            },
        }),

        // Filter endpoint - converted to mutation for better control
        filterAuditLogs: builder.mutation({
            query: (filters) => ({
                url: "/audit-logs/filter",
                method: "POST",
                body: {
                    ...(filters.actor && { actor: filters.actor.trim() }),
                    ...(filters.object && { object: filters.object }),
                    ...(filters.start_date && { start_date: filters.start_date }),
                    ...(filters.end_date && { end_date: filters.end_date }),
                    limit: filters.limit || 20,
                },
            }),
            // Updated transformResponse in your auditLogSlice.js
            transformResponse: (responseData) => {
                let logs = [];

                // Handle your actual API response format
                if (responseData && responseData.statusCode === 200 && Array.isArray(responseData.data)) {
                    logs = responseData.data;
                }
                // Keep the existing fallbacks for other possible formats
                else if (responseData && responseData.success && Array.isArray(responseData.data)) {
                    logs = responseData.data;
                } else if (Array.isArray(responseData)) {
                    logs = responseData;
                } else if (responseData && Array.isArray(responseData.logs)) {
                    logs = responseData.logs;
                } else {
                    console.warn("Unexpected filter response format:", responseData);
                }

                console.log("Filtered audit logs:", logs);

                return auditLogAdapter.setAll(initialState, logs);
            },
            transformErrorResponse: (response, meta, arg) => {
                console.error("Audit logs filter error:", response);
                return response.data || { message: "Failed to filter audit logs" };
            },
            // Update the cache with filtered results
            async onQueryStarted(filters, { dispatch, queryFulfilled }) {
                try {
                    await queryFulfilled;
                } catch (error) {
                    console.error("Filter mutation failed:", error);
                }
            },
            invalidatesTags: [{ type: "AuditLog", id: "LIST" }],
        }),

        // Get single audit log
        getAuditLogById: builder.query({
            query: (id) => ({
                url: `/audit-logs/${id}`,
                method: "GET",
            }),
            transformResponse: (responseData) => {
                if (!responseData || !responseData.success) {
                    throw new Error("Failed to fetch audit log");
                }
                return responseData.data;
            },
            providesTags: (result, error, id) => [{ type: "AuditLog", id }],
        }),
    }),
});

export const { useGetAuditLogsQuery, useFilterAuditLogsMutation, useGetAuditLogByIdQuery } = auditLogApiSlice;

// Enhanced selectors
export const selectAuditLogResult = auditLogApiSlice.endpoints.getAuditLogs.select();

const selectAuditLogsData = createSelector(
    selectAuditLogResult,
    (auditLogsResult) => auditLogsResult?.data ?? initialState
);

export const {
    selectAll: selectAllAuditLogs,
    selectById: selectAuditLogById,
    selectIds: selectAuditLogIds,
    selectEntities: selectAuditLogEntities,
    selectTotal: selectAuditLogTotal,
} = auditLogAdapter.getSelectors(selectAuditLogsData);

// Custom selectors
export const selectAuditLogsByActor = createSelector([selectAllAuditLogs, (state, actor) => actor], (logs, actor) =>
    logs.filter((log) => log.actor === actor)
);

export const selectAuditLogsByType = createSelector([selectAllAuditLogs, (state, type) => type], (logs, type) =>
    logs.filter((log) => log.type === type)
);

export const selectAuditLogsByDateRange = createSelector(
    [selectAllAuditLogs, (state, startDate) => startDate, (state, startDate, endDate) => endDate],
    (logs, startDate, endDate) => {
        if (!startDate && !endDate) return logs;

        return logs.filter((log) => {
            const logDate = new Date(log.createdAt);
            const start = startDate ? new Date(startDate) : null;
            const end = endDate ? new Date(endDate) : null;

            if (start && logDate < start) return false;
            if (end && logDate > end) return false;
            return true;
        });
    }
);

// Statistics selectors
export const selectAuditLogStats = createSelector([selectAllAuditLogs], (logs) => ({
    total: logs.length,
    byType: logs.reduce((acc, log) => {
        acc[log.type] = (acc[log.type] || 0) + 1;
        return acc;
    }, {}),
    byActor: logs.reduce((acc, log) => {
        acc[log.actor] = (acc[log.actor] || 0) + 1;
        return acc;
    }, {}),
    recentActivity: logs.slice(0, 10), // Last 10 activities
}));

// In your auditLogSlice.js, you can add this helper function
export const selectAuditLogsByProgram = createSelector(
    [selectAllAuditLogs, (state, programId) => programId],
    (logs, programId) => logs.filter((log) => log.object === programId)
);
