import { useState } from "react";
import {
    Alert,
    Box,
    Button,
    Divider,
    Typography,
    FormControl,
    RadioGroup,
    FormControlLabel,
    Radio,
} from "@mui/material";
import { useUploadParticipantsMutation } from "../lib/features/program/programApi";
import NotificationManager from "../lib/NotificationManager";
import FileUploadSection from "./FileUpload/FileUploadSection";

const UploadParticipants = ({ onClose, programId }) => {
    const [files, setFiles] = useState({});
    const [uploadError, setUploadError] = useState("");
    const [action, setAction] = useState("add");
    const [uploadParticipants, { isLoading }] = useUploadParticipantsMutation();

    const handleFileChange = (field, file) => {
        setUploadError("");
        setFiles((prev) => ({
            ...prev,
            [field]: file,
        }));
    };

    const handleActionChange = (event) => {
        setAction(event.target.value);
        setUploadError("");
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

        try {
            const response = await uploadParticipants({
                programId,
                formData,
                action,
            }).unwrap();

            const successMessage =
                action === "add" ? "Participants added successfully" : "Participants updated successfully";

            NotificationManager.notify({
                message: response.message || successMessage,
                type: "success",
            });

            // Reset form
            setFiles({});
            setUploadError("");
            setAction("add");
            onClose();
        } catch (error) {
            console.error("Upload error:", error);

            const errorMessage = error?.data?.message || error?.message || `Failed to ${action} participants`;
            setUploadError(errorMessage);

            NotificationManager.notify({
                message: errorMessage,
                type: "error",
            });
        }
    };

    // Dynamic content based on action
    const getActionInfo = () => {
        if (action === "add") {
            return {
                title: "Add New Participants",
                description: "Upload a CSV file to add new participants to the program.",
                buttonText: "Add Participants",
                alertSeverity: "info",
            };
        } else {
            return {
                title: "Update Existing Participants",
                description: "Upload a CSV file to update existing participants' information.",
                buttonText: "Update Participants",
                alertSeverity: "warning",
            };
        }
    };

    const actionInfo = getActionInfo();

    return (
        <Box>
            <Typography variant="h6" gutterBottom>
                Upload Participants
            </Typography>
            <Divider sx={{ mb: 2 }} />

            {/* Action Selection */}
            <Box sx={{ mb: 3 }}>
                <Typography variant="subtitle2" gutterBottom>
                    Select Action
                </Typography>
                <FormControl component="fieldset">
                    <RadioGroup row aria-label="action" name="action" value={action} onChange={handleActionChange}>
                        <FormControlLabel value="add" control={<Radio />} label="Add New Participants" />
                        <FormControlLabel value="update" control={<Radio />} label="Update Existing Participants" />
                    </RadioGroup>
                </FormControl>
            </Box>

            {/* Dynamic Alert based on action */}
            <Alert severity={actionInfo.alertSeverity} sx={{ mb: 3 }}>
                <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>
                    {actionInfo.title}
                </Typography>
                <Typography variant="body2">{actionInfo.description}</Typography>
            </Alert>

            <FileUploadSection
                field="fileBeneficiaries"
                label="Upload Participants"
                helperText="Upload a CSV file containing participants data"
                value={files.fileBeneficiaries}
                onChange={handleFileChange}
                error={uploadError}
                accept=".csv,.xlsx,.xls" // Add accepted file types
            />

            <Box display="flex" justifyContent="flex-end" mt={3} gap={2}>
                <Button variant="outlined" onClick={onClose} disabled={isLoading} sx={{ minWidth: 100 }}>
                    Cancel
                </Button>
                <Button
                    variant="contained"
                    onClick={handleUpload}
                    disabled={isLoading || !files.fileBeneficiaries}
                    sx={{ minWidth: 140 }}
                >
                    {isLoading ? "Uploading..." : actionInfo.buttonText}
                </Button>
            </Box>
        </Box>
    );
};

export default UploadParticipants;
