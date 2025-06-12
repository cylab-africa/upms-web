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
import { selectAllIntegrators, useGetIntegratorsQuery } from "../../lib/features/integrators/integratorsSlice";
import { useUpdateProgramIntegratorsMutation } from "../../lib/features/program/programSlice";
import NotificationManager from "../../lib/NotificationManager";

const AddIntegrator = ({ programId, eventDetails }) => {
    const [selectedIntegrators, setSelectedIntegrators] = useState([]);
    const [showIntegratorForm, setShowIntegratorForm] = useState(false);

    // RTK Query hooks
    const { isLoading: isIntegratorsLoading } = useGetIntegratorsQuery();
    const integratorsData = useSelector(selectAllIntegrators);
    const [updateProgramIntegrators, { isLoading: isSubmitting }] = useUpdateProgramIntegratorsMutation();

    // Filter active integrators and exclude those already assigned
    const activeIntegrators = integratorsData.filter((integrator) => integrator.active);
    const existingIntegratorIds = eventDetails?.integrators?.map((i) => i._id) || [];
    const availableIntegrators = activeIntegrators.filter(
        (integrator) => !existingIntegratorIds.includes(integrator._id)
    );

    const toggleIntegratorForm = () => {
        setShowIntegratorForm(!showIntegratorForm);
    };
    const handleSubmit = async () => {
        if (selectedIntegrators.length === 0) {
            NotificationManager.notify({
                message: "Please select at least one integrator",
                type: "error",
            });
            return;
        }

        try {
            // Get existing integrator IDs
            const existingIntegratorIds = eventDetails?.integrators?.map((i) => i._id) || [];

            // Get selected integrator IDs
            const selectedIntegratorIds = selectedIntegrators.map((i) => i._id);

            // Combine existing and new integrator IDs
            const allIntegratorIds = [...existingIntegratorIds, ...selectedIntegratorIds];

            const payload = {
                id: programId,
                integrators: allIntegratorIds, // Send combined list of IDs
            };

            const result = await updateProgramIntegrators(payload).unwrap();

            // Reset selection and hide form
            setSelectedIntegrators([]);
            setShowIntegratorForm(false);

            NotificationManager.notify({
                message: `${selectedIntegrators.length} integrator(s) added successfully`,
                type: "success",
            });
        } catch (error) {
            NotificationManager.notify({
                message: error?.data?.message || "Error adding integrators",
                type: "error",
            });
        }
    };

    return (
        <Box sx={{ position: "relative", pb: 8 }}>
            {/* Main content area with form */}
            {showIntegratorForm && (
                <Fade in={showIntegratorForm}>
                    <Paper elevation={0} sx={{ p: 2, mb: 2 }}>
                        {availableIntegrators.length > 0 ? (
                            <>
                                <Typography variant="h6" gutterBottom>
                                    Add Integrators
                                </Typography>

                                <FormControl fullWidth sx={{ mb: 2 }}>
                                    <Autocomplete
                                        multiple
                                        options={availableIntegrators}
                                        loading={isIntegratorsLoading}
                                        getOptionLabel={(option) => option.name}
                                        value={selectedIntegrators}
                                        onChange={(event, newValue) => {
                                            setSelectedIntegrators(newValue);
                                        }}
                                        renderTags={(value, getTagProps) =>
                                            value.map((option, index) => (
                                                <Chip
                                                    variant="outlined"
                                                    label={option.name}
                                                    {...getTagProps({ index })}
                                                    key={option._id}
                                                />
                                            ))
                                        }
                                        renderInput={(params) => (
                                            <TextField
                                                {...params}
                                                label="Select Integrators"
                                                placeholder="Choose integrators to add"
                                                helperText="Select integrators to add to this program"
                                            />
                                        )}
                                        renderOption={(props, option) => (
                                            <Box component="li" {...props} key={option._id}>
                                                <Box>
                                                    <Typography variant="body2">{option.name}</Typography>
                                                    <Typography variant="caption" color="text.secondary">
                                                        {option.code}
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
                                    disabled={selectedIntegrators.length === 0 || isSubmitting}
                                    fullWidth
                                >
                                    {isSubmitting
                                        ? "Adding..."
                                        : `Add ${selectedIntegrators.length} Integrator${
                                              selectedIntegrators.length !== 1 ? "s" : ""
                                          }`}
                                </Button>
                            </>
                        ) : (
                            <Alert severity="info">
                                All available integrators are already assigned to this program.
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
                    aria-label="add integrator"
                    onClick={toggleIntegratorForm}
                    disabled={isSubmitting}
                >
                    <Add />
                </Fab>
            </Box>
        </Box>
    );
};

export default AddIntegrator;
