import { useState, useEffect } from "react";
import {
  Box,
  Switch,
  TextField,
  LinearProgress,
  FormControl,
  FormGroup,
  FormControlLabel,
  FormHelperText,
  Input,
  Typography,
  Link,
  Divider,
} from "@mui/material";
import Button from "../Button/Button";
import { defaultConfig } from "../../config/default";
import NotificationManager from "../../lib/NotificationManager";
import AuthenticationManager from "../../lib/AuthenticationManager";
import { useAppContext } from "../../context/AppContext";
import { useRouter } from "next/router";
const axios = require("axios").default;

export default function EditEventForm({ event }) {
  const router = useRouter();
  console.log(event);
  const [formData, setformData] = useState({
    name: event.name,
    description: event.description,
    set_date: event.set_date,
    expiry_date: event.expiry_date,
    //duplicate: event.duplicate
  });
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const todayDate = new Date().toISOString().split("T")[0];
  //const [duplicate, SetDuplicate] = useState(false);

  /* const handleSelectedFile = (e) => {
		SetFile(e.target.files[0])
	}
	const handleDuplicateChange = (e) => {
		SetDuplicate(e.target.checked)
	} */
  const handleChange = (evt) => {
    setformData({
      ...formData,
      [evt.target.name]: evt.target.value,
    });
  };
  const handleFormSubmission = async () => {
    setIsLoading(true);
    const body = {
      name: formData.name,
      description: formData.description,
      set_date: formData.set_date,
      expiry_date: formData.expiry_date,
      //duplicate: formData.duplicate
    };
    try {
      const res = await axios.patch(
        defaultConfig.mainApi + "/programs/" + event._id,
        body,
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
          message: "Program updated successfully.",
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
      <Typography variant="h5">Update Program</Typography>
      {errorMessage !== "" && (
        <Typography variant="subtitle2" sx={{ color: "#C00" }} component="div">
          {errorMessage}
        </Typography>
      )}
      <Box sx={{ py: 2 }}>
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
          size="medium"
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
          minRows={3}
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
          Add Program start date
        </FormHelperText>
      </FormControl>
      <FormControl
        sx={{ marginTop: "0.5em", marginBottom: "1.5em" }}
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
          Add Program end date
        </FormHelperText>
      </FormControl>
      {/* <FormGroup sx={{ marginTop: "0.5em", marginBottom: "0.5em" }} >
				<FormControlLabel id="duplication" name="duplicate" control={<Switch checked={duplicate} disabled={isLoading} onChange={handleDuplicateChange} />} label="Duplicate Auth" />
				<FormHelperText margin="dense" id="duplicationLabel">Allow duplicate authentication</FormHelperText>
			</FormGroup> */}
      <Box>
        <Button disabled={isLoading} onClick={handleFormSubmission}>
          Edit Program
        </Button>
      </Box>
      {isLoading && <LinearProgress sx={{ width: "116px", height: "5px" }} />}
    </Box>
  );
}
