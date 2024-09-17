import React, { useState } from "react";
import Meta from "../components/Meta";
import {
  Typography,
  Paper,
  TextField,
  Box,
  CircularProgress,
  Grid,
  Container,
} from "@mui/material";
import Button from "../components/Button/Button";
import { useRouter } from "next/router";
import { defaultConfig } from "../config/default";
import AuthenticationManager from "../lib/AuthenticationManager";
import NotificationManager from "../lib/NotificationManager";
import Image from "next/image";
import Link from "next/link";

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
            router.push("/program_admin");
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
      <Meta title="Upanzi Program Management System | Login" />
      <Box
        sx={{
          height: "100vh",
          display: "flex",
          alignItems: "center",
          backgroundImage:
            "url('/img/cmu-zoom-background-tartan-straight.jpg')",
          backgroundSize: "cover",
        }}
      >
        <Container maxWidth={"lg"} margin={"auto"}>
          <Paper elevation={1} sx={{ borderRadius: 2 }}>
            <Grid
              container
              sx={{ height: "80vh", display: "flex", alignItems: "center" }}
            >
              <Grid
                item
                xs={12}
                md={6}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: 2,
                }}
              >
                <Link href={"/"}>
                  <Image
                    src="/img/Upanzi Network transparent logo.png"
                    alt="Upanzi Network transparent logo"
                    width={300}
                    height={100}
                    style={{ width: "100%" }}
                    objectFit="contained"
                  />
                </Link>
              </Grid>
              <Grid
                item
                xs={12}
                md={6}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  p: 6,
                }}
              >
                <Paper
                  elevation={2}
                  sx={{
                    py: 4,
                    px: 6,
                    // maxWidth: "500px",
                    // width: "100%",
                  }}
                >
                  <Typography variant="h5" gutterBottom>
                    LOG IN
                  </Typography>
                  {errorMessage !== "" && (
                    <Typography variant="subtitle2" sx={{ color: "#C00" }}>
                      {errorMessage}
                    </Typography>
                  )}
                  <form onSubmit={handleFormSubmit}>
                    <TextField
                      onChange={handleEmailChange}
                      id="email"
                      type="email"
                      placeholder="andrewID@andrew.cmu.edu"
                      fullWidth
                      label="Email"
                      variant="outlined"
                      sx={{ marginBottom: 4, marginTop: 2 }}
                    />
                    <TextField
                      onChange={handlePasswordChange}
                      id="password"
                      placeholder="Your password"
                      fullWidth
                      label="Password"
                      type="password"
                      variant="outlined"
                      sx={{ marginBottom: 2 }}
                    />
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "flex-start",
                        py: 2,
                      }}
                    >
                      {!isLoading && (
                        <Button onClick={handleFormSubmit} type="submit">
                          Login
                        </Button>
                      )}
                      {isLoading && (
                        <CircularProgress sx={{ color: "#009647" }} />
                      )}
                    </Box>
                  </form>
                </Paper>
              </Grid>
            </Grid>
          </Paper>
        </Container>
      </Box>
    </>
  );
}
