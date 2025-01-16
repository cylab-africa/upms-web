import { useState, useEffect } from "react";
import {
  Box,
  Switch,
  TextField,
  LinearProgress,
  InputLabel,
  FormControl,
  MenuItem,
  FormGroup,
  Select,
  FormControlLabel,
  FormHelperText,
  Typography,
  Divider,
} from "@mui/material";
import Button from "../Button/Button";
import { defaultConfig } from "../../config/default";
import NotificationManager from "../../lib/NotificationManager";
import AuthenticationManager from "../../lib/AuthenticationManager";
import { useAppContext } from "../../context/AppContext";
import { useRouter } from "next/router";
const axios = require("axios").default;

export default function AddEventForm() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    set_date: new Date().toISOString().split("T")[0],
    expiry_date: "",
    attendees: "",
  });

  const [errors, setErrors] = useState({
    name: "",
    description: "",
    set_date: "",
    expiry_date: "",
    attendees: "",
    file: "",
    eventAdmin: "",
  });

  const [isLoading, setIsLoading] = useState(false);
  const todayDate = new Date().toISOString().split("T")[0];
  const [duplicate, SetDuplicate] = useState(false);
  const [eventAdmin, setEventAdmin] = useState("");
  const [file, SetFile] = useState({});
  const [menuEventAdmins, setMenuEventAdmins] = useState([]);
  const userRole = AuthenticationManager.getLoggedUser().role;

  useEffect(() => {
    fetch(defaultConfig.mainApi + "/users?role=event_admin", {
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
        const eventAdminData = res.data;
        setMenuEventAdmins(eventAdminData);
      })
      .catch((err) => {
        console.log(err);
        NotificationManager.notify({
          message: "Failed to fetch program from server",
        });
      });
  }, []);

  const handleSelectedFile = (e) => {
    const selectedFile = e.target.files[0];
    SetFile(selectedFile);
  };

  const handleDuplicateChange = (e) => {
    const duplicateSelection = e.target.checked;
    SetDuplicate(duplicateSelection);
  };

  const handleEventAdminSelect = (e) => {
    const eventAdminSelected = e.target.value;
    setEventAdmin(eventAdminSelected);
  };

  const handleChange = (evt) => {
    setFormData({
      ...formData,
      [evt.target.name]: evt.target.value,
    });
  };

  const handleFormSubmission = async () => {
    setIsLoading(true);
    setErrors({
      name: "",
      description: "",
      set_date: "",
      expiry_date: "",
      attendees: "",
      file: "",
      eventAdmin: "",
    });

    const formInput = new FormData();
    formInput.append("name", formData.name);
    formInput.append("description", formData.description);
    formInput.append("attendees_number", formData.attendees);
    formInput.append("duplicate", duplicate);
    formInput.append("set_date", formData.set_date);
    formInput.append("expiry_date", formData.expiry_date);
    formInput.append("doc", file);
    formInput.append("admin", eventAdmin);
    formInput.append("partner_ids", []);

    console.log("formInput", formInput.get('name'));

    try {
      const response = await fetch(defaultConfig.mainApi + "/programs", {
        method: "POST",
        headers: {
          "auth-token": AuthenticationManager.getUserToken(),
        },
        body: {programInfo:{name: formInput.get("name")}},
      });
      const res = await response.json();

      if (!res.success) {
        setIsLoading(false);
        if (typeof res.message === "string") {
          // Handle single error message (e.g., file upload error)
          setErrors((prevErrors) => ({
            ...prevErrors,
            file: res.message.includes("file") ? res.message : prevErrors.file,
          }));
          NotificationManager.notify({
            message: res.message,
            type: "error",
          });
        } else if (Array.isArray(res.message)) {
          const errorMessages = res.message; // Assuming error messages are returned as an array
          const errorObj = errorMessages.reduce((acc, msg) => {
            if (msg.toLowerCase().includes("name")) {
              acc.name = msg;
            } else if (msg.toLowerCase().includes("description")) {
              acc.description = msg;
            } else if (msg.toLowerCase().includes("expiry_date")) {
              acc.expiry_date = msg;
            } else if (msg.toLowerCase().includes("attendees")) {
              acc.attendees = msg;
            } else if (msg.toLowerCase().includes("file")) {
              acc.file = msg;
            } else if (msg.toLowerCase().includes("admin")) {
              acc.eventAdmin = msg;
            }
            return acc;
          }, {});
          setErrors(errorObj);
          // NotificationManager.notify({
          //   message: errorMessages.join(", "),
          //   type: "error",
          // });
        }
      } else {
        router.reload();
        NotificationManager.notify({
          message: "Program added successfully.",
          type: "success",
        });
      }
    } catch (err) {
      console.log(err);
      setIsLoading(false);
      NotificationManager.notify({
        message: "Internal Server Error. Try again later.",
        type: "error",
      });
    }
  };

  return (
    <Box component="form">
      <Typography variant="h5">Add Program</Typography>
      <Box py={2}>
        <Divider />
      </Box>
      <FormControl
        sx={{ marginTop: "0.5em", marginBottom: "0.5em" }}
        fullWidth
        variant="outlined"
      >
        <TextField
          id="name"
          disabled={isLoading}
          helperText={"Add Program name"}
          error={Boolean(errors?.name)}
          size="small"
          label="Name"
          required
          name="name"
          value={formData.name}
          onChange={handleChange}
        />
      </FormControl>

      <FormControl
        sx={{ marginTop: "0.5em", marginBottom: "0.5em" }}
        fullWidth
        variant="outlined"
      >
        <TextField
          disabled={isLoading}
          multiline
          size="small"
          minRows={2}
          maxRows={4}
          id="description"
          name="description"
          value={formData.description}
          onChange={handleChange}
          label="Description"
          error={Boolean(errors?.description)}
          helperText={"Add a description"}
        />
      </FormControl>

      {/* <FormControl sx={{ marginTop: "0.5em", marginBottom: "0.5em" }} fullWidth variant='outlined'>
				<TextField id="attendees" disabled={isLoading} 
          size="small"  
          helperText='Add max number of attendees' 
          label="Max attendees" variant="outlined" name="attendees" 
          value={formData.attendees} onChange={handleChange} />
			</FormControl> */}

      <FormControl
        sx={{ marginTop: "0.5em", marginBottom: "0.5em" }}
        variant="outlined"
      >
        <TextField
          disabled={isLoading}
          inputProps={{ min: todayDate, type: "date" }}
          required
          sx={{ marginRight: "1em" }}
          id="set_date"
          name="set_date"
          value={formData.set_date}
          onChange={handleChange}
          size="small"
          helperText={"Add Program start date"}
        />
      </FormControl>

      <FormControl
        sx={{ marginTop: "0.5em", marginBottom: "0.5em" }}
        variant="outlined"
      >
        <TextField
          disabled={isLoading}
          sx={{ marginRight: "1em" }}
          inputProps={{ min: todayDate, type: "date" }}
          id="expiry_date"
          name="expiry_date"
          value={formData.expiry_date}
          onChange={handleChange}
          size="small"
          error={Boolean(errors?.expiry_date)}
          helperText={"Add Program end date"}
        />
      </FormControl>

      <FormGroup sx={{ marginTop: "0.5em", marginBottom: "0.5em" }}>
        <FormControlLabel
          id="duplication"
          name="duplicate"
          control={
            <Switch
              checked={duplicate}
              disabled={isLoading}
              onChange={handleDuplicateChange}
            />
          }
          label="Duplicate Auth"
        />
        <FormHelperText margin="dense" id="duplicationLabel">
          Allow duplicate authentication
        </FormHelperText>
      </FormGroup>

      <FormControl
        sx={{ marginTop: "0.5em", marginBottom: "0.5em" }}
        fullWidth
        variant="outlined"
      >
        <TextField
          id="file"
          disabled={isLoading}
          error={Boolean(errors?.file)}
          fullWidth
          size="medium"
          inputProps={{ type: "file" }}
          required
          type="file"
          onChange={handleSelectedFile}
          helperText={"Upload CSV file containing participants"}
        />
      </FormControl>

      <FormControl
        sx={{ marginTop: "0.5em", marginBottom: "1.5em" }}
        fullWidth
        size="small"
        variant="outlined"
      >
        <InputLabel id="demo-simple-select-label">Program Admin</InputLabel>
        <Select
          labelId="demo-simple-select-label"
          id="demo-simple-select"
          value={eventAdmin}
          label="Program Admin"
          onChange={handleEventAdminSelect}
          helperText="Select program admin"
          disabled={userRole === "event_admin" || userRole === "admin"}
        >
          {menuEventAdmins?.map((item, index) => (
            <MenuItem key={index} value={item._id}>
              {item.full_name}
            </MenuItem>
          ))}
        </Select>
        <FormHelperText margin="dense" id="demo-simple-select">
          Select Program admin
        </FormHelperText>
      </FormControl>

      <Button disabled={isLoading} onClick={handleFormSubmission}>
        Add Program
      </Button>
      {isLoading && <LinearProgress sx={{ width: "116px", height: "5px" }} />}
    </Box>
  );
}
