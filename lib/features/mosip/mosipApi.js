import { apiSlice } from "../../api/baseQuery";

export const mosipApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getMosipSecrets: builder.query({
            query: () => "/mosip/secrets",
            keepUnusedDataFor: 3,
            transformResponse: (responseData) => {
                if (!responseData || !responseData.data) {
                    return null;
                }
                // Return the string directly from the data field
                return responseData.data;
            },
            providesTags: ["Mosip"],
        }),
    }),
});

export const { useGetMosipSecretsQuery } = mosipApiSlice;
