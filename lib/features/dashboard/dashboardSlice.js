// import { createSelector, createEntityAdapter } from "@reduxjs/toolkit";
// import { apiSlice } from '../../api/apiSlice';


// const dashboardAdapter = createEntityAdapter({
//     selectId: (data) => data._id,
// });
// const initialState = dashboardAdapter.getInitialState();

// export const dashboardApiSlice = apiSlice.injectEndpoints({
//     endpoints: builder => ({
//         getDashboardData: builder.query({
//             query: () => '/dashboard',
//             keepUnusedDataFor: 3,
//             transformResponse: (responseData) => {
//                 if (responseData.statusCode !== 200) {
//                     return dashboardAdapter.setAll(initialState, []);
//                 };
//                 return dashboardAdapter.setAll(initialState, responseData.data);
//             },
//             providesTags: (result, error, arg) => {
//                 if (!result || !result.ids) {
//                     return [{ type: "Dashboard", id: "LIST" }];
//                 };
//                 return [
//                     { type: "Dashboard", id: "LIST" },
//                     ...result.ids.map((id) => ({ type: "Dashboard", id })),
//                 ];
//             },
//         }),
//     })
// })

// export const { 
//     useGetDashboardDataQuery,
// } = dashboardApiSlice;

// export const selectDashboardResult = dashboardApiSlice.endpoints.getDashboardData.select();
// const selectDashboardData = createSelector(
//     selectDashboardResult,
//     (dashboardResult) => dashboardResult?.data
// );

// export const {
//     selectAll: selectAllDashboardData,
//     selectById: selectDashboardDataById,
// } = dashboardAdapter.getSelectors(state => selectDashboardData(state) ?? initialState);



import { createSelector, createEntityAdapter } from "@reduxjs/toolkit";
import { apiSlice } from '../../api/apiSlice';

export const dashboardApiSlice = apiSlice.injectEndpoints({
    endpoints: builder => ({
        getDashboardData: builder.query({
            query: () => '/dashboard',
            keepUnusedDataFor: 3,
            transformResponse: (responseData) => {
                if (responseData.statusCode !== 200) {
                    return {};
                }
                return responseData.data;
            },
            providesTags: ["Dashboard"]
        }),
    })
});

export const { 
    useGetDashboardDataQuery,
} = dashboardApiSlice;

// Create selectors for different parts of the dashboard data
export const selectDashboardResult = dashboardApiSlice.endpoints.getDashboardData.select();

export const selectDashboardData = createSelector(
    selectDashboardResult,
    (dashboardResult) => dashboardResult?.data ?? {
        programs: {
            list: [],
            numberOfPrograms: 0,
            numberOfPendingPrograms: 0,
        },
        verifications: {
            numberOfAll: 0,
            numberOfBiometric: 0,
            numberOfManual: 0,
            numberOfUnverified: 0,
            numberOfVerified: 0,
        },
        users: {
            numberOfAll: 0,
            numberOfAdmins: 0,
            numberOfProgramAdmins: 0,
            numberOfCoordinators: 0,
            numberOfViewers: 0,
        },
        citizens: {
            numberOfAll: 0,
        },
        integrators: {
            numberOfAll: 0,
        },
    }
);