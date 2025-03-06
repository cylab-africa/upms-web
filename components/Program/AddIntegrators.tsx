import { Add } from "@mui/icons-material";
import {
    Box,
    Button,
    Fab,
    Fade,
    Grid,
    IconButton,
    LinearProgress,
    Paper,
    TextField,
    Typography,
} from "@mui/material";
import { useState } from "react";
import { useUpdateProgramIntegratorsMutation } from "../../lib/features/program/programSlice";
import NotificationManager from "../../lib/NotificationManager";

const AddIntegrator = ({ programId, eventDetails }) => {
    // State for custom integrator fields
    const [integrator, setIntegrator] = useState({
        name: "",
        email: "",
    });

    // State to track whether to show the form
    const [showIntegratorForm, setShowIntegratorForm] = useState(false);

    // RTK Query mutation hook
    const [updateProgramIntegrators, { isLoading: isSubmitting }] =
        useUpdateProgramIntegratorsMutation();

    const handleInputChange = (field, value) => {
        setIntegrator({
            ...integrator,
            [field]: value,
        });
    };

    const toggleIntegratorForm = () => {
        setShowIntegratorForm(!showIntegratorForm);
    };

    const handleFormSubmission = async (event) => {
        event.preventDefault();

        // Validate required fields
        if (!integrator.name || !integrator.email) {
            NotificationManager.notify({
                message: "Name and email are required",
                type: "error",
            });
            return;
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(integrator.email)) {
            NotificationManager.notify({
                message: "Please enter a valid email address",
                type: "error",
            });
            return;
        }

        try {
            // Check if an integrator with the same email already exists
            const isDuplicate = eventDetails?.integrators?.some(
                (existing) => existing.email === integrator.email
            );

            if (isDuplicate) {
                NotificationManager.notify({
                    message: "An integrator with this email already exists",
                    type: "warning",
                });
                return;
            }

            // Get existing integrators
            const existingIntegrators = eventDetails?.integrators || [];

            // Combine existing integrators with the new one
            const allIntegrators = [
                ...existingIntegrators,
                {
                    name: integrator.name,
                    email: integrator.email,
                    // Generate a temporary id if needed for UI purposes
                    id: `temp_${Date.now()}`,
                },
            ];

            const result = await updateProgramIntegrators({
                id: programId,
                integrators: allIntegrators,
            }).unwrap();

            // Reset form
            setIntegrator({ name: "", email: "" });
            // Hide the form after successful submission
            setShowIntegratorForm(false);

            NotificationManager.notify({
                message: result.message || "Integrator added successfully",
                type: "success",
            });
        } catch (error) {
            NotificationManager.notify({
                message: error?.data?.message || "Error adding integrator",
                type: "error",
            });
            console.error("Error adding integrator:", error);
        }
    };

    return (
        <Box>
            <Box
                sx={{
                    display: "flex",
                    justifyContent: "flex-end",
                    alignItems: "center",
                    mb: 2,
                }}
            >
                {/* <Typography variant="subtitle2">Add New Integrator</Typography> */}
                <Fab
                    size="small"
                    color="primary"
                    aria-label="add integrator"
                    onClick={toggleIntegratorForm}
                    disabled={isSubmitting}
                >
                    <Add />
                </Fab>
            </Box>

            {showIntegratorForm && (
                <Fade in={showIntegratorForm}>
                    <Paper elevation={0} sx={{ p: 2, mb: 2 }}>
                        <Box component="form" onSubmit={handleFormSubmission}>
                            <Grid container spacing={2} sx={{ mb: 2 }}>
                                <Grid item xs={6}>
                                    <TextField
                                        fullWidth
                                        size="small"
                                        label="Name"
                                        value={integrator.name}
                                        onChange={(e) =>
                                            handleInputChange(
                                                "name",
                                                e.target.value
                                            )
                                        }
                                        disabled={isSubmitting}
                                        required
                                        placeholder="Enter integrator name"
                                    />
                                </Grid>
                                <Grid item xs={6}>
                                    <TextField
                                        fullWidth
                                        size="small"
                                        label="Email"
                                        type="email"
                                        value={integrator.email}
                                        onChange={(e) =>
                                            handleInputChange(
                                                "email",
                                                e.target.value
                                            )
                                        }
                                        disabled={isSubmitting}
                                        required
                                        placeholder="example@company.com"
                                    />
                                </Grid>
                            </Grid>

                            <Box
                                sx={{
                                    display: "flex",
                                    justifyContent: "flex-end",
                                }}
                            >
                                <Button
                                    variant="contained"
                                    type="submit"
                                    disabled={
                                        isSubmitting ||
                                        !integrator.name ||
                                        !integrator.email
                                    }
                                    startIcon={<Add />}
                                >
                                    Add Integrator
                                </Button>
                            </Box>
                        </Box>
                    </Paper>
                </Fade>
            )}

            {isSubmitting && (
                <LinearProgress sx={{ width: "100%", height: "5px", mt: 1 }} />
            )}
        </Box>
    );
};

export default AddIntegrator;
