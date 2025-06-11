import { Save } from "@mui/icons-material";
import {
    Alert,
    Autocomplete,
    Box,
    Button,
    Chip,
    FormControl,
    Grid,
    Paper,
    Step,
    StepLabel,
    Stepper,
    TextField,
    Typography,
} from "@mui/material";
import { DateTimePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import { useCallback, useState } from "react";

import { useCreateProgramMutation } from "../../lib/features/program/programSlice";
import { selectUsersByRole, useGetUsersQuery } from "../../lib/features/user/userSlice";
import NotificationManager from "../../lib/NotificationManager";
import FileUploadSection from "../FileUpload/FileUploadSection";
import { useSelector } from "react-redux";
import { selectAllIntegrators, useGetIntegratorsQuery } from "../../lib/features/integrators/integratorsSlice";

export const CreateProgram = ({ onClose }) => {
    const currentDateTime = dayjs();
    const [createProgram, { isLoading }] = useCreateProgramMutation();

    const [activeStep, setActiveStep] = useState(0);
    const [formData, setFormData] = useState({
        name: "",
        description: "",
        startDate: currentDateTime.add(2, "minute"),
        endDate: currentDateTime.add(1, "hour"),
        recurrence: "none",
        integrators: [],
        coordinators: [],
        fileProducts: null,
        fileBeneficiaries: null,
    });

    const steps = ["Basic Information", "Coordinators & Integrators", "Product & Beneficiaries"];

    // Fetch integrators from integrators endpoint
    const { isLoading: isIntegratorsLoading } = useGetIntegratorsQuery();
    const integratorsData = useSelector(selectAllIntegrators);

    // Filter active integrators
    const integrators = integratorsData.filter((integrator) => integrator.active);

    const { isLoading: isUsersLoading } = useGetUsersQuery();
    const coordinators = useSelector((state) => selectUsersByRole(state, "coordinator"));

    const handleFileChange = useCallback((field, file) => {
        // Validate file type
        const allowedTypes = [
            "text/csv",
            "application/vnd.ms-excel",
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        ];

        if (!allowedTypes.includes(file.type)) {
            NotificationManager.notify({
                message: "Please upload a CSV or Excel file",
                type: "error",
            });
            return;
        }

        // Validate file size (e.g., 5MB limit)
        const maxSize = 5 * 1024 * 1024; // 5MB in bytes
        if (file.size > maxSize) {
            NotificationManager.notify({
                message: "File size should be less than 5MB",
                type: "error",
            });
            return;
        }

        setFormData((prev) => ({
            ...prev,
            [field]: file,
        }));
    }, []);

    const isStepValid = (step) => {
        const isStartDateValid = formData.startDate && dayjs(formData.startDate).isAfter(currentDateTime, "minute");
        const isEndDateValid =
            formData.endDate && formData.startDate && dayjs(formData.endDate).isAfter(formData.startDate, "hour");

        switch (step) {
            case 0:
                return formData.name && formData.description && isStartDateValid && isEndDateValid;
            case 1:
                return formData.integrators.length > 0 && formData.coordinators.length > 0;
            case 2:
                // Step 2 is now optional - always valid
                return true;
            default:
                return true;
        }
    };

    const handleNext = () => {
        if (activeStep === 0 && !isStepValid(0)) {
            NotificationManager.notify({
                message: "Please complete all required basic information",
                type: "error",
            });
            return;
        }
        if (activeStep === 1 && !isStepValid(1)) {
            NotificationManager.notify({
                message: "Please select at least one integrator and one coordinator",
                type: "error",
            });
            return;
        }
        setActiveStep((prev) => prev + 1);
    };

    const handleBack = () => {
        setActiveStep((prev) => prev - 1);
    };

    const getStepContent = (step) => {
        switch (step) {
            case 0:
                return (
                    <Box sx={{ mt: 3 }}>
                        <FormControl sx={{ my: 2 }} fullWidth>
                            <TextField
                                label="Program Name"
                                required
                                value={formData.name}
                                onChange={(e) =>
                                    setFormData((prev) => ({
                                        ...prev,
                                        name: e.target.value,
                                    }))
                                }
                            />
                        </FormControl>

                        <FormControl sx={{ mt: 1 }} fullWidth>
                            <TextField
                                multiline
                                minRows={2}
                                maxRows={4}
                                required
                                label="Description"
                                value={formData.description}
                                onChange={(e) =>
                                    setFormData((prev) => ({
                                        ...prev,
                                        description: e.target.value,
                                    }))
                                }
                            />
                        </FormControl>

                        <LocalizationProvider dateAdapter={AdapterDayjs}>
                            <Grid container spacing={2} mt={2}>
                                <Grid item xs={12} md={6}>
                                    <DateTimePicker
                                        label="Start Date"
                                        disablePast
                                        value={formData.startDate}
                                        onChange={(newValue) =>
                                            setFormData((prev) => ({
                                                ...prev,
                                                startDate: newValue,
                                            }))
                                        }
                                        minDateTime={currentDateTime}
                                        slotProps={{
                                            textField: {
                                                fullWidth: true,
                                                required: true,
                                            },
                                        }}
                                    />
                                </Grid>
                                <Grid item xs={12} md={6}>
                                    <DateTimePicker
                                        label="End Date"
                                        disablePast
                                        value={formData.endDate}
                                        onChange={(newValue) =>
                                            setFormData((prev) => ({
                                                ...prev,
                                                endDate: newValue,
                                            }))
                                        }
                                        minDateTime={formData.startDate}
                                        slotProps={{
                                            textField: {
                                                fullWidth: true,
                                                required: true,
                                            },
                                        }}
                                    />
                                </Grid>
                            </Grid>
                        </LocalizationProvider>
                    </Box>
                );

            case 1:
                return (
                    <Box sx={{ mt: 3 }}>
                        <Grid container spacing={3}>
                            <Grid item xs={12}>
                                <Typography variant="h6" gutterBottom>
                                    Coordinators and Integrators
                                </Typography>
                            </Grid>

                            <Grid item xs={12} md={6}>
                                <FormControl fullWidth>
                                    <Autocomplete
                                        multiple
                                        id="coordinators-select"
                                        options={coordinators}
                                        loading={isUsersLoading}
                                        getOptionLabel={(option) => option.full_name || option.email}
                                        value={formData.coordinators}
                                        onChange={(event, newValue) => {
                                            setFormData((prev) => ({
                                                ...prev,
                                                coordinators: newValue,
                                            }));
                                        }}
                                        renderTags={(value, getTagProps) =>
                                            value.map((option, index) => (
                                                <Chip
                                                    variant="outlined"
                                                    label={option.full_name || option.email}
                                                    {...getTagProps({ index })}
                                                    key={option._id}
                                                />
                                            ))
                                        }
                                        renderInput={(params) => (
                                            <TextField
                                                {...params}
                                                label="Coordinators *"
                                                placeholder="Select coordinators"
                                                helperText="Select one or more coordinators for this program"
                                            />
                                        )}
                                        renderOption={(props, option) => (
                                            <Box component="li" {...props} key={option._id}>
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
                            </Grid>

                            <Grid item xs={12} md={6}>
                                <FormControl fullWidth>
                                    <Autocomplete
                                        multiple
                                        id="integrators-select"
                                        options={integrators}
                                        loading={isIntegratorsLoading}
                                        getOptionLabel={(option) => option.name}
                                        value={formData.integrators}
                                        onChange={(event, newValue) => {
                                            setFormData((prev) => ({
                                                ...prev,
                                                integrators: newValue,
                                            }));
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
                                                label="Integrators *"
                                                placeholder="Select integrators"
                                                helperText="Select one or more integrators for this program"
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
                            </Grid>

                            {(formData.integrators.length > 0 || formData.coordinators.length > 0) && (
                                <Grid item xs={12}>
                                    <Alert severity="info">
                                        <Typography variant="body2">
                                            <strong>Selected:</strong>
                                        </Typography>
                                        {formData.coordinators.length > 0 && (
                                            <Typography variant="caption" display="block">
                                                Coordinators: {formData.coordinators.map((c) => c.full_name).join(", ")}
                                            </Typography>
                                        )}
                                        {formData.integrators.length > 0 && (
                                            <Typography variant="caption" display="block">
                                                Integrators: {formData.integrators.map((i) => i.name).join(", ")}
                                            </Typography>
                                        )}
                                    </Alert>
                                </Grid>
                            )}
                        </Grid>
                    </Box>
                );

            case 2:
                return (
                    <Box sx={{ mt: 3 }}>
                        <Typography variant="h6" gutterBottom>
                            Product & Beneficiaries
                        </Typography>

                        <FileUploadSection
                            field="fileProducts"
                            label="Products"
                            helperText="Upload a CSV file containing product data"
                            value={formData.fileProducts}
                            onChange={handleFileChange}
                        />

                        <FileUploadSection
                            field="fileBeneficiaries"
                            label="Beneficiaries"
                            helperText="Upload a CSV file containing beneficiary data"
                            value={formData.fileBeneficiaries}
                            onChange={handleFileChange}
                        />

                        {!formData.fileProducts && !formData.fileBeneficiaries && (
                            <Alert severity="info" sx={{ mt: 2 }}>
                                <Typography variant="body2">
                                    <strong>Note:</strong> You can skip file uploads for now and add them later from the
                                    program management page.
                                </Typography>
                            </Alert>
                        )}
                    </Box>
                );

            default:
                return null;
        }
    };

    const handleSubmit = async () => {
        if (!isStepValid(0)) {
            NotificationManager.notify({
                message: "Basic program information is required",
                type: "error",
            });
            return;
        }

        if (!isStepValid(1)) {
            NotificationManager.notify({
                message: "Please select at least one integrator and one coordinator",
                type: "error",
            });
            return;
        }

        const formDataToSubmit = new FormData();

        // Append basic data
        formDataToSubmit.append("name", formData.name);
        formDataToSubmit.append("description", formData.description);
        formDataToSubmit.append("startDate", formData.startDate.toISOString());
        formDataToSubmit.append("endDate", formData.endDate.toISOString());
        formDataToSubmit.append("recurrence", formData.recurrence);

        // Append integrator and coordinator IDs
        if (formData.integrators.length > 0) {
            formDataToSubmit.append("integrators", JSON.stringify(formData.integrators.map((i) => i._id)));
        }
        if (formData.coordinators.length > 0) {
            formDataToSubmit.append("coordinators", JSON.stringify(formData.coordinators.map((c) => c._id)));
        }

        // Append files if they exist (optional now)
        if (formData.fileProducts) {
            formDataToSubmit.append("fileProducts", formData.fileProducts);
        }
        if (formData.fileBeneficiaries) {
            formDataToSubmit.append("fileBeneficiaries", formData.fileBeneficiaries);
        }

        try {
            const result = await createProgram(formDataToSubmit).unwrap();

            if (result.error) {
                throw new Error(result.error);
            }
            onClose();
            NotificationManager.notify({
                message: result.message || "Program created successfully",
                type: "success",
            });
        } catch (err) {
            console.error("Submission error:", err);
            NotificationManager.notify({
                message: err.data?.message || "Error creating program",
                type: "error",
            });
        }
    };

    const StepperButtons = () => (
        <Box
            sx={{
                display: "flex",
                justifyContent: "space-between",
                mt: 4,
                pt: 3,
            }}
        >
            {activeStep !== steps.length - 1 ? (
                <Button
                    startIcon={<Save />}
                    onClick={handleSubmit}
                    variant="outlined"
                    disabled={!isStepValid(0) || !isStepValid(1) || isLoading}
                >
                    Save & Exit
                </Button>
            ) : (
                <div />
            )}

            <Box sx={{ display: "flex", gap: 2 }}>
                <Button disabled={activeStep === 0} onClick={handleBack}>
                    Back
                </Button>
                <Button
                    variant="contained"
                    onClick={activeStep === steps.length - 1 ? handleSubmit : handleNext}
                    disabled={isLoading || !isStepValid(activeStep)}
                >
                    {activeStep === steps.length - 1 ? "Create Program" : "Next"}
                </Button>
            </Box>
        </Box>
    );

    return (
        <Box
            sx={{
                height: "55vh",
                overflowY: "auto",
            }}
        >
            <Stepper activeStep={activeStep} sx={{ p: "1rem 0" }}>
                {steps.map((label) => (
                    <Step key={label}>
                        <StepLabel>
                            <Typography variant="body2">{label}</Typography>
                        </StepLabel>
                    </Step>
                ))}
            </Stepper>
            <Paper elevation={0}>
                {activeStep === steps.length ? (
                    <Box>
                        <Typography>Program created successfully!</Typography>
                        {(!formData.fileProducts || !formData.fileBeneficiaries) && (
                            <Alert severity="info" sx={{ mb: 2 }}>
                                Remember to upload any missing files from the program details page
                            </Alert>
                        )}
                        <Button onClick={() => setActiveStep(0)} sx={{ mt: 2 }}>
                            Create Another Program
                        </Button>
                    </Box>
                ) : (
                    <Box>
                        {getStepContent(activeStep)}
                        <StepperButtons />
                    </Box>
                )}
            </Paper>
        </Box>
    );
};

export default CreateProgram;
