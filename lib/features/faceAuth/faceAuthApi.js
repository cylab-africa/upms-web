import { apiSlice } from "../../api/baseQuery";

/**
 * Converts a base64 data URL to a File object
 */
function base64ToFile(dataUrl, filename = "face.jpg") {
    const arr = dataUrl.split(",");
    const mime = arr[0].match(/:(.*?);/)[1];
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) {
        u8arr[n] = bstr.codePointAt(n);
    }
    return new File([u8arr], filename, { type: mime });
}

export const faceAuthApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        // Stage 1: Enroll / onboard face (FormData with email + image file)
        enrollFace: builder.mutation({
            query: ({ email, image }) => {
                const formData = new FormData();
                formData.append("email", email);
                formData.append("image", base64ToFile(image));
                return {
                    url: `/citizens/onboard-face`,
                    method: "POST",
                    body: formData,
                };
            },
            invalidatesTags: (result, error, { programId }) => [
                { type: "Beneficiaries", id: "LIST" },
                { type: "Program", id: programId },
                { type: "FaceAuth", id: "LIST" },
            ],
        }),

        // Stage 2: Verify face (FormData with email + image file)
        verifyFace: builder.mutation({
            query: ({ programId, email, image }) => {
                const formData = new FormData();
                formData.append("email", email);
                formData.append("image", base64ToFile(image));
                return {
                    url: `/programs/${programId}/verify-face`,
                    method: "POST",
                    body: formData,
                };
            },
            invalidatesTags: (result, error, { programId }) => [
                { type: "Beneficiaries", id: "LIST" },
                { type: "Program", id: programId },
                { type: "FaceAuth", id: "LIST" },
            ],
        }),
    }),
});

export const { useEnrollFaceMutation, useVerifyFaceMutation } = faceAuthApiSlice;
