import { useState } from "react";
import Box from "@mui/material/Box";
import {
  TextField,
  FormControl,
  FormHelperText,
  Typography,
  LinearProgress,
  Divider,
} from "@mui/material";
import Button from "../Button/Button";
import { defaultConfig } from "../../config/default";
import NotificationManager from "../../lib/NotificationManager";
import { useRouter } from "next/router";
import AuthenticationManager from "../../lib/AuthenticationManager";

export default function AddEventAdminForm(cb = () => {}) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    password: "",
  });

  const [errors, setErrors] = useState({
    full_name: "",
    email: "",
    password: "",
  });

  const handleChange = (evt) => {
    setFormData({
      ...formData,
      [evt.target.name]: evt.target.value,
    });
    setErrors({
      ...errors,
      [evt.target.name]: "",
    });
  };
  const handleFormSubmission = () => {
    setIsLoading(true);
    fetch(defaultConfig.mainApi + "/users/", {
      method: "POST",
      mode: process.NODE_ENV === "production" ? "no-cors" : "cors",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        "auth-token": AuthenticationManager.getUserToken(),
      },
      body: JSON.stringify({
        ...formData,
        role: "event_admin",
      }),
    })
      .then((res) => res.json())
      .then((res) => {
        if (res.success) {
          NotificationManager.notify({
            message: "Event admin added successfully.",
            type: "success",
          });
          router.reload();
        } else if (!res.success) {
          setIsLoading(false);
          setIsLoading(false);
          const newErrors = {
            full_name: "",
            email: "",
            password: "",
          };
          res.message.forEach((msg) => {
            if (msg.toLowerCase().includes("full_name"))
              newErrors.full_name = msg;
            if (msg.toLowerCase().includes("email")) newErrors.email = msg;
            if (msg.toLowerCase().includes("password"))
              newErrors.password = msg;
          });
          setErrors(newErrors);
        } else {
          setIsLoading(false);
          setErrorMessage("Unknown error occurred");
          NotificationManager.notify({
            message: "Unknown error occurred",
            type: "error",
          });
        }
      })
      .catch((err) => {
        console.log(err);
        setIsLoading(false);
        NotificationManager.notify({
          message: "User with this email already exists!",
          type: "error",
        });
      });
  };

  return (
    <Box component="form" onSubmit={handleFormSubmission}>
      <Typography variant="h5">Add Program Admin</Typography>
      <Box py={2}>
        <Divider />
      </Box>
      <FormControl
        sx={{ marginTop: "0.5em", marginBottom: "0.5em" }}
        fullWidth
        variant="outlined"
      >
        <TextField
          disabled={isLoading}
          id="name"
          name="full_name"
          size="medium"
          onChange={handleChange}
          fullWidth
          label="Name"
          variant="outlined"
          error={Boolean(errors.full_name)}
          helperText={errors.full_name}
        />
        <FormHelperText margin="dense" id="nameLabel">
          Enter name
        </FormHelperText>
      </FormControl>
      <FormControl
        sx={{ marginTop: "0.5em", marginBottom: "0.5em" }}
        fullWidth
        variant="outlined"
      >
        <TextField
          disabled={isLoading}
          id="email"
          name="email"
          type="email"
          size="medium"
          onChange={handleChange}
          fullWidth
          label="Email"
          variant="outlined"
          error={Boolean(errors.email)}
          helperText={errors.email}
        />
        <FormHelperText margin="dense" id="emailLabel">
          Enter email
        </FormHelperText>
      </FormControl>
      <FormControl
        sx={{ marginTop: "0.5em", marginBottom: "1.5em" }}
        fullWidth
        variant="outlined"
      >
        <TextField
          disabled={isLoading}
          id="password"
          name="password"
          size="medium"
          type="password"
          onChange={handleChange}
          fullWidth
          label="Password"
          variant="outlined"
          error={Boolean(errors.password)}
          helperText={errors.password}
        />
        <FormHelperText margin="dense" id="passwordLabel">
          Enter password
        </FormHelperText>
      </FormControl>
      <Button disabled={isLoading} onClick={handleFormSubmission}>
        Add Program Admin
      </Button>
      {isLoading && <LinearProgress sx={{ width: "170px", height: "5px" }} />}
    </Box>
  );
}
