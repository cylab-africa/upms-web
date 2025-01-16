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
import { useAppContext } from "../../context/AppContext";

const ProgramCreationStepper = () => {
  const router = useRouter();
  const currentDateTime = dayjs();
  const { isLoading, setLoading } = useAppContext();
  const [activeStep, setActiveStep] = useState(0);
  const [integratorsData, setIntegratorsData] = useState([]);
  const [coordinatorsData, setCoordinatorsData] = useState([]);
  const [participantsData, setParticipantsData] = useState([]);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    recurrence: {
      startDate: currentDateTime.add(1, "minute"),
      endDate: currentDateTime.add(1, "hour"),
      frequency: "none",
    },
    integrators: [],
    coordinators: [],
    beneficiariesInfo: null,
  });

  const steps = ["Basic Information", "Organizers & Beneficiaries"];

  useEffect(() => {
    const user = AuthenticationManager.getLoggedUser();
    if (!user || user.role !== "admin") {
      AuthenticationManager.deleteSavedUser();
      router.push("/");
    }

    // Fetch coordinators
    fetch(defaultConfig.mainApi + "/users", {
      cache: "no-cache",
      mode: process.NODE_ENV === "production" ? "no-cors" : "cors",
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "auth-token": AuthenticationManager.getUserToken(),
      },
    })
      .then((res) => res.json())
      .then((res) => {
        const coordinators = res.data.filter(
          (row) => row.role === "coordinator"
        );
        setCoordinatorsData(coordinators);
      })
      .catch((err) => {
        console.log(err);
        NotificationManager.notify({
          message: "Failed to fetch coordinators",
        });
      });

    // Fetch integrators
    fetch(defaultConfig.mainApi + "/links", {
      cache: "no-cache",
      mode: process.NODE_ENV === "production" ? "no-cors" : "cors",
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "auth-token": AuthenticationManager.getUserToken(),
      },
    })
      .then((res) => res.json())
      .then((res) => {
        setIntegratorsData(res.data || []);
      })
      .catch((err) => {
        console.log(err);
        NotificationManager.notify({
          message: "Failed to fetch integrators",
        });
      })
      .finally(() => {
        setLoading(false);
      });
  }, [router]);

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
          formData.coordinators.length 
          // formData.beneficiariesInfo
        );
      default:
        return true;
    }
  };

  const handleRecurrenceChange = (field) => (value) => {
    setFormData((prev) => ({
      ...prev,
      recurrence: {
        ...prev.recurrence,
        [field]: value,
      },
    }));
  };
  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const BeneficiariesStep = () => (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 3, mt: 2 }}>
      <Typography variant="h6" gutterBottom>
        Coordinators and Integrators
      </Typography>

      <FormControl fullWidth>
        <Autocomplete
          loading={isLoading}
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
              helperText={
                formData.coordinators.length === 0
                  ? "At least one integrator is required"
                  : ""
              }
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

      <FormControl fullWidth>
        <Autocomplete
          loading={isLoading}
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
              helperText={
                formData.integrators.length === 0
                  ? "At least one integrator is required"
                  : ""
              }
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

      <Divider sx={{ my: 2 }} />

      <Typography variant="h6" gutterBottom>
        Beneficiaries
      </Typography>

      {/* <FormControl fullWidth>
        <Autocomplete
          multiple
          options={participantsData}
          getOptionLabel={(option) => `${option.full_name} (${option.email})`}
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
      <Divider>OR</Divider> */}

      <Paper
        sx={{
          p: 3,
          border: "1px dashed",
          borderColor: formData.beneficiariesInfo ? "success.main" : "divider",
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
            const file = e.target.files?.[0];
            if (file) {
              // Validate file type
              const validTypes = [
                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                "application/vnd.ms-excel",
                "text/csv",
              ];
              if (!validTypes.includes(file.type)) {
                NotificationManager.notify({
                  message: "Please upload only CSV or Excel files",
                  type: "error",
                });
                return;
              }
              setFormData((prev) => ({
                ...prev,
                beneficiariesInfo: file,
              }));
            }
          }}
          style={{ display: "none" }}
          id="beneficiaries-file"
        />
        <label htmlFor="beneficiaries-file">
          <Button
            variant="outlined"
            component="span"
            startIcon={<Upload />}
            color={formData.beneficiariesInfo ? "success" : "primary"}
          >
            {formData.beneficiariesInfo ? "Change File" : "Choose File"}
          </Button>
        </label>
        {formData.beneficiariesInfo && (
          <Typography variant="body2" sx={{ mt: 1, color: "success.main" }}>
            Selected: {formData.beneficiariesInfo.name}
          </Typography>
        )}
        {!formData.beneficiariesInfo && (
          <Typography variant="body2" sx={{ mt: 1, color: "error.main" }}>
            Please upload a beneficiaries file (CSV or Excel)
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
                name="name"
                label="Program Name"
                required
                value={formData.name}
                onChange={handleChange}
              />
            </FormControl>

            <FormControl sx={{ margin: "1rem 0" }} fullWidth variant="outlined">
              <TextField
                id="description"
                name="description"
                label="Description"
                required
                multiline
                minRows={2}
                maxRows={4}
                value={formData.description}
                onChange={handleChange}
              />
            </FormControl>

            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <Grid container spacing={2} sx={{ marginTop: "0rem" }}>
                <Grid item xs={12} md={4}>
                  <FormControl fullWidth>
                    <DateTimePicker
                      label="Start Date"
                      disablePast
                      value={formData.recurrence.startDate}
                      onChange={handleRecurrenceChange("startDate")}
                      minDateTime={currentDateTime}
                      slotProps={{
                        textField: {
                          fullWidth: true,
                          required: true,
                        },
                      }}
                    />
                  </FormControl>
                </Grid>

                <Grid item xs={12} md={4}>
                  <FormControl fullWidth required>
                    <DateTimePicker
                      label="End Date"
                      disablePast
                      value={formData.recurrence.endDate}
                      onChange={handleRecurrenceChange("endDate")}
                      minDateTime={formData.recurrence.startDate}
                      slotProps={{
                        textField: {
                          fullWidth: true,
                          required: true,
                        },
                      }}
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
                        handleRecurrenceChange("frequency")(e.target.value)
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
        return <BeneficiariesStep />;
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

  // const handleSaveAndExit = async () => {
  //   try {
  //     setLoading(true);

  //     const programInfo = {
  //       name: formData.name.trim(),
  //       description: formData.description.trim(),
  //       startDate: dayjs(formData.recurrence.startDate).toISOString(),
  //       endDate: dayjs(formData.recurrence.endDate).toISOString(),
  //       recurrence: formData.recurrence.frequency,
  //     };

  //     const dataToSubmit = {
  //       programInfo,
  //       coordinators: formData.coordinators.map((coord) => coord._id),
  //       integrators: formData.integrators.map((integ) => integ._id),
  //     };

  //     // If on the second step, include coordinators, integrators, and beneficiaries
  //     if (activeStep === 1) {
  //       dataToSubmit.coordinators = formData.coordinators.map(
  //         (coord) => coord._id
  //       );
  //       dataToSubmit.integrators = formData.integrators.map(
  //         (integ) => integ._id
  //       );

  //       // Create FormData for file upload
  //       const formDataToSubmit = new FormData();
  //       formDataToSubmit.append("programData", JSON.stringify(dataToSubmit));

  //       if (formData.beneficiariesInfo) {
  //         formDataToSubmit.append(
  //           "beneficiariesInfo",
  //           formData.beneficiariesInfo
  //         );
  //       }

  //       // Submit all data
  //       const response = await fetch(`${defaultConfig.mainApi}/programs`, {
  //         method: "POST",
  //         headers: {
  //           "auth-token": AuthenticationManager.getUserToken(),
  //         },
  //         body: formDataToSubmit,
  //       });

  //       console.log("formDataToSubmit", formDataToSubmit);
  //       console.log("programInfo", dataToSubmit);

  //       if (!response.ok) {
  //         const errorData = await response.json();
  //         throw new Error(errorData.message || "Failed to create program");
  //       }
  //     } else {
  //       // If on the first step, submit only programInfo
  //       const response = await fetch(`${defaultConfig.mainApi}/programs`, {
  //         method: "POST",
  //         headers: {
  //           "auth-token": AuthenticationManager.getUserToken(),
  //         },
  //         body: JSON.stringify(dataToSubmit),
  //       });

  //       if (!response.ok) {
  //         const errorData = await response.json();
  //         throw new Error(
  //           errorData.message || "Failed to save program information"
  //         );
  //       }
  //     }

  //     NotificationManager.notify({
  //       message:
  //         activeStep === 1
  //           ? "Program created successfully"
  //           : "Program information saved",
  //       type: "success",
  //     });
  //     router.reload();

  //     // Redirect or reset stepper after saving
  //     // if (activeStep === 1) {
  //     //   router.push("/admin/programs");
  //     // } else {
  //     //   setActiveStep(0); // Reset to first step if saved and exited
  //     // }
  //   } catch (error) {
  //     NotificationManager.notify({
  //       message: error.message || "Error saving program data",
  //       type: "error",
  //     });
  //   } finally {
  //     setLoading(false);
  //   }
  // };


  const handleSaveAndExit = async () => {
    try {
      setLoading(true);
  
      // Prepare the program info object
      const programInfo = {
        name: formData.name.trim(),
        description: formData.description.trim(),
        startDate: dayjs(formData.recurrence.startDate).toISOString(),
        endDate: dayjs(formData.recurrence.endDate).toISOString(),
        recurrence: formData.recurrence.frequency,
      };
  
      // Initialize the request data structure to match the API schema
      const dataToSubmit = {
        programInfo: programInfo,  
        attendees_number: 0,
        coordinators: [],
        integrators: [],
        beneficiariesInfo: {},
        partners: []
      };
  
      // If on the second step, add the additional data
      if (activeStep === 1) {
        // Add coordinators and integrators IDs
        dataToSubmit.coordinators = formData.coordinators.map(coord => coord._id);
        dataToSubmit.integrators = formData.integrators.map(integ => integ._id);
  
        // Create FormData instance
        const formDataToSubmit = new FormData();
  
        // Append the JSON data first
        formDataToSubmit.append("programData", JSON.stringify(dataToSubmit));
  
        // Append the beneficiaries file if it exists
        if (formData.beneficiariesInfo) {
          formDataToSubmit.append("beneficiariesInfo", formData.beneficiariesInfo);
        }
  
        // Make the API request with FormData
        const response = await fetch(`${defaultConfig.mainApi}/programs`, {
          method: "POST",
          headers: {
            "auth-token": AuthenticationManager.getUserToken(),
          },
          body: formDataToSubmit,
        });
  
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(Array.isArray(errorData.message) 
            ? errorData.message[0] 
            : errorData.message || "Failed to create program");
        }
      } else {
        // For first step, send the data as JSON
        const response = await fetch(`${defaultConfig.mainApi}/programs`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "auth-token": AuthenticationManager.getUserToken(),
          },
          body: JSON.stringify(dataToSubmit),  // Send the complete structure
        });
  
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(Array.isArray(errorData.message) 
            ? errorData.message[0] 
            : errorData.message || "Failed to save program information");
        }
      }
  
      NotificationManager.notify({
        message: activeStep === 1 
          ? "Program created successfully" 
          : "Program information saved",
        type: "success",
      });
  
      // Redirect to programs list instead of reloading
      // router.push("/admin/programs");
      router.reload();

    } catch (error) {
      NotificationManager.notify({
        message: error.message || "Error saving program data",
        type: "error",
      });
    } finally {
      setLoading(false);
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
          sx={{ fontWeight: 600 }}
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
