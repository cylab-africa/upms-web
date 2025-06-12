import { Add } from "@mui/icons-material";
import {
    Alert,
    Autocomplete,
    Box,
    Button,
    Chip,
    Fab,
    Fade,
    FormControl,
    LinearProgress,
    Paper,
    TextField,
    Typography,
} from "@mui/material";
import { useState } from "react";
import { useSelector } from "react-redux";
import { useUpdateProgramCoordinatorsMutation } from "../../lib/features/program/programSlice";
import { selectUsersByRole, useGetUsersQuery } from "../../lib/features/user/userSlice";
import NotificationManager from "../../lib/NotificationManager";

const AddCoordinator = ({ programId, eventDetails }) => {
    const [selectedCoordinators, setSelectedCoordinators] = useState([]);
    const [showCoordinatorForm, setShowCoordinatorForm] = useState(false);

    // RTK Query hooks
    const { isLoading: isUsersLoading } = useGetUsersQuery();
    const coordinators = useSelector((state) => selectUsersByRole(state, "coordinator"));
    const [updateProgramCoordinators, { isLoading: isSubmitting }] = useUpdateProgramCoordinatorsMutation();

    // Filter out coordinators already assigned to the program
    const existingCoordinatorIds = eventDetails?.coordinators?.map((c) => c._id || c.id) || [];
    const availableCoordinators = coordinators.filter(
        (coordinator) => !existingCoordinatorIds.includes(coordinator._id || coordinator.id)
    );

    const toggleCoordinatorForm = () => {
        setShowCoordinatorForm(!showCoordinatorForm);
    };

    const handleSubmit = async () => {
        if (selectedCoordinators.length === 0) {
            NotificationManager.notify({
                message: "Please select at least one coordinator",
                type: "error",
            });
            return;
        }

        try {
            // Get existing coordinator IDs
            const existingCoordinatorIds = eventDetails?.coordinators?.map((c) => c._id || c.id) || [];

            // Get selected coordinator IDs
            const selectedCoordinatorIds = selectedCoordinators.map((c) => c._id);

            // Combine existing and new coordinator IDs
            const allCoordinatorIds = [...existingCoordinatorIds, ...selectedCoordinatorIds];

            const payload = {
                id: programId,
                coordinators: allCoordinatorIds, // Send combined list
            };

            const result = await updateProgramCoordinators(payload).unwrap();

            // Reset selection and hide form
            setSelectedCoordinators([]);
            setShowCoordinatorForm(false);

            NotificationManager.notify({
                message: `${selectedCoordinators.length} coordinator(s) added successfully`,
                type: "success",
            });
        } catch (error) {
            console.error("Error details:", error);
            NotificationManager.notify({
                message: error?.data?.message || "Error adding coordinators",
                type: "error",
            });
        }
    };
    return (
        <Box sx={{ position: "relative", pb: 8 }}>
            {/* Main content area with form */}
            {showCoordinatorForm && (
                <Fade in={showCoordinatorForm}>
                    <Paper elevation={0} sx={{ p: 2, mb: 2 }}>
                        {availableCoordinators.length > 0 ? (
                            <>
                                <Typography variant="h6" gutterBottom>
                                    Add Coordinators
                                </Typography>

                                <FormControl fullWidth sx={{ mb: 2 }}>
                                    <Autocomplete
                                        multiple
                                        options={availableCoordinators}
                                        loading={isUsersLoading}
                                        getOptionLabel={(option) => option.full_name || option.email}
                                        value={selectedCoordinators}
                                        onChange={(event, newValue) => {
                                            setSelectedCoordinators(newValue);
                                        }}
                                        renderTags={(value, getTagProps) =>
                                            value.map((option, index) => (
                                                <Chip
                                                    variant="outlined"
                                                    label={option.full_name || option.email}
                                                    {...getTagProps({ index })}
                                                    key={option._id || option.id}
                                                />
                                            ))
                                        }
                                        renderInput={(params) => (
                                            <TextField
                                                {...params}
                                                label="Select Coordinators"
                                                placeholder="Choose coordinators to add"
                                                helperText="Select coordinators to add to this program"
                                            />
                                        )}
                                        renderOption={(props, option) => (
                                            <Box component="li" {...props} key={option._id || option.id}>
                                                <Box>
                                                    <Typography variant="body2">{option.full_name}</Typography>
                                                    <Typography variant="caption" color="text.secondary">
                                                        {option.email}
                                                    </Typography>
                                                </Box>
                                            </Box>
                                        )}
                                    />
                                </FormControl>

                                <Button
                                    variant="contained"
                                    startIcon={<Add />}
                                    onClick={handleSubmit}
                                    disabled={selectedCoordinators.length === 0 || isSubmitting}
                                    fullWidth
                                >
                                    {isSubmitting
                                        ? "Adding..."
                                        : `Add ${selectedCoordinators.length} Coordinator${
                                              selectedCoordinators.length !== 1 ? "s" : ""
                                          }`}
                                </Button>
                            </>
                        ) : (
                            <Alert severity="info">
                                All available coordinators are already assigned to this program.
                            </Alert>
                        )}
                    </Paper>
                </Fade>
            )}

            {isSubmitting && <LinearProgress sx={{ width: "100%", height: "5px", mt: 1 }} />}

            {/* Floating FAB button */}
            <Box
                sx={{
                    position: "fixed",
                    bottom: 24,
                    right: 24,
                    zIndex: 1000,
                }}
            >
                <Fab
                    size="medium"
                    color="primary"
                    aria-label="add coordinator"
                    onClick={toggleCoordinatorForm}
                    disabled={isSubmitting}
                >
                    <Add />
                </Fab>
            </Box>
        </Box>
    );
};

export default AddCoordinator;
