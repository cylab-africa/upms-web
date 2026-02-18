// Update baseQuery.js
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { defaultConfig } from "../../config/default";
import AuthenticationManager from "../AuthenticationManager";
import { logOut, setRefreshing, updateTokens } from "../features/auth/authSlice";
import NotificationManager from "../NotificationManager";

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
            handleLogout(api, "Session expired. Please login again.");
            return result;
        }

        // Prevent multiple refresh attempts - if already refreshing, wait and check if logged out
        if (currentState?.auth?.isRefreshing) {
            // If refresh is in progress, wait a bit and check if user still has tokens
            await new Promise((resolve) => setTimeout(resolve, 100));
            const newState = api.getState();
            // If no tokens after refresh attempt, user was logged out
            if (!newState?.auth?.accessToken) {
                return result;
            }
            // Otherwise, tokens might have been refreshed, return the error to let the request retry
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
                extraOptions,
            );

            if (refreshResult?.data?.success && refreshResult?.data?.data) {
                const tokenData = refreshResult.data.data;

                // Update Redux state
                api.dispatch(
                    updateTokens({
                        accessToken: tokenData.accessToken || tokenData.token,
                        refreshToken: tokenData.refreshToken,
                    }),
                );

                // Update localStorage and cookies
                AuthenticationManager.updateTokens({
                    accessToken: tokenData.accessToken || tokenData.token,
                    refreshToken: tokenData.refreshToken,
                });

                // Retry the original request with new token
                result = await baseQuery(args, api, extraOptions);
            } else {
                // Refresh failed - token is completely invalid (another user logged in with same credentials)
                const errorMessage =
                    refreshResult?.error?.data?.message ||
                    refreshResult?.data?.message ||
                    "Your session has expired. Please login again.";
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

    // Also handle other auth-related errors that might indicate invalid session
    if (result?.error && result?.error?.data) {
        const errorCode = result.error.data.code;
        // Prefer structured error code if available
        if (errorCode === "INVALID_TOKEN" || errorCode === "EXPIRED_TOKEN" || errorCode === "MALFORMED_TOKEN") {
            handleLogout(api, "Your session is invalid. Please login again.");
            return result;
        }
        // Fallback to substring matching only if code is not present
        if (!errorCode && result.error.data.message) {
            const errorMessage = result.error.data.message.toLowerCase();
            if (
                (errorMessage.includes("token") || errorMessage.includes("jwt")) &&
                (errorMessage.includes("invalid") ||
                    errorMessage.includes("expired") ||
                    errorMessage.includes("malformed"))
            ) {
                handleLogout(api, "Your session has expired. Please login again.");
                return result;
            }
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
    // setTimeout(() => {
    //     api.dispatch(api.util.resetApiState());
    // }, 100);

    // Redirect to login page
    if (typeof window !== "undefined") {
        window.location.href = "/";
    }
};

export const apiSlice = createApi({
    reducerPath: "api",
    baseQuery: baseQueryWithReauth,
    endpoints: (builder) => ({}),
    tagTypes: [
        "Auth",
        "Program",
        "User",
        "Mosip",
        "Citizen",
        "Dashboard",
        "Beneficiaries",
        "AuditLog",
        "Integrator",
        "FaceAuth",
    ],
});
