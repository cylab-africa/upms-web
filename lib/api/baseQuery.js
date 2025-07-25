// Update baseQuery.js
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { logOut, updateTokens, setRefreshing } from "../features/auth/authSlice"; // Add setRefreshing
import { defaultConfig } from "../../config/default";
import NotificationManager from "../NotificationManager";
import AuthenticationManager from "../AuthenticationManager";

const baseQuery = fetchBaseQuery({
    baseUrl: defaultConfig.mainApi,
    prepareHeaders: (headers, { getState }) => {
        const accessToken = getState()?.auth?.accessToken || AuthenticationManager.getToken();
        if (accessToken) {
            headers.set("auth-token", accessToken);
        }
        return headers;
    },
});

const baseQueryWithReauth = async (args, api, extraOptions) => {
    let result = await baseQuery(args, api, extraOptions);

    // Handle token expiration and unauthorized access
    if (result?.error?.status === 403 || result?.error?.status === 401) {
        const currentState = api.getState();
        const refreshToken = currentState?.auth?.refreshToken || AuthenticationManager.getRefreshToken();

        if (!refreshToken) {
            console.log("No refresh token available, logging out...");
            handleLogout(api, "Session expired. Please login again.");
            return result;
        }

        // Prevent multiple refresh attempts
        if (currentState?.auth?.isRefreshing) {
            console.log("Token refresh already in progress...");
            return result;
        }

        try {
            // Mark as refreshing to prevent concurrent refresh attempts
            api.dispatch(setRefreshing(true));

            const refreshResult = await baseQuery(
                {
                    url: "/users/refresh-token",
                    method: "POST",
                    body: { refreshToken },
                },
                api,
                extraOptions
            );

            if (refreshResult?.data?.success && refreshResult?.data?.data) {
                console.log("Token refreshed successfully");
                const tokenData = refreshResult.data.data;

                // Update Redux state
                api.dispatch(
                    updateTokens({
                        accessToken: tokenData.accessToken || tokenData.token,
                        refreshToken: tokenData.refreshToken,
                    })
                );

                // Update localStorage and cookies
                AuthenticationManager.updateTokens({
                    accessToken: tokenData.accessToken || tokenData.token,
                    refreshToken: tokenData.refreshToken,
                });

                // Retry the original request with new token
                result = await baseQuery(args, api, extraOptions);
            } else {
                // Refresh failed - token is completely invalid
                const errorMessage = refreshResult?.error?.data?.message || "Session expired. Please login again.";
                handleLogout(api, errorMessage);
            }
        } catch (error) {
            console.error("Error during token refresh:", error);
            handleLogout(api, "Session expired. Please login again.");
        } finally {
            // Clear refreshing state
            api.dispatch(setRefreshing(false));
        }
    }

    return result;
};

const handleLogout = (api, message = "Session expired. Please login again.") => {
    // Clear Redux state
    api.dispatch(logOut());

    // Clear local storage and cookies
    AuthenticationManager.deleteSavedUser();

    // Show notification
    NotificationManager.notify({
        message,
        type: "warning",
    });

    // Reset API state to clear any cached data
    setTimeout(() => {
        api.dispatch(api.util.resetApiState());
    }, 100);

    // Redirect to login page
    if (typeof window !== "undefined") {
        window.location.href = "/";
    }
};

export const apiSlice = createApi({
    reducerPath: "api",
    baseQuery: baseQueryWithReauth,
    endpoints: (builder) => ({}),
    tagTypes: ["Auth", "Program", "User", "Mosip", "Citizen", "Dashboard", "Beneficiaries", "AuditLog", "Integrator"],
});
