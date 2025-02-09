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
} from "@mui/material";
import { DateTimePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import { useRouter } from "next/router";
import { useState } from "react";
import NotificationManager from "../../lib/NotificationManager";
import { useUpdateProgramMutation } from "../../lib/features/program/programSlice";
import Button from "../Button/Button";
import { selectCurrentRole } from "../../lib/features/auth/authSlice";
import { useSelector } from "react-redux";

export default function UpdateProgramForm({ event, onClose }) {
    const router = useRouter();
    // const currentDateTime = dayjs();
    // const role = useSelector(selectCurrentRole);

    const [formData, setFormData] = useState({
        name: event.name,
        description: event.description,
        startDate: dayjs(event.startDate),
        endDate: dayjs(event.endDate),
        recurrence: event.recurrence || "none",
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
                    recurrence: formData.recurrence,
                },
            }).unwrap();

            // if (result.success) {
            onClose();
            NotificationManager.notify({
                message: result.message || "Program updated successfully",
                type: "success",
            });
            // }
        } catch (err) {
            console.error("Update error:", err);
            NotificationManager.notify({
                message: err.data?.message || "Failed to update program",
                type: "error",
            });
        }
    };

    return (
        <Box component="form">
            <Typography variant="h5">Update Program</Typography>
            <Box sx={{ py: 2 }}>
                <Divider />
            </Box>

            <FormControl
                sx={{ marginTop: "1em", marginBottom: "1em" }}
                fullWidth
                variant="outlined"
            >
                <TextField
                    id="name"
                    disabled={isLoading}
                    size="medium"
                    fullWidth
                    label="Name"
                    variant="outlined"
                    required
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                />
            </FormControl>

            <FormControl
                sx={{ marginTop: "1em", marginBottom: "0.5em" }}
                fullWidth
                variant="outlined"
            >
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
                    label="Description"
                    variant="outlined"
                />
            </FormControl>

            <LocalizationProvider dateAdapter={AdapterDayjs}>
                <Grid container spacing={2} sx={{ mt: 1 }}>
                    <Grid item xs={12} md={4}>
                        <FormControl fullWidth>
                            <DateTimePicker
                                label="Start Date"
                                value={formData.startDate}
                                onChange={(newValue) =>
                                    handleDateChange("startDate", newValue)
                                }
                                disabled={isLoading}
                                // minDateTime={currentDateTime}
                                slotProps={{
                                    textField: {
                                        fullWidth: true,
                                        required: true,
                                        // size: "small",
                                    },
                                }}
                            />
                        </FormControl>
                    </Grid>
                    <Grid item xs={12} md={4}>
                        <FormControl fullWidth>
                            <DateTimePicker
                                label="End Date"
                                value={formData.endDate}
                                onChange={(newValue) =>
                                    handleDateChange("endDate", newValue)
                                }
                                disabled={isLoading}
                                minDateTime={formData.startDate}
                                slotProps={{
                                    textField: {
                                        fullWidth: true,
                                        required: true,
                                        // size: "small",
                                    },
                                }}
                            />
                        </FormControl>
                    </Grid>
                    <Grid item xs={12} md={4}>
                        <FormControl fullWidth>
                            <InputLabel>Recurrence</InputLabel>
                            <Select
                                label="Recurrence"
                                name="recurrence"
                                value={formData.recurrence}
                                onChange={handleChange}
                            >
                                <MenuItem value="none">None</MenuItem>
                                <MenuItem value="daily">Daily</MenuItem>
                                <MenuItem value="weekly">Weekly</MenuItem>
                                <MenuItem value="monthly">Monthly</MenuItem>
                                <MenuItem value="yearly">Yearly</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>
                </Grid>
            </LocalizationProvider>

            <Box sx={{ mt: 5 }} display={"flex"} justifyContent={"flex-end"}>
                <Button disabled={isLoading} onClick={handleFormSubmission}>
                    Update Program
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
