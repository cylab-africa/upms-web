import React, { useState, useEffect } from "react";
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
  Chip,
  Autocomplete,
  Alert,
  InputLabel,
  Select,
  MenuItem,
} from "@mui/material";
import { LocalizationProvider, DateTimePicker } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { Save, Upload } from "@mui/icons-material";
import NotificationManager from "../../lib/NotificationManager";
import { defaultConfig } from "../../config/default";
import AuthenticationManager from "../../lib/AuthenticationManager";
import dayjs from "dayjs";
import { useRouter } from "next/router";

const ProgramCreationStepper = () => {
  const router = useRouter();
  const currentDateTime = dayjs();
  const [activeStep, setActiveStep] = useState(0);
  const [integratorsData, setIntegratorsData] = useState([]);
  const [coordinatorsData, setCoordinatorsData] = useState([]);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    recurrence: {
      startDate: null,
      endDate: null,
      frequency: "",
    },
    integrators: [],
    coordinators: [],
    beneficiaries: {
      file: null,
      searchSelected: [],
    },
  });

  const steps = ["Basic Information", "Organizers & Beneficiaries"];

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [integratorsRes, coordinatorsRes] = await Promise.all([
          fetch(`${defaultConfig.mainApi}/integrators`, {
            headers: {
              "auth-token": AuthenticationManager.getUserToken(),
            },
          }),
          fetch(`${defaultConfig.mainApi}/coordinators`, {
            headers: {
              "auth-token": AuthenticationManager.getUserToken(),
            },
          }),
        ]);

        const integrators = await integratorsRes.json();
        const coordinators = await coordinatorsRes.json();

        setIntegratorsData(integrators.data || []);
        setCoordinatorsData(coordinators.data || []);
      } catch (error) {
        NotificationManager.notify({
          message: "Error fetching data",
          type: "error",
        });
      }
    };

    // fetchData();
  }, []);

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
          formData.integrators.length > 0 &&
          formData.coordinators.length > 0 &&
          (formData.beneficiaries.file ||
            formData.beneficiaries.searchSelected.length > 0)
        );
      default:
        return true;
    }
  };

  const handleInputChange = (field) => (event) => {
    const value = event.target.value;
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };
  

  const BasicInfoStep = () => (
    <Box component="div" sx={{ marginTop: "1rem" }}>
      <FormControl sx={{ margin: "1rem 0" }} fullWidth variant="outlined">
        <TextField
          label="Program Name"
          required
          name="name"
          value={formData.name}
          // onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          onChange={handleInputChange("name")}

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
          onChange={handleInputChange("description")} 
          label="Description"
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
              <InputLabel>Recurrence</InputLabel>
              <Select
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

  const TeamAndBeneficiariesStep = () => (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 3, mt: 2 }}>
      <Typography variant="h6" gutterBottom>
        Team Assignment
      </Typography>

      <FormControl fullWidth>
        <Autocomplete
          multiple
          options={integratorsData}
          getOptionLabel={(option) => option.name}
          value={formData.integrators}
          onChange={(_, newValue) => {
            setFormData((prev) => ({
              ...prev,
              integrators: newValue,
            }));
          }}
          renderInput={(params) => (
            <TextField
              {...params}
              label="Select Integrators"
              placeholder="Search integrators..."
            />
          )}
          renderTags={(value, getTagProps) =>
            value.map((option, index) => (
              <Chip
                key={index}
                label={option.name}
                {...getTagProps({ index })}
                color="primary"
                variant="outlined"
              />
            ))
          }
        />
      </FormControl>

      <FormControl fullWidth>
        <Autocomplete
          multiple
          options={coordinatorsData}
          getOptionLabel={(option) => `${option.full_name} (${option.email})`}
          value={formData.coordinators}
          onChange={(_, newValue) => {
            setFormData((prev) => ({
              ...prev,
              coordinators: newValue,
            }));
          }}
          renderInput={(params) => (
            <TextField
              {...params}
              label="Select Coordinators"
              placeholder="Search coordinators..."
            />
          )}
          renderTags={(value, getTagProps) =>
            value.map((option, index) => (
              <Chip
                key={index}
                label={option.full_name}
                {...getTagProps({ index })}
                color="primary"
                variant="outlined"
              />
            ))
          }
        />
      </FormControl>

      <Divider sx={{ my: 2 }} />

      <Typography variant="h6" gutterBottom>
        Beneficiaries
      </Typography>

      <Paper
        sx={{
          p: 3,
          border: "1px dashed",
          borderColor: "divider",
          textAlign: "center",
        }}
      >
        <Typography variant="subtitle1" gutterBottom>
          Upload Beneficiaries File
        </Typography>
        <input
          type="file"
          accept=".csv,.xlsx"
          onChange={(e) => {
            setFormData((prev) => ({
              ...prev,
              beneficiaries: {
                ...prev.beneficiaries,
                file: e.target.files[0],
              },
            }));
          }}
          style={{ display: "none" }}
          id="beneficiaries-file"
        />
        <label htmlFor="beneficiaries-file">
          <Button variant="outlined" component="span" startIcon={<Upload />}>
            Choose File
          </Button>
        </label>
        {formData.beneficiaries.file && (
          <Typography variant="body2" sx={{ mt: 1 }}>
            Selected: {formData.beneficiaries.file.name}
          </Typography>
        )}
      </Paper>

      <Divider>OR</Divider>

      <FormControl fullWidth>
        <Autocomplete
          multiple
          options={[]} // You'll need to implement beneficiary search API
          getOptionLabel={(option) => `${option.name} (${option.email})`}
          value={formData.beneficiaries.searchSelected}
          onChange={(_, newValue) => {
            setFormData((prev) => ({
              ...prev,
              beneficiaries: {
                ...prev.beneficiaries,
                searchSelected: newValue,
              },
            }));
          }}
          renderInput={(params) => (
            <TextField
              {...params}
              label="Search and Add Beneficiaries"
              placeholder="Search by name or email..."
            />
          )}
        />
      </FormControl>
    </Box>
  );

  const getStepContent = (step) => {
    switch (step) {
      case 0:
        return <BasicInfoStep />;
      case 1:
        return <TeamAndBeneficiariesStep />;
      default:
        return "Unknown step";
    }
  };

  const handleNext = () => {
    setActiveStep((prevStep) => prevStep + 1);
  };

  const handleBack = () => {
    setActiveStep((prevStep) => prevStep - 1);
  };

  const handleSaveAndExit = async () => {
    const formDataToSubmit = new FormData();

    // Add basic program info
    formDataToSubmit.append("name", formData.name);
    formDataToSubmit.append("description", formData.description);
    formDataToSubmit.append("startDate", formData.recurrence.startDate);
    formDataToSubmit.append("endDate", formData.recurrence.endDate);
    formDataToSubmit.append("frequency", formData.recurrence.frequency);

    // Add selected integrators and coordinators
    formDataToSubmit.append(
      "integrators",
      JSON.stringify(formData.integrators)
    );
    formDataToSubmit.append(
      "coordinators",
      JSON.stringify(formData.coordinators)
    );

    // Add beneficiaries file if exists
    if (formData.beneficiaries.file) {
      formDataToSubmit.append("beneficiariesFile", formData.beneficiaries.file);
    }

    // Add selected beneficiaries if any
    if (formData.beneficiaries.searchSelected.length > 0) {
      formDataToSubmit.append(
        "selectedBeneficiaries",
        JSON.stringify(formData.beneficiaries.searchSelected)
      );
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
          message: "Program saved successfully",
          type: "success",
        });
        router.push("/admin/programs");
      } else {
        throw new Error("Failed to save program");
      }
    } catch (error) {
      NotificationManager.notify({
        message: "Error saving program",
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
          Save & Exit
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
          onClick={
            activeStep === steps.length - 1 ? handleSaveAndExit : handleNext
          }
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
        {getStepContent(activeStep)}
        <StepperButtons />
      </Paper>
    </Box>
  );
};

export default ProgramCreationStepper;
