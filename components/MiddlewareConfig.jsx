import React from "react";
import { useEffect, useState } from "react";
import { TextField, Box, Grid, FormControl, FormHelperText, Typography, LinearProgress } from "@mui/material";
import Button from "./ui/Button/Button";
import { defaultConfig } from "../config/default";
import NotificationManager from "../lib/NotificationManager";
import { useRouter } from "next/router";
import AuthenticationManager from "../lib/AuthenticationManager";

export default function MiddlewareConfig() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");
    const [middlewareConfig, setMiddlewareConfig] = useState({
        secrets: "",
        baseUrl: "",
    });
    const handleChange = (evt) => {
        const oldValue = devices[evt.target.name];
        try {
            setDevices({
                ...devices,
                [evt.target.name]: evt.target.value,
            });
        } catch (err) {
            NotificationManager.notify({ message: "Format invalid", type: "warning" });
            setDevices({
                ...devices,
                [evt.target.name]: oldValue,
            });
        }
    };
    const handleFormSubmission = () => {
        fetch(defaultConfig.mainApi + "/devices/", {
            method: "POST",
            mode: process.NODE_ENV === "production" ? "no-cors" : "cors",
            headers: {
                Accept: "application/json",
                "Content-Type": "application/json",
                "auth-token": AuthenticationManager.getUserToken(),
            },
            body: JSON.stringify(devices),
        })
            .then((res) => res.json())
            .then((res) => {
                if (res.success) {
                    router.reload();
                    NotificationManager.notify({ message: "Device config updated successfully.", type: "success" });
                } else {
                    setErrorMessage(res.message);
                    setIsLoading(false);
                    setErrorMessage("Device config update failed");
                    NotificationManager.notify({ message: "Device config update failed", type: "error" });
                }
            })
            .catch((err) => {
                console.log(err);
                setIsLoading(false);
                NotificationManager.notify({ message: "Internal Server Error", type: "error" });
            });
    };

    useEffect(() => {
        setIsLoading(false);
        fetch(defaultConfig.mainApi + "/devices/", {
            method: "GET",
            mode: process.NODE_ENV === "production" ? "no-cors" : "cors",
            headers: {
                Accept: "application/json",
                "Content-Type": "application/json",
                "auth-token": AuthenticationManager.getUserToken(),
            },
        })
            .then((res) => res.json())
            .then((res) => {
                if (res.success) {
                    setDevices(res.data);
                } else {
                    setErrorMessage(res.message);
                    setIsLoading(false);
                    NotificationManager.notify({ message: "Failed to fetch device info", type: "error" });
                }
            })
            .catch((err) => {
                console.log(err);
                setIsLoading(false);
                NotificationManager.notify({ message: "Internal Server Error", type: "error" });
            });
    }, []);
    return (
        <>
            <Box component="section" sx={{ marginBottom: 1, display: "flex", justifyContent: "flex-end" }}>
                <Button onClick={handleFormSubmission} size="small">
                    {" "}
                    Save
                </Button>
            </Box>
            <Box>
                {errorMessage !== "" && (
                    <Typography variant="subtitle2" sx={{ color: "#C00" }} component="div">
                        {errorMessage}
                    </Typography>
                )}
            </Box>
            <Grid container spacing={2}>
                <Grid item sm={6} lg={4} xl={4} xs={12}>
                    <FormControl sx={{ marginTop: "0.5em", marginBottom: "0.5em" }} fullWidth variant="outlined">
                        <TextField
                            disabled={isLoading}
                            label="Middleware baseUrl"
                            fullWidth
                            name="baseUrl"
                            variant="outlined"
                            value={middlewareConfig.baseUrl}
                            onChange={handleChange}
                        />
                        <FormHelperText margin="dense" id="nameLabel">
                            Base url for middleware
                        </FormHelperText>
                    </FormControl>
                </Grid>
                <Grid item sm={6} lg={4} xl={4} xs={12}>
                    <FormControl sx={{ marginTop: "0.5em", marginBottom: "0.5em" }} fullWidth variant="outlined">
                        <TextField
                            disabled={isLoading}
                            label="Secret key"
                            fullWidth
                            multiline
                            rows={5}
                            name="secrets"
                            variant="outlined"
                            value={middlewareConfig.secrets}
                            onChange={handleChange}
                        />
                        <FormHelperText margin="dense" id="nameLabel">
                            Secret keys for middleware
                        </FormHelperText>
                    </FormControl>
                </Grid>
                <Grid item xs={12} xl={12} lg={12}>
                    <Box component="section" sx={{ marginBottom: 1, display: "flex", justifyContent: "flex-end" }}>
                        <Button onClick={handleFormSubmission} size="small">
                            {" "}
                            Save
                        </Button>
                    </Box>
                </Grid>
            </Grid>
        </>
    );
}
