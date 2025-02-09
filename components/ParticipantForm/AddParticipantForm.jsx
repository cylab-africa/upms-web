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
import { useRouter } from "next/router";
import Button from "../Button/Button";
import NotificationManager from "../../lib/NotificationManager";
import { useAddParticipantMutation } from "../../lib/features/participant/participantSlice";

export default function AddParticipantForm({ onClose }) {
    const router = useRouter();
    const [formData, setFormData] = useState({
        name: "",
        UIN: "",
        andrewID: "",
    });

    const [addParticipant, { isLoading, error }] = useAddParticipantMutation();

    const handleChange = (evt) => {
        setFormData((prev) => ({
            ...prev,
            [evt.target.name]: evt.target.value,
        }));
    };

    const handleFormSubmission = async () => {
        try {
            const result = await addParticipant(formData).unwrap();

            NotificationManager.notify({
                message: result.message || "Participant added successfully",
                type: "success",
            });

            if (onClose) onClose();
        } catch (err) {
            NotificationManager.notify({
                message: err.data?.message || "Failed to add participant",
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
            <Typography variant="h5">Add Participant</Typography>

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
                    id="andrewID"
                    name="andrewID"
                    type="text"
                    size="medium"
                    value={formData.andrewID}
                    onChange={handleChange}
                    fullWidth
                    label="Andrew ID"
                    variant="outlined"
                    required
                />
                <FormHelperText margin="dense" id="andrewIDLabel">
                    Enter andrewID
                </FormHelperText>
            </FormControl>

            <FormControl
                sx={{ marginTop: "0.5em", marginBottom: "1.5em" }}
                fullWidth
                variant="outlined"
            >
                <TextField
                    disabled={isLoading}
                    id="UIN"
                    name="UIN"
                    type="text"
                    size="medium"
                    value={formData.UIN}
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
                onClick={handleFormSubmission}
                type="submit"
            >
                Add Participant
            </Button>

            {isLoading && (
                <LinearProgress sx={{ width: "161.5px", height: "5px" }} />
            )}
        </Box>
    );
}
