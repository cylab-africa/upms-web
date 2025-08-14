import { useState } from "react";
import { Alert, Box, Button, Divider, Typography } from "@mui/material";
import { useUploadParticipantsMutation } from "../lib/features/program/programApi";
import NotificationManager from "../lib/NotificationManager";
import FileUploadSection from "./FileUpload/FileUploadSection";

const UploadParticipants = ({ onClose, programId }) => {
    // Add programId prop
    const [files, setFiles] = useState({});
    const [uploadError, setUploadError] = useState("");
    const [uploadParticipants, { isLoading }] = useUploadParticipantsMutation();

    const handleFileChange = (field, file) => {
        setUploadError("");
        setFiles((prev) => ({
            ...prev,
            [field]: file,
        }));
    };

    const handleUpload = async () => {
        if (!files.fileBeneficiaries) {
            setUploadError("Please select a file to upload");
            return;
        }

        if (!programId) {
            setUploadError("Program ID is required");
            NotificationManager.notify({
                message: "Program ID is missing",
                type: "error",
            });
            return;
        }

        const formData = new FormData();
        formData.append("fileBeneficiaries", files.fileBeneficiaries);

        console.log("File selected:", files.fileBeneficiaries);

        try {
            const response = await uploadParticipants({
                programId,
                formData,
            }).unwrap();

            console.log("Upload response:", response);

            NotificationManager.notify({
                message: response.message || "Participants uploaded successfully",
                type: "success",
            });

            // Reset form
            setFiles({});
            setUploadError("");
            onClose();
        } catch (error) {
            console.error("Upload error:", error);

            const errorMessage = error?.data?.message || error?.message || "Failed to upload participants";
            setUploadError(errorMessage);

            NotificationManager.notify({
                message: errorMessage,
                type: "error",
            });
        }
    };

    return (
        <Box>
            <Typography variant="h6" gutterBottom>
                Upload Participants
            </Typography>
            <Divider sx={{ mb: 2 }} />

            {/* Add helpful information */}
            <Alert severity="info" sx={{ mb: 3 }}>
                <Typography variant="body2">Upload a CSV file containing participant data.</Typography>
            </Alert>

            <FileUploadSection
                field="fileBeneficiaries"
                label="Upload Participants"
                helperText="Upload a CSV file containing participants data"
                value={files.fileBeneficiaries}
                onChange={handleFileChange}
                error={uploadError}
            />

            <Box display="flex" justifyContent="flex-end" mt={3} gap={2}>
                <Button variant="outlined" onClick={onClose} disabled={isLoading} sx={{ minWidth: 100 }}>
                    Cancel
                </Button>
                <Button
                    variant="contained"
                    onClick={handleUpload}
                    disabled={isLoading || !files.fileBeneficiaries}
                    sx={{ minWidth: 120 }}
                >
                    {isLoading ? "Uploading..." : "Upload"}
                </Button>
            </Box>
        </Box>
    );
};

export default UploadParticipants;
