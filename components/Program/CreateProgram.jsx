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
  Stack,
} from "@mui/material";

import { LocalizationProvider, DateTimePicker } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { Upload, HelpCircle } from "lucide-react";

const ProgramCreationStepper = () => {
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

  const isStepValid = (step) => {
    switch (step) {
      case 0:
        return (
          formData.name &&
          formData.description &&
          formData.recurrence.startDate &&
          formData.recurrence.endDate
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
            <FormControl
              sx={{ margin: "0.5em 0" }}
              fullWidth
              variant="outlined"
            >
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

            <FormControl
              sx={{ margin: "0.5em 0" }}
              fullWidth
              variant="outlined"
            >
              <TextField
                // disabled={isLoading}
                // size="small"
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
            <FormControl>
              <Typography
                variant="subtitle1"
                className="mb-3"
                sx={{ margin: "10px 0" }}
              >
                Program Schedule
              </Typography>
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <Grid container spacing={2}>
                  <Grid item xs={12} md={6}>
                    <FormControl fullWidth variant="outlined">
                      <DateTimePicker
                        label="Start Date"
                        value={formData.recurrence.startDate}
                        onChange={(newValue) =>
                          setFormData({
                            ...formData,
                            recurrence: {
                              ...formData.recurrence,
                              startDate: newValue,
                            },
                          })
                        }
                        className="w-full"
                      />
                    </FormControl>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <FormControl fullWidth variant="outlined">
                      <DateTimePicker
                        label="End Date"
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
                        className="w-full"
                      />
                    </FormControl>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <FormControl fullWidth variant="outlined">
                      <InputLabel>Recurrence</InputLabel>
                      <Select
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
                  {/* <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Frequency (e.g., 'Every Monday', 'First Sunday of each month')"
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
                    />
                  </Grid> */}
                </Grid>
              </LocalizationProvider>
            </FormControl>
          </Box>
        );

      case 1:
        return (
          <Box className="space-y-6">
            <FileUploadSection
              field="integrators"
              label="Integrators"
              helperText="Enter integrator information or upload a CSV file containing the data"
            />
            <Divider className="my-4" />
            <FileUploadSection
              field="coordinators"
              label="Coordinators"
              helperText="Enter coordinator information or upload a CSV file containing the data"
            />
          </Box>
        );

      case 2:
        return (
          <Box className="space-y-6">
            <FileUploadSection
              field="product"
              label="Product"
              helperText="Enter product information or upload a CSV file containing the data"
            />
            <Divider className="my-4" />
            <FileUploadSection
              field="beneficiaries"
              label="Beneficiaries"
              helperText="Enter beneficiary information or upload a CSV file containing the data"
            />
          </Box>
        );
      default:
        return "Unknown step";
    }
  };

  const handleSubmit = () => {
    // Handle form submission here
    console.log(formData);
  };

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
        <Divider sx={{ margin: "0.5rem 0" }} />

        {activeStep === steps.length ? (
          <Box className="text-center">
            <Typography className="mb-4">
              Program created successfully!
            </Typography>
            <Button onClick={() => setActiveStep(0)} className="mt-2">
              Create Another Program
            </Button>
          </Box>
        ) : (
          <>
            {getStepContent(activeStep)}
            <Box
              className="mt-8 flex justify-between"
              sx={{ marginTop: "2rem" }}
            >
              <Button disabled={activeStep === 0} onClick={handleBack}>
                Back
              </Button>
              <Button
                variant="contained"
                onClick={
                  activeStep === steps.length - 1 ? handleSubmit : handleNext
                }
                disabled={!isStepValid(activeStep)}
              >
                {activeStep === steps.length - 1 ? "Submit" : "Next"}
              </Button>
            </Box>
          </>
        )}
      </Paper>
    </Box>
  );
};

export default ProgramCreationStepper;
