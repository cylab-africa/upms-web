import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { logOut, updateTokens } from "../features/auth/authSlice";
import { defaultConfig } from "../../config/default";

const baseQuery = fetchBaseQuery({
    baseUrl: defaultConfig.mainApi,
    prepareHeaders: (headers, { getState }) => {
        const accessToken = getState()?.auth?.accessToken;
        if (accessToken) {
            headers.set("auth-token", accessToken);
        }

        // headers.set("Accept", "application/json");
        // headers.set("Content-Type", "application/json");
        return headers;
    },
});

const baseQueryWithReauth = async (args, api, extraOptions) => {
    let result = await baseQuery(args, api, extraOptions);

    if (result?.error?.status === 403) {
        const refreshToken = api.getState()?.auth?.refreshToken;
        const refreshResult = await baseQuery(
            {
                url: "/users/refresh-token",
                method: "POST",
                body: { refreshToken },
            },
            api,
            extraOptions
        );

        if (refreshResult?.data) {
            const tokenData = refreshResult?.data?.data;
            api.dispatch(updateTokens(tokenData));
            result = await baseQuery(args, api, extraOptions);
        } else {
            api.dispatch(logOut());
        }
    }

    if (result?.error?.status === 401) {
        api.dispatch(logOut());
    }

    return result;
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
        "Participant",
        "Dashboard",
        "ProgramAttendee",
        "AuditLog",
    ],
});
