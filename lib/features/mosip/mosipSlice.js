import { createSelector, createEntityAdapter } from "@reduxjs/toolkit";
import { apiSlice } from '../../api/apiSlice';


const mosipAdapter = createEntityAdapter();
const initialState = mosipAdapter.getInitialState();

export const mosipApiSlice = apiSlice.injectEndpoints({
    endpoints: builder => ({
        getMosipSecrets: builder.query({
            query: () => '/mosip/secrets',
            keepUnusedDataFor: 3,
            transformResponse: (responseData) => {
                if (!responseData) {
                    return mosipAdapter.setAll(initialState, null);
                };
                const transformedMosipSecrets = responseData.data.map((secrets) => {
                    return secrets;
                });
                return mosipAdapter.setAll(initialState, transformedMosipSecrets);
            },
            providesTags: (result, error, arg) => {
                if (!result || !result.ids) {
                    return [{ type: "Mosip", id: "LIST" }];
                };
                return [
                    { type: "Mosip", id: "LIST" },
                    ...result.ids.map((id) => ({ type: "Mosip", id })),
                ];
            },
        })
        
    })
})

export const { 
    useGetMosipSecretsQuery,
} = mosipApiSlice;

export const selectSecretResult = mosipApiSlice.endpoints.getMosipSecrets.select();
const selectSecretsData = createSelector(
    selectSecretResult,
    (secretsResult) => secretsResult.data
);

export const {
    selectAll: selectAllSecrets
} = mosipAdapter.getSelectors(state => selectSecretsData(state) ?? initialState);