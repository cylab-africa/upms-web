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
  Input,
  Typography,
  Link,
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
  const [formData, setformData] = useState({
    name: "",
    description: "",
    set_date: new Date().toISOString().split("T")[0],
    expiry_date: "",
    attendees: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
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
          message: "Failed to fetch event from server",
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
    setformData({
      ...formData,
      [evt.target.name]: evt.target.value,
    });
  };

  const handleFormSubmission = async () => {
    setIsLoading(true);
    const formInput = new FormData();
    formInput.append("name", formData.name);
    formInput.append("description", formData.description);
    formInput.append("attendees_number", formData.attendees);
    formInput.append("duplicate", duplicate);
    formInput.append("set_date", formData.set_date);
    formInput.append("expiry_date", formData.expiry_date);
    formInput.append("doc", file);
    formInput.append("admin", eventAdmin);

    try {
      const res = await axios.post(
        defaultConfig.mainApi + "/events",
        formInput,
        {
          headers: {
            "auth-token": AuthenticationManager.getUserToken(),
          },
        }
      );

      if (!res.data.success) {
        setIsLoading(false);
        setErrorMessage(res.data.message);
        NotificationManager.notify({
          message: res.data.message,
          type: "error",
        });
      } else {
        router.reload();
        NotificationManager.notify({
          message: "Event added successfully.",
          type: "success",
        });
      }
    } catch (err) {
      console.log(err);
      setIsLoading(false);
      if (!err.response.data.success) {
        NotificationManager.notify({
          message: err.response.data.message,
          type: "error",
        });
      } else {
        NotificationManager.notify({
          message: "Internal Server Error. Try again later.",
          type: "error",
        });
      }
    }
  };

  return (
    <Box component="form">
      <Typography variant="h5">Add Event</Typography>
      {errorMessage !== "" && (
        <Typography variant="subtitle2" sx={{ color: "#C00" }} component="div">
          {errorMessage}
        </Typography>
      )}
      <FormControl
        sx={{ marginTop: "0.5em", marginBottom: "0.5em" }}
        fullWidth
        variant="outlined"
      >
        <TextField
          id="name"
          disabled={isLoading}
          size="small"
          fullWidth
          label="Name"
          variant="outlined"
          required
          name="name"
          value={formData.name}
          onChange={handleChange}
        />
        <FormHelperText margin="dense" id="nameLabel">
          Add a name
        </FormHelperText>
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
          maxRows={2}
          id="description"
          required
          name="description"
          value={formData.description}
          onChange={handleChange}
          fullWidth
          label="Description"
          variant="outlined"
        />
        <FormHelperText margin="dense" id="descriptionLabel">
          Add a description
        </FormHelperText>
      </FormControl>

      <FormControl
        sx={{ marginTop: "0.5em", marginBottom: "0.5em" }}
        fullWidth
        variant="outlined"
      >
        <TextField
          id="attendees"
          disabled={isLoading}
          size="small"
          fullWidth
          label="Number of attendees"
          variant="outlined"
          required
          name="attendees"
          value={formData.attendees}
          onChange={handleChange}
        />
        <FormHelperText margin="dense" id="nameLabel">
          Add number of attendees
        </FormHelperText>
      </FormControl>

      <FormControl
        sx={{ marginTop: "0.5em", marginBottom: "0.5em" }}
        variant="outlined"
      >
        <Box sx={{ display: "flex" }}>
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
            variant="outlined"
          />
        </Box>
        <FormHelperText margin="dense" id="set_dateLabel">
          Add the start date for the event
        </FormHelperText>
      </FormControl>

      <FormControl
        sx={{ marginTop: "0.5em", marginBottom: "0.5em" }}
        variant="outlined"
      >
        <Box sx={{ display: "flex" }}>
          <TextField
            disabled={isLoading}
            sx={{ marginRight: "1em" }}
            inputProps={{ min: todayDate, type: "date" }}
            id="expiry_date"
            name="expiry_date"
            value={formData.expiry_date}
            onChange={handleChange}
            size="small"
            variant="outlined"
          />
        </Box>
        <FormHelperText margin="dense" id="expiry_dateLabel">
          Add the start date for the event
        </FormHelperText>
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
          fullWidth
          size="small"
          variant="outlined"
          inputProps={{ type: "file" }}
          required
          type="file"
          onChange={handleSelectedFile}
        />
        <FormHelperText margin="dense" id="fileLabel">
          Upload file containing participants <Link href="#">Sample File</Link>
        </FormHelperText>
      </FormControl>

      <FormControl
        sx={{ marginTop: "0.5em", marginBottom: "0.5em" }}
        fullWidth
        size="small"
        variant="outlined"
      >
        <InputLabel id="demo-simple-select-label">Event Admin</InputLabel>
        <Select
          labelId="demo-simple-select-label"
          id="demo-simple-select"
          value={eventAdmin}
          label="Event Admin"
          onChange={handleEventAdminSelect}
          disabled={userRole === "" || userRole === "admin"}
        >
          {menuEventAdmins.map((item, index) => (
            <MenuItem key={index} value={item._id}>
              {item.full_name}
            </MenuItem>
          ))}
        </Select>
        <FormHelperText margin="dense" id="demo-simple-select">
          Select event admin
        </FormHelperText>
      </FormControl>

      <Button disabled={isLoading} onClick={handleFormSubmission}>
        Add Event
      </Button>
      {isLoading && <LinearProgress sx={{ width: "116px", height: "5px" }} />}
    </Box>
  );
}
