import React, { useState } from "react";
import { useUpdateProgramCoordinatorsMutation } from "../../lib/features/program/programSlice";
import {
    Box,
    Button,
    FormControl,
    LinearProgress,
    MenuItem,
    Select,
    Typography,
} from "@mui/material";
import { Add } from "@mui/icons-material";
import NotificationManager from "../../lib/NotificationManager";
import { useSelector } from "react-redux";
import { selectUsersByRole } from "../../lib/features/user/userSlice";

const AddCoordinator = ({ programId, eventDetails }) => {
    const coordinators = useSelector((state) =>
        selectUsersByRole(state, "coordinator")
    );
    const [selectedCoordinator, setSelectedCoordinator] = useState("");

    // RTK Query mutation hook
    const [updateProgramCoordinators, { isLoading: isSubmitting }] =
        useUpdateProgramCoordinatorsMutation();

    // Filter out coordinators that are already added to the program
    const availableCoordinators = coordinators?.filter((coordinator) => {
        // Check if this coordinator is already in the program
        const alreadyAdded = eventDetails?.coordinators?.some(
            (existingCoord) => existingCoord.id === coordinator.id
        );
        return !alreadyAdded;
    });

    const handleCoordinatorChange = (event) => {
        setSelectedCoordinator(event.target.value);
    };

    const handleFormSubmission = async (event) => {
        event.preventDefault();
        if (!selectedCoordinator) return;

        try {
            // Find the selected coordinator details
            const selectedCoordinatorDetails = coordinators.find(
                (c) => c.id === selectedCoordinator
            );

            if (!selectedCoordinatorDetails) {
                throw new Error("Selected coordinator not found");
            }

            // Combine existing coordinators with the new one
            const existingCoordinators = eventDetails?.coordinators || [];

            // Check if coordinator is already in the list to avoid duplicates
            const isDuplicate = existingCoordinators.some(
                (coord) => coord.id === selectedCoordinator
            );

            if (isDuplicate) {
                NotificationManager.notify({
                    message: "This coordinator is already added to the program",
                    type: "warning",
                });
                return;
            }

            // This will include all coordinators (existing + new one)
            const allCoordinators = [
                ...existingCoordinators,
                {
                    id: selectedCoordinator,
                    name:
                        selectedCoordinatorDetails.name ||
                        selectedCoordinatorDetails.full_name,
                    email: selectedCoordinatorDetails.email,
                },
            ];

            // Extract just the IDs for the API call
            const coordinatorIds = allCoordinators.map((coord) => coord.id);

            const result = await updateProgramCoordinators({
                id: programId,
                coordinatorId: coordinatorIds,
            }).unwrap();

            // Reset form
            setSelectedCoordinator("");

            NotificationManager.notify({
                message: result.message || "Coordinator added successfully",
                type: "success",
            });
        } catch (error) {
            NotificationManager.notify({
                message: error?.data?.message || "Error adding coordinator",
                type: "error",
            });
            console.error("Error adding coordinator:", error);
        }
    };

    return (
        <Box component="form" onSubmit={handleFormSubmission}>
            <Typography variant="subtitle2" sx={{ mb: 1 }}>
                Add Coordinator
            </Typography>

            {availableCoordinators?.length > 0 ? (
                <>
                    <FormControl
                        variant="outlined"
                        required
                        fullWidth
                        size="small"
                    >
                        <Select
                            disabled={isSubmitting}
                            value={selectedCoordinator}
                            onChange={handleCoordinatorChange}
                            displayEmpty
                        >
                            <MenuItem disabled value="">
                                Select coordinator
                            </MenuItem>
                            {availableCoordinators.map((coordinator) => (
                                <MenuItem
                                    key={coordinator.id}
                                    value={coordinator.id}
                                >
                                    {coordinator.name || coordinator.full_name}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>

                    <Button
                        sx={{ mt: 2 }}
                        variant="contained"
                        type="submit"
                        disabled={isSubmitting || !selectedCoordinator}
                        startIcon={<Add />}
                    >
                        Add Coordinator
                    </Button>
                </>
            ) : (
                <Typography color="text.secondary">
                    All available coordinators have already been added to this
                    program.
                </Typography>
            )}

            {isSubmitting && (
                <LinearProgress sx={{ width: "100%", height: "5px", mt: 1 }} />
            )}
        </Box>
    );
};

export default AddCoordinator;
