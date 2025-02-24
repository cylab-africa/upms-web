import { useState } from "react";
import {
    Box,
    TextField,
    FormControl,
    FormHelperText,
    Typography,
    LinearProgress,
    Divider,
} from "@mui/material";
import Button from "../Button/Button";
import NotificationManager from "../../lib/NotificationManager";
import { useAddCitizenMutation } from "../../lib/features/citizen/citizenSlice";

export default function AddCitizenForm({ onClose }) {
    const [formData, setFormData] = useState({
        name: "",
        uin: "",
        vid: "",
    });

    const [addCitizen, { isLoading, error }] = useAddCitizenMutation();

    const handleChange = (evt) => {
        setFormData((prev) => ({
            ...prev,
            [evt.target.name]: evt.target.value,
        }));
    };

    const handleFormSubmission = async () => {
        try {
            const result = await addCitizen(formData).unwrap();

            NotificationManager.notify({
                message: result.message || "Citizen added successfully",
                type: "success",
            });

            if (onClose) onClose();
        } catch (err) {
            NotificationManager.notify({
                message: err.data?.message || "Failed to add citizen",
                type: "error",
            });
        }
    };

    return (
        <Box
            component="form"
            onSubmit={(e) => {
                e.preventDefault();
                handleFormSubmission();
            }}
        >
            <Typography variant="h5">Add Citizen</Typography>

            {error && (
                <Typography variant="subtitle2" sx={{ color: "#C00" }} mt={1}>
                    {error.data?.message}
                </Typography>
            )}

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
                    name="name"
                    size="medium"
                    value={formData.name}
                    onChange={handleChange}
                    fullWidth
                    label="Name"
                    variant="outlined"
                    required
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
                    id="vid"
                    name="vid"
                    type="text"
                    size="medium"
                    value={formData.vid}
                    onChange={handleChange}
                    fullWidth
                    label="VID"
                    variant="outlined"
                />
                <FormHelperText margin="dense" id="vidLabel">
                    Enter VID
                </FormHelperText>
            </FormControl>

            <FormControl
                sx={{ marginTop: "0.5em", marginBottom: "1.5em" }}
                fullWidth
                variant="outlined"
            >
                <TextField
                    disabled={isLoading}
                    id="uin"
                    name="uin"
                    type="text"
                    size="medium"
                    value={formData.uin}
                    onChange={handleChange}
                    fullWidth
                    label="UIN"
                    variant="outlined"
                    required
                />
                <FormHelperText margin="dense" id="UINLabel">
                    Enter UIN
                </FormHelperText>
            </FormControl>

            <Button
                disabled={isLoading}
                // onClick={handleFormSubmission}
                type="submit"
            >
                Add Citizen
            </Button>

            {isLoading && (
                <LinearProgress sx={{ width: "161.5px", height: "5px" }} />
            )}
        </Box>
    );
}
