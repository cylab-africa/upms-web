import React, { useState } from "react";
import Meta from "../components/Meta";
import {
  Typography,
  Paper,
  TextField,
  Box,
  CircularProgress,
} from "@mui/material";
import Button from "../components/Button/Button";
import { useRouter } from "next/router";
import { defaultConfig } from "../config/default";
import AuthenticationManager from "../lib/AuthenticationManager";
import NotificationManager from "../lib/NotificationManager";

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setLoading] = useState(false);

  const handleFormSubmit = async (e) => {
    e?.preventDefault();
    setErrorMessage("");
    setLoading(true);

    fetch(defaultConfig.mainApi + "/users/login", {
      method: "POST",
      mode: "cors",
      cache: "no-cache",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: email,
        password: password,
      }),
    })
      .then(async (res) => res.json())
      .then((res) => {
        if (!res.success) {
          setErrorMessage(res.message);
          setLoading(false);
          NotificationManager.notify({ message: res.message, type: "error" });
        } else {
          AuthenticationManager.saveAuthToken(res.data.token);

          if (res.data.role === "admin") {
            router.push("/admin");
          } else if (res.data.role === "coordinator") {
            router.push("/coordinator");
          } else if (res.data.role === "viewer") {
            router.push("/viewer");
          } else if (res.data.role === "event_admin") {
            router.push("/event_admin");
          } else {
            setLoading(false);
            NotificationManager.notify({
              message: "User role is unknown",
              type: "error",
            });
          }
        }
      })
      .catch((err) => {
        console.log(err);
        setLoading(false);
        NotificationManager.notify({
          message: "Internal Server Error",
          type: "error",
        });
      });
  };

  const handleEmailChange = (evt) => {
    setEmail(evt.target.value);
  };

  const handlePasswordChange = (evt) => {
    setPassword(evt.target.value);
  };

  return (
    <>
      <Meta title="Upanzi Identity: Login" />
      <main className="LoginPage">
        <Box className={"container"}>
          <Paper className={"paperContainer"} elevation={5}>
            <Typography variant="h5" gutterBottom component="div">
              SIGN IN
            </Typography>
            {errorMessage !== "" && (
              <Typography
                variant="subtitle2"
                sx={{ color: "#C00" }}
                component="div"
              >
                {errorMessage}
              </Typography>
            )}
            <form
              className={"form"}
              action="#"
              method="POST"
              onSubmit={handleFormSubmit}
            >
              <TextField
                className={"input"}
                onChange={handleEmailChange}
                id="email"
                type={"email"}
                placeholder="happy@andrew.cmu.edu"
                fullWidth
                label="Email"
                variant="outlined"
              />
              <TextField
                className={"input"}
                onChange={handlePasswordChange}
                id="password"
                placeholder="Your password"
                fullWidth
                label="Password"
                type="password"
                variant="outlined"
              />
              <Box className={"buttonContainer"}>
                {!isLoading && (
                  <Button onClick={handleFormSubmit} type={"submit"}>
                    Login
                  </Button>
                )}
                {isLoading && <CircularProgress sx={{ color: "#009246" }} />}
              </Box>
            </form>
          </Paper>
        </Box>
      </main>
    </>
  );
}
