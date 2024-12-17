import React, { useState } from "react";
import {
  Box,
  Stepper,
  Step,
  StepLabel,
  Button,
  Typography,
  Paper,
  TextField,
  FormControl,
  Grid,
  Divider,
  IconButton,
  Tooltip,
  InputLabel,
  Select,
  MenuItem,
  Alert,
} from "@mui/material";

import { LocalizationProvider, DateTimePicker } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { Upload, HelpCircle } from "lucide-react";
import { Save } from "@mui/icons-material";
import NotificationManager from "../../lib/NotificationManager";
import AuthenticationManager from "../../lib/AuthenticationManager";

import dayjs from "dayjs";

const ProgramCreationStepper = () => {
  const currentDateTime = dayjs(); // Get the current date and time

  const [activeStep, setActiveStep] = useState(0);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    recurrence: {
      startDate: null,
      endDate: null,
      frequency: "",
    },
    integrators: {
      text: "",
      file: null,
    },
    coordinators: {
      text: "",
      file: null,
    },
    product: {
      text: "",
      file: null,
    },
    beneficiaries: {
      text: "",
      file: null,
    },
  });

  // Add state for tracking what's been uploaded
  const [uploadStatus, setUploadStatus] = useState({
    integrators: false,
    coordinators: false,
    product: false,
    beneficiaries: false,
  });

  // Modify isStepValid to only require basic information

  const isStepValid = (step) => {
    const isStartDateValid =
      formData.recurrence.startDate &&
      dayjs(formData.recurrence.startDate).isAfter(currentDateTime, "minute");

    const isEndDateValid =
      formData.recurrence.endDate &&
      formData.recurrence.startDate &&
      dayjs(formData.recurrence.endDate).isAfter(
        formData.recurrence.startDate,
        "hour"
      );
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
          (formData.integrators.text || formData.integrators.file) &&
          (formData.coordinators.text || formData.coordinators.file)
        );
      case 2:
        return (
          (formData.product.text || formData.product.file) &&
          (formData.beneficiaries.text || formData.beneficiaries.file)
        );
      default:
        return true;
    }
  };

  const steps = [
    "Basic Information",
    "Integrators & Coordinators",
    "Product & Beneficiaries",
  ];

  const handleNext = () => {
    setActiveStep((prevStep) => prevStep + 1);
  };

  const handleBack = () => {
    setActiveStep((prevStep) => prevStep - 1);
  };

  const handleFileUpload = (field) => (event) => {
    const file = event.target.files[0];
    if (file) {
      setFormData((prev) => ({
        ...prev,
        [field]: {
          ...prev[field],
          file: file,
        },
      }));
    }
  };

  const handleTextChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: {
        ...prev[field],
        text: value,
      },
    }));
  };

  const FileUploadSection = ({ field, label, helperText }) => (
    <Box marginTop={"1rem"}>
      <Box
        className="flex items-center gap-2 mb-2"
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 0.5,
          marginBottom: 1,
        }}
      >
        <Typography variant="subtitle2">{label}</Typography>
        <Tooltip title={helperText}>
          <IconButton size="small">
            <HelpCircle className="w-4 h-4" />
          </IconButton>
        </Tooltip>
      </Box>
      {/* <TextField
        fullWidth
        placeholder={`Enter ${label.toLowerCase()} information`}
        value={formData[field].text}
        onChange={(e) => handleTextChange(field, e.target.value)}
        className="mb-2"
        sx={{ mb: 2 }}
      /> */}
      <Paper
        className="p-4 border-2 border-dashed border-gray-300"
        sx={{
          padding: 3,
          marginBottom: 3,
          border: "1px dashed #ddd",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          backgroundColor: "#fafafa",
          borderRadius: "8px",
        }}
      >
        {/* <Box className="text-center space-y-2">
          <Typography variant="body2">Or upload a CSV file</Typography>
          <Upload className="mx-auto h-8 w-8 text-gray-400" />
          <input
            type="file"
            accept=".csv,.xlsx"
            onChange={handleFileUpload(field)}
            id={`${field}-upload`}
          />
          <label htmlFor={`${field}-upload`}>
            <Button
              variant="outlined"
              component="span"
              size="small"
            >
              Choose File
            </Button>
          </label>
          {formData[field].file && (
            <Typography className="text-sm text-gray-500">
              {formData[field].file.name}
            </Typography>
          )}
        </Box> */}

        <Typography variant="body2" color="textSecondary">
          Drag & drop a file here, or
        </Typography>
        <input
          type="file"
          accept=".csv,.xlsx"
          onChange={handleFileUpload(field)}
          id={`${field}-upload`}
          style={{ display: "none" }}
          required
        />
        <label htmlFor={`${field}-upload`}>
          <Button
            variant="outlined"
            color="primary"
            component="span"
            sx={{ marginTop: 1 }}
          >
            <Upload style={{ marginRight: 8 }} /> Choose File
          </Button>
        </label>
        {formData[field].file && (
          <Typography
            variant="body2"
            color="textSecondary"
            sx={{ marginTop: 1 }}
          >
            Selected file: <strong>{formData[field].file.name}</strong>
          </Typography>
        )}
      </Paper>
    </Box>
  );

  const getStepContent = (step) => {
    switch (step) {
      case 0:
        return (
          <Box component="div" sx={{ marginTop: "1rem" }}>
            <FormControl sx={{ margin: "1rem 0" }} fullWidth variant="outlined">
              <TextField
                id="name"
                // disabled={isLoading}
                // error={Boolean(errors?.name)}
                label="Program Name"
                required
                name="name"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
              />
            </FormControl>

            <FormControl sx={{ margin: "1rem 0" }} fullWidth variant="outlined">
              <TextField
                multiline
                minRows={2}
                maxRows={4}
                id="description"
                name="description"
                required
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                label="Description"
                // error={Boolean(errors?.description)}
              />
            </FormControl>
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <Grid container spacing={2} sx={{ marginTop: "0rem" }}>
                <Grid item xs={12} md={4}>
                  <FormControl fullWidth>
                    <DateTimePicker
                      fullWidth
                      label="Start Date"
                      disablePast
                      value={formData.recurrence.startDate}
                      defaultValue={currentDateTime}
                      onChange={(newValue) =>
                        setFormData({
                          ...formData,
                          recurrence: {
                            ...formData.recurrence,
                            startDate: newValue,
                          },
                        })
                      }
                      minDateTime={currentDateTime}
                    />
                  </FormControl>
                </Grid>
                <Grid item xs={12} md={4}>
                  <FormControl fullWidth required>
                    <DateTimePicker
                      fullWidth
                      label="End Date"
                      disablePast
                      value={formData.recurrence.endDate}
                      onChange={(newValue) =>
                        setFormData({
                          ...formData,
                          recurrence: {
                            ...formData.recurrence,
                            endDate: newValue,
                          },
                        })
                      }
                      minDateTime={formData.recurrence.startDate}
                    />
                  </FormControl>
                </Grid>
                <Grid item xs={12} md={4}>
                  <FormControl fullWidth>
                    <InputLabel id="recurrence-select-label" variant="outlined">
                      Recurrence
                    </InputLabel>
                    <Select
                      labelId="recurrence-select-label"
                      label="Recurrence"
                      value={formData.recurrence.frequency}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          recurrence: {
                            ...formData.recurrence,
                            frequency: e.target.value,
                          },
                        })
                      }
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
          </Box>
        );

      case 1:
        return (
          <Box className="space-y-6">
            <FileUploadSection
              field="integrators"
              label="Integrators"
              helperText="Upload a CSV file containing the data"
            />
            <Divider className="my-4" />
            <FileUploadSection
              field="coordinators"
              label="Coordinators"
              helperText="Upload a CSV file containing the data"
            />
          </Box>
        );

      case 2:
        return (
          <Box className="space-y-6">
            <FileUploadSection
              field="product"
              label="Product"
              helperText="Upload a CSV file containing the data"
            />
            <Divider className="my-4" />
            <FileUploadSection
              field="beneficiaries"
              label="Beneficiaries"
              helperText="Upload a CSV file containing the data"
            />
          </Box>
        );
      default:
        return "Unknown step";
    }
  };

  const handleSaveAndExit = async () => {
    // Save current progress

    const programData = {
      ...formData,
      status: "draft",
      completedSteps: activeStep,
      pendingUploads: Object.entries(uploadStatus)
        .filter(([key, status]) => !status)
        .map(([key]) => key),
    };
    console.log({ programData });

    try {
      // API call to save program
      const response = await fetch(`${defaultConfig.mainApi}/programs`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "auth-token": AuthenticationManager.getUserToken(),
        },
        body: JSON.stringify(programData),
      });

      if (response.ok) {
        NotificationManager.notify({
          message:
            "Program saved successfully. You can complete remaining steps later.",
          type: "success",
        });
        router.push("/admin/programs");
      }
    } catch (error) {
      NotificationManager.notify({
        message: "Error saving program",
        type: "error",
      });
    }
  };

  const MissingFilesAlert = () => {
    let missingFiles = [];

    if (activeStep === 1) {
      // Show alerts only for Step 1 files
      if (!formData.integrators.file) missingFiles.push("Integrators");
      if (!formData.coordinators.file) missingFiles.push("Coordinators");
    } else if (activeStep === 2) {
      // Show alerts only for Step 2 files
      if (!formData.product.file) missingFiles.push("Product");
      if (!formData.beneficiaries.file) missingFiles.push("Beneficiaries");
    }

    // If no files are missing, do not render the alert
    if (missingFiles.length === 0) return null;

    return (
      <Alert severity="info" sx={{ mb: 2 }}>
        Please upload
        <span style={{ color: "red" }}> {missingFiles[0]}</span>
        {missingFiles.length > 1 && (
          <span>
            {" "}and <span style={{ color: "red" }}>{missingFiles.slice(1).join(", ")}</span>
          </span>
        )}{" "}
        {missingFiles.length > 1 ? "files" : "file"} to proceed.
    </Alert>    
    );
  };

  const handleSubmit = async () => {
    const formDataToSubmit = new FormData();

    // Add basic program info
    formDataToSubmit.append("name", formData.name);
    formDataToSubmit.append("description", formData.description);
    formDataToSubmit.append("startDate", formData.recurrence.startDate);
    formDataToSubmit.append("endDate", formData.recurrence.endDate);
    formDataToSubmit.append("frequency", formData.recurrence.frequency);

    // Add files if they exist
    if (formData.integrators.file) {
      formDataToSubmit.append("integratorsFile", formData.integrators.file);
    }
    if (formData.coordinators.file) {
      formDataToSubmit.append("coordinatorsFile", formData.coordinators.file);
    }
    if (formData.product.file) {
      formDataToSubmit.append("productFile", formData.product.file);
    }
    if (formData.beneficiaries.file) {
      formDataToSubmit.append("beneficiariesFile", formData.beneficiaries.file);
    }

    try {
      const response = await fetch(`${defaultConfig.mainApi}/programs`, {
        method: "POST",
        headers: {
          "auth-token": AuthenticationManager.getUserToken(),
        },
        body: formDataToSubmit,
      });

      if (response.ok) {
        NotificationManager.notify({
          message: "Program created successfully",
          type: "success",
        });
        router.push("/admin/programs");
      } else {
        throw new Error("Failed to create program");
      }
    } catch (error) {
      NotificationManager.notify({
        message: "Error creating program",
        type: "error",
      });
    }
  };

  // Update the stepper buttons section
  const StepperButtons = () => (
    <Box
      sx={{
        display: "flex",
        justifyContent: "space-between",
        mt: 4,
        borderTop: "1px solid",
        borderColor: "divider",
        pt: 3,
      }}
    >
      {activeStep !== steps.length - 1 ? (
        <Button
          startIcon={<Save />}
          onClick={handleSaveAndExit}
          variant="outlined"
          color="primary"
          disabled={activeStep === 0 && !isStepValid(0)}
        >
          Create & Exit
        </Button>
      ) : (
        <div></div>
      )}

      <Box sx={{ display: "flex", gap: 2 }}>
        <Button disabled={activeStep === 0} onClick={handleBack}>
          Back
        </Button>
        <Button
          variant="contained"
          onClick={activeStep === steps.length - 1 ? handleSubmit : handleNext}
          disabled={!isStepValid(activeStep)}
        >
          {activeStep === steps.length - 1 ? "Create Program" : "Next"}
        </Button>
      </Box>
    </Box>
  );

  return (
    <Box className="w-full max-w-4xl mx-auto" sx={{ marginTop: "1rem" }}>
      <Stepper activeStep={activeStep} style={{ padding: "1rem 0" }}>
        {steps.map((label) => (
          <Step key={label}>
            <StepLabel>{label}</StepLabel>
          </Step>
        ))}
      </Stepper>

      <Paper className="mt-6 p-6" elevation={0}>
        {/* Show info alert if files are missing */}
        {(activeStep === 1 || activeStep === 2) && <MissingFilesAlert />}
        <Divider sx={{ margin: "0.5rem 0" }} />

        {activeStep === steps.length ? (
          <Box className="text-center">
            <Typography className="mb-4">
              Program created successfully!
            </Typography>
            {/* Check for any missing files before showing the alert */}
            {(!formData.integrators.file ||
              !formData.coordinators.file ||
              !formData.product.file ||
              !formData.beneficiaries.file) && (
              <Alert severity="info" sx={{ mb: 2 }}>
                Remember to upload the remaining files by visiting the program
                details page.
              </Alert>
            )}
            <Button onClick={() => setActiveStep(0)} className="mt-2">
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

export default ProgramCreationStepper;
