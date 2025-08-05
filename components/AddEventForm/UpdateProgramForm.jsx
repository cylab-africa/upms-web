import {
    Box,
    Divider,
    FormControl,
    Grid,
    InputLabel,
    LinearProgress,
    MenuItem,
    Select,
    TextField,
    Typography,
    Chip,
    FormHelperText,
} from "@mui/material";
import { DateTimePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import { useRouter } from "next/router";
import { useState } from "react";
import NotificationManager from "../../lib/NotificationManager";
import { useUpdateProgramMutation } from "../../lib/features/program/programApi";
import Button from "../ui/Button";

export default function UpdateProgramForm({ event, onClose }) {
    const router = useRouter();

    const [formData, setFormData] = useState({
        name: event.name,
        description: event.description,
        startDate: dayjs(event.startDate),
        endDate: dayjs(event.endDate),
        subsidyType: event.subsidyType || "INDIVIDUAL", // Default to INDIVIDUAL if not set
    });

    const [updateProgram, { isLoading }] = useUpdateProgramMutation();

    const handleChange = (evt) => {
        setFormData({
            ...formData,
            [evt.target.name]: evt.target.value,
        });
    };

    const handleDateChange = (field, value) => {
        setFormData((prev) => ({
            ...prev,
            [field]: value,
        }));
    };

    const handleFormSubmission = async () => {
        try {
            const result = await updateProgram({
                programId: event._id,
                programData: {
                    name: formData.name,
                    description: formData.description,
                    startDate: formData.startDate.toISOString(),
                    endDate: formData.endDate.toISOString(),
                    subsidyType: formData.subsidyType,
                },
            }).unwrap();

            onClose();
            NotificationManager.notify({
                message: result.message || "Program updated successfully",
                type: "success",
            });
        } catch (err) {
            console.error("Update error:", err);
            NotificationManager.notify({
                message: err.data?.message || "Failed to update program",
                type: "error",
            });
        }
    };

    // Helper function to get subsidy type description
    const getSubsidyTypeInfo = (type) => {
        switch (type) {
            case "INDIVIDUAL":
                return {
                    description: "Subsidies are calculated and applied per individual participant",
                    color: "primary",
                };
            case "PROGRAM_LEVEL":
                return {
                    description: "Subsidies are applied at the program level for all participants",
                    color: "secondary",
                };
            default:
                return {
                    description: "",
                    color: "default",
                };
        }
    };

    const subsidyInfo = getSubsidyTypeInfo(formData.subsidyType);

    return (
        <Box component="form">
            <Typography variant="h5">Update Program</Typography>
            <Box sx={{ py: 2 }}>
                <Divider />
            </Box>

            <FormControl sx={{ marginTop: "1em", marginBottom: "1em" }} fullWidth variant="outlined">
                <TextField
                    id="name"
                    disabled={isLoading}
                    size="medium"
                    fullWidth
                    label="Program Name"
                    variant="outlined"
                    required
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                />
            </FormControl>

            <FormControl sx={{ marginTop: "1em", marginBottom: "1em" }} fullWidth variant="outlined">
                <TextField
                    disabled={isLoading}
                    multiline
                    size="small"
                    minRows={3}
                    id="description"
                    required
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    fullWidth
                    label="Program Description"
                    variant="outlined"
                />
            </FormControl>

            {/* Subsidy Type Section */}
            <FormControl sx={{ marginTop: "1.5em", marginBottom: "1em" }} fullWidth variant="outlined">
                <InputLabel>Subsidy Type</InputLabel>
                <Select
                    label="Subsidy Type"
                    name="subsidyType"
                    value={formData.subsidyType}
                    onChange={handleChange}
                    disabled={isLoading}
                    required
                >
                    <MenuItem value="INDIVIDUAL">
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                            <Chip label="Individual" size="small" color="primary" variant="outlined" />
                            <Typography variant="body2">Per participant subsidies</Typography>
                        </Box>
                    </MenuItem>
                    <MenuItem value="PROGRAM_LEVEL">
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                            <Chip label="Program Level" size="small" color="secondary" variant="outlined" />
                            <Typography variant="body2">Program-wide subsidies</Typography>
                        </Box>
                    </MenuItem>
                </Select>
                <FormHelperText>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1, mt: 0.5 }}>
                        <Chip
                            label={formData.subsidyType === "INDIVIDUAL" ? "Individual" : "Program Level"}
                            size="small"
                            color={subsidyInfo.color}
                            variant="filled"
                        />
                        <Typography variant="caption" color="text.secondary">
                            {subsidyInfo.description}
                        </Typography>
                    </Box>
                </FormHelperText>
            </FormControl>

            {/* Date Selection */}
            <LocalizationProvider dateAdapter={AdapterDayjs}>
                <Grid container spacing={2} sx={{ mt: 1 }}>
                    <Grid item xs={12} md={6}>
                        <FormControl fullWidth>
                            <DateTimePicker
                                label="Start Date & Time"
                                value={formData.startDate}
                                onChange={(newValue) => handleDateChange("startDate", newValue)}
                                disabled={isLoading}
                                slotProps={{
                                    textField: {
                                        fullWidth: true,
                                        required: true,
                                        helperText: "When the program begins",
                                    },
                                }}
                            />
                        </FormControl>
                    </Grid>
                    <Grid item xs={12} md={6}>
                        <FormControl fullWidth>
                            <DateTimePicker
                                label="End Date & Time"
                                value={formData.endDate}
                                onChange={(newValue) => handleDateChange("endDate", newValue)}
                                disabled={isLoading}
                                minDateTime={formData.startDate}
                                slotProps={{
                                    textField: {
                                        fullWidth: true,
                                        required: true,
                                        helperText: "When the program ends",
                                    },
                                }}
                            />
                        </FormControl>
                    </Grid>
                </Grid>
            </LocalizationProvider>

            <Box sx={{ mt: 5 }} display={"flex"} justifyContent={"flex-end"}>
                <Button disabled={isLoading} onClick={handleFormSubmission}>
                    {isLoading ? "Updating..." : "Update Program"}
                </Button>
            </Box>
            {isLoading && (
                <LinearProgress
                    sx={{
                        width: "175px",
                        justifySelf: "flex-end",
                        height: "5px",
                        mt: 1,
                    }}
                />
            )}
        </Box>
    );
}
