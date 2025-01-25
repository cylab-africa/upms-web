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
import NotificationManager from "../../lib/NotificationManager";
import { useUpdateUserDataMutation } from "../../lib/features/user/userSlice";
import { useAppContext } from "../../context/AppContext";

export default function EditUserForm({ user, label }) {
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

    const handleFormSubmission = async () => {
        try {
            const result = await updateUserData({
                userId: user._id,
                formData: formData,
                userRole: user.role,
            }).unwrap();

            if (result.success) {
                NotificationManager.notify({
                    message: "User updated successfully!",
                    type: "success",
                });
            }
        } catch (error) {
            setErrorMessage(error?.data?.message);
            NotificationManager.notify({
                message: error?.data?.message || "Error updating user!",
                type: "error",
            });
        }
    };

    return (
        <Box component="form">
            <Typography variant="h5">Edit {label}</Typography>
            {errorMessage !== "" && (
                <Typography
                    variant="subtitle2"
                    sx={{ color: "#C00" }}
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
            <Button disabled={isUserDataUpdated} onClick={handleFormSubmission}>
                Update {label}
            </Button>
            {isUserDataUpdated && (
                <LinearProgress sx={{ width: "150px", height: "5px" }} />
            )}
        </Box>
    );
}
