import { useState, useCallback } from "react";
import { useRouter } from "next/router";
import {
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
    Alert,
    IconButton,
    Tooltip,
} from "@mui/material";
import { Save } from "@mui/icons-material";
import { DateTimePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { HelpCircle, Upload } from "lucide-react";
import dayjs from "dayjs";
import { useCreateProgramMutation } from "../../lib/features/program/programSlice";
import NotificationManager from "../../lib/NotificationManager";

const CreateProgram = () => {
    const router = useRouter();
    const currentDateTime = dayjs();
    const [createProgram, { isLoading }] = useCreateProgramMutation();

    const [activeStep, setActiveStep] = useState(0);
    const [formData, setFormData] = useState({
        name: "",
        description: "",
        recurrence: {
            startDate: currentDateTime.add(2, "minute"),
            endDate: currentDateTime.add(1, "hour"),
            frequency: "none",
        },
        integrators: { file: null },
        coordinators: { file: null },
        product: { file: null },
        beneficiaries: { file: null },
    });

    const steps = [
        "Basic Information",
        "Integrators & Coordinators",
        "Product & Beneficiaries",
    ];

    const isBasicInfoValid = useCallback(() => {
        return (
            formData.name &&
            formData.description &&
            dayjs(formData.recurrence.startDate).isAfter(
                currentDateTime,
                "minute"
            ) &&
            dayjs(formData.recurrence.endDate).isAfter(
                formData.recurrence.startDate,
                "hour"
            )
        );
    }, [
        formData.name,
        formData.description,
        formData.recurrence.startDate,
        formData.recurrence.endDate,
        currentDateTime,
    ]);

    const handleNext = () => {
        if (activeStep === 0 && !isBasicInfoValid()) {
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

    const FileUploadSection = ({ field, label, helperText }) => (
        <Box marginTop="1rem">
            <Box
                sx={{ display: "flex", alignItems: "center", gap: 0.5, mb: 1 }}
            >
                <Typography variant="subtitle2">{label}</Typography>
                <Tooltip title={helperText}>
                    <IconButton size="small">
                        <HelpCircle className="w-4 h-4" />
                    </IconButton>
                </Tooltip>
            </Box>

            <Paper
                elevation={0}
                sx={{
                    p: 3,
                    mb: 3,
                    border: "1px dashed #aaa",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    textAlign: "center",
                    backgroundColor: "#fafafa",
                    borderRadius: "8px",
                }}
            >
                <Typography variant="body2" color="textSecondary">
                    Drag & drop a file here, or
                </Typography>
                <input
                    type="file"
                    accept=".csv,.xlsx"
                    onChange={(e) => {
                        const file = e.target.files[0];
                        if (file) {
                            setFormData((prev) => ({
                                ...prev,
                                [field]: { file },
                            }));
                        }
                    }}
                    id={`${field}-upload`}
                    style={{ display: "none" }}
                />
                <label htmlFor={`${field}-upload`}>
                    <Button
                        variant="outlined"
                        color="primary"
                        component="span"
                        sx={{ mt: 1 }}
                    >
                        <Upload style={{ marginRight: 8 }} /> Choose File
                    </Button>
                </label>
                {formData[field].file && (
                    <Typography
                        variant="body2"
                        color="textSecondary"
                        sx={{ mt: 1 }}
                    >
                        Selected file:{" "}
                        <strong>{formData[field].file.name}</strong>
                    </Typography>
                )}
            </Paper>
        </Box>
    );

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
                                        value={formData.recurrence.startDate}
                                        onChange={(newValue) =>
                                            setFormData((prev) => ({
                                                ...prev,
                                                recurrence: {
                                                    ...prev.recurrence,
                                                    startDate: newValue,
                                                },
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
                                        value={formData.recurrence.endDate}
                                        onChange={(newValue) =>
                                            setFormData((prev) => ({
                                                ...prev,
                                                recurrence: {
                                                    ...prev.recurrence,
                                                    endDate: newValue,
                                                },
                                            }))
                                        }
                                        minDateTime={
                                            formData.recurrence.startDate
                                        }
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
                                            value={
                                                formData.recurrence.frequency
                                            }
                                            onChange={(e) =>
                                                setFormData((prev) => ({
                                                    ...prev,
                                                    recurrence: {
                                                        ...prev.recurrence,
                                                        frequency:
                                                            e.target.value,
                                                    },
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
                            field="integrators"
                            label="Integrators"
                            helperText="Upload a CSV file containing integrator data"
                        />
                        <Divider />
                        <FileUploadSection
                            field="coordinators"
                            label="Coordinators"
                            helperText="Upload a CSV file containing coordinator data"
                        />
                    </Box>
                );

            case 2:
                return (
                    <Box>
                        <FileUploadSection
                            field="product"
                            label="Product"
                            helperText="Upload a CSV file containing product data"
                        />
                        <Divider />
                        <FileUploadSection
                            field="beneficiaries"
                            label="Beneficiaries"
                            helperText="Upload a CSV file containing beneficiary data"
                        />
                    </Box>
                );

            default:
                return null;
        }
    };

    const handleSubmit = async () => {
        if (!isBasicInfoValid()) {
            NotificationManager.notify({
                message: "Basic program information is required",
                type: "error",
            });
            return;
        }

        const formDataToSubmit = new FormData();
        formDataToSubmit.append("name", formData.name);
        formDataToSubmit.append("description", formData.description);
        formDataToSubmit.append("startDate", formData.recurrence.startDate);
        formDataToSubmit.append("endDate", formData.recurrence.endDate);
        formDataToSubmit.append("frequency", formData.recurrence.frequency);

        // Append any uploaded files
        Object.entries({
            integratorsFile: formData.integrators.file,
            coordinatorsFile: formData.coordinators.file,
            productFile: formData.product.file,
            beneficiariesFile: formData.beneficiaries.file,
        }).forEach(([key, file]) => {
            if (file) formDataToSubmit.append(key, file);
        });

        try {
            await createProgram(formDataToSubmit).unwrap();
            NotificationManager.notify({
                message: "Program created successfully",
                type: "success",
            });
            router.push("/admin/programs");
        } catch (err) {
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
                    disabled={!isBasicInfoValid() || isLoading}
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
                    disabled={
                        isLoading || (activeStep === 0 && !isBasicInfoValid())
                    }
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
            {/* <Divider sx={{py:1}} /> */}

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
