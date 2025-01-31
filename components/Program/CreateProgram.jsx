import { Save } from "@mui/icons-material";
import {
    Alert,
    Box,
    Button,
    Divider,
    FormControl,
    Grid,
    InputLabel,
    MenuItem,
    Paper,
    Select,
    Step,
    StepLabel,
    Stepper,
    TextField,
    Typography,
} from "@mui/material";
import { DateTimePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import { useRouter } from "next/router";
import { useCallback, useState } from "react";
import { useCreateProgramMutation } from "../../lib/features/program/programSlice";
import NotificationManager from "../../lib/NotificationManager";
import FileUploadSection from "../FileUpload/FileUploadSection";

export const CreateProgram = () => {
    const router = useRouter();
    const currentDateTime = dayjs();
    const [createProgram, { error, isLoading }] = useCreateProgramMutation();

    const [activeStep, setActiveStep] = useState(0);
    const [formData, setFormData] = useState({
        name: "",
        description: "",
        startDate: currentDateTime.add(2, "minute"),
        endDate: currentDateTime.add(1, "hour"),
        recurrence: "none",
        fileIntegrators: { file: null },
        fileCoordinators: { file: null },
        fileProducts: { file: null },
        fileBeneficiaries: { file: null },
    });

    const steps = [
        "Basic Information",
        "Integrators & Coordinators",
        "Product & Beneficiaries",
    ];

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

        // Update form data based on field type
        setFormData((prev) => {
            const fileField = {
                fileIntegrators:
                    field === "integratorsFile"
                        ? { file }
                        : prev.fileIntegrators,
                fileCoordinators:
                    field === "coordinatorsFile"
                        ? { file }
                        : prev.fileCoordinators,
                fileProducts:
                    field === "productsFile" ? { file } : prev.fileProducts,
                fileBeneficiaries:
                    field === "beneficiariesFile"
                        ? { file }
                        : prev.fileBeneficiaries,
            };

            return {
                ...prev,
                ...fileField,
            };
        });
    }, []);

    const isStepValid = (step) => {
        const isStartDateValid =
            formData.startDate &&
            dayjs(formData.startDate).isAfter(currentDateTime, "minute");

        const isEndDateValid =
            formData.endDate &&
            formData.startDate &&
            dayjs(formData.endDate).isAfter(formData.startDate, "hour");

        switch (step) {
            case 0:
                return (
                    formData.name &&
                    formData.description &&
                    isStartDateValid &&
                    isEndDateValid
                );
            case 1:
                return (
                    formData.fileIntegrators.file &&
                    formData.fileCoordinators.file
                );
            case 2:
                return (
                    formData.fileProducts.file &&
                    formData.fileBeneficiaries.file
                );
            default:
                return true;
        }
    };

    const handleNext = () => {
        if (activeStep === 0 && !isStepValid()) {
            NotificationManager.notify({
                message: "Please complete all required basic information",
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
                    <Box sx={{ mt: "1rem" }}>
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
                                <Grid item xs={12} md={4}>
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
                                <Grid item xs={12} md={4}>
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
                                <Grid item xs={12} md={4}>
                                    <FormControl fullWidth>
                                        <InputLabel>Recurrence</InputLabel>
                                        <Select
                                            label="Recurrence"
                                            value={formData.recurrence}
                                            onChange={(e) =>
                                                setFormData((prev) => ({
                                                    ...prev,
                                                    recurrence: e.target.value,
                                                }))
                                            }
                                        >
                                            <MenuItem value="none">
                                                None
                                            </MenuItem>
                                            <MenuItem value="daily">
                                                Daily
                                            </MenuItem>
                                            <MenuItem value="weekly">
                                                Weekly
                                            </MenuItem>
                                            <MenuItem value="monthly">
                                                Monthly
                                            </MenuItem>
                                            <MenuItem value="yearly">
                                                Yearly
                                            </MenuItem>
                                        </Select>
                                    </FormControl>
                                </Grid>
                            </Grid>
                        </LocalizationProvider>
                    </Box>
                );

            case 1:
                return (
                    <Box>
                        <FileUploadSection
                            field="integratorsFile"
                            label="Integrators"
                            helperText="Upload a CSV file containing integrator data"
                            value={formData.fileIntegrators.file}
                            onChange={handleFileChange}
                        />
                        <Divider />

                        <FileUploadSection
                            field="coordinatorsFile"
                            label="Coordinators"
                            helperText="Upload a CSV file containing coordinator data"
                            value={formData.fileCoordinators.file}
                            onChange={handleFileChange}
                        />
                    </Box>
                );

            case 2:
                return (
                    <Box>
                        <FileUploadSection
                            field="productsFile"
                            label="Products"
                            helperText="Upload a CSV file containing product data"
                            value={formData.fileProducts.file}
                            onChange={handleFileChange}
                        />
                        <Divider />

                        <FileUploadSection
                            field="beneficiariesFile"
                            label="Beneficiaries"
                            helperText="Upload a CSV file containing beneficiary data"
                            value={formData.fileBeneficiaries.file}
                            onChange={handleFileChange}
                        />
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

        const formDataToSubmit = new FormData();

        // Append basic data
        formDataToSubmit.append("name", formData.name);
        formDataToSubmit.append("description", formData.description);
        formDataToSubmit.append("startDate", formData.startDate.toISOString());
        formDataToSubmit.append("endDate", formData.endDate.toISOString());
        formDataToSubmit.append("recurrence", formData.recurrence);

        // Append files if they exist
        if (formData.fileIntegrators.file) {
            formDataToSubmit.append(
                "fileIntegrators",
                formData.fileIntegrators.file
            );
        }
        if (formData.fileCoordinators.file) {
            formDataToSubmit.append(
                "fileCoordinators",
                formData.fileCoordinators.file
            );
        }
        if (formData.fileProducts.file) {
            formDataToSubmit.append("fileProducts", formData.fileProducts.file);
        }
        if (formData.fileBeneficiaries.file) {
            formDataToSubmit.append(
                "fileBeneficiaries",
                formData.fileBeneficiaries.file
            );
        }

        try {
            const result = await createProgram(formDataToSubmit).unwrap();

            if (result.error) {
                throw new Error(result.error);
            }

            NotificationManager.notify({
                message: result.message || "Program created successfully",
                type: "success",
            });
            router.push("/admin/programs");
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
                    disabled={!isStepValid(activeStep) || isLoading}
                    // disabled={(activeStep === 0 && !isStepValid(0))}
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
                    onClick={
                        activeStep === steps.length - 1
                            ? handleSubmit
                            : handleNext
                    }
                    disabled={isLoading || !isStepValid(activeStep)}
                >
                    {activeStep === steps.length - 1
                        ? "Create Program"
                        : "Next"}
                </Button>
            </Box>
        </Box>
    );

    return (
        <Box sx={{ mt: "1rem" }}>
            <Stepper activeStep={activeStep} sx={{ p: "1rem 0" }}>
                {steps.map((label) => (
                    <Step key={label}>
                        <StepLabel>{label}</StepLabel>
                    </Step>
                ))}
            </Stepper>
            <Paper elevation={0}>
                {activeStep === steps.length ? (
                    <Box>
                        <Typography>Program created successfully!</Typography>
                        {Object.values(formData).some(
                            (field) => field?.file === null
                        ) && (
                            <Alert severity="info" sx={{ mb: 2 }}>
                                Remember to upload any missing files from the
                                program details page
                            </Alert>
                        )}
                        <Button onClick={() => setActiveStep(0)} sx={{ mt: 2 }}>
                            Create Another Program
                        </Button>
                    </Box>
                ) : (
                    <>
                        {getStepContent(activeStep)}
                        <StepperButtons />
                    </>
                )}
            </Paper>
        </Box>
    );
};

export default CreateProgram;
