import {
    Divider,
    FormControl,
    FormHelperText,
    LinearProgress,
    TextField,
    Typography,
} from "@mui/material";
import Box from "@mui/material/Box";
import { useState } from "react";
import NotificationManager from "../../lib/NotificationManager";
import { useUpdateUserDataMutation } from "../../lib/features/user/userSlice";
import Button from "../Button/Button";

export default function EditUserForm({ onClose, user, label }) {
    const [formData, setFormData] = useState({
        full_name: user.full_name,
        email: user.email,
    });

    const [errorMessage, setErrorMessage] = useState("");

    const handleChange = (evt) => {
        setFormData({
            ...formData,
            [evt.target.name]: evt.target.value,
        });
    };

    const [updateUserData, { isLoading: isUserDataUpdated }] =
        useUpdateUserDataMutation();

    const handleFormSubmission = async (event) => {
        event.preventDefault();

        // Basic email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(formData.email)) {
            setErrorMessage("Please enter a valid email address");
            return;
        }

        try {
            const result = await updateUserData({
                userId: user._id,
                formData,
                userRole: user.role,
            }).unwrap();
            NotificationManager.notify({
                message: result.message || "User updated successfully!",
                type: "success",
            });
            if (onClose) onClose();
        } catch (error) {
            console.error("Update error:", error);
            setErrorMessage(error?.data?.message || "Error updating user!");
            NotificationManager.notify({
                message: error?.data?.message || "Error updating user!",
                type: "error",
            });
        }
    };
    return (
        <Box component="form" onSubmit={handleFormSubmission}>
            <Typography variant="h5">Edit {label}</Typography>
            {errorMessage !== "" && (
                <Typography
                    variant="subtitle2"
                    sx={{ color: "#f00" }}
                    component="div"
                >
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
                    required
                    disabled={isUserDataUpdated}
                    id="name"
                    name="full_name"
                    size="small"
                    onChange={handleChange}
                    value={formData.full_name}
                    fullWidth
                    label="Name"
                    variant="outlined"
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
                    required
                    disabled={isUserDataUpdated}
                    id="email"
                    name="email"
                    type="email"
                    size="small"
                    onChange={handleChange}
                    value={formData.email}
                    fullWidth
                    label="Email"
                    variant="outlined"
                />
                <FormHelperText margin="dense" id="emailLabel">
                    Enter email
                </FormHelperText>
            </FormControl>
            <Button type={"submit"} disabled={isUserDataUpdated}>
                Update {label}
            </Button>
            {isUserDataUpdated && (
                <LinearProgress sx={{ width: "150px", height: "5px" }} />
            )}
        </Box>
    );
}
