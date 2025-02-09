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
import {
    useAddUserDataMutation,
    useGetUsersQuery,
} from "../../lib/features/user/userSlice";
import Button from "../Button/Button";

export default function AddUserForm({ role, label, onClose }) {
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

    const [addUserData, { isLoading: isUserDataAdded }] =
        useAddUserDataMutation();

    const handleFormSubmission = async (event) => {
        event.preventDefault();

        // Basic email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(formData.email)) {
            NotificationManager.notify({
                message: "Please enter a valid email address",
                type: "error",
            });
            return;
        }

        try {
            const result = await addUserData({
                formData: formData,
                userRole: role,
            }).unwrap();
            NotificationManager.notify({
                message: result.message || "User added successfully!",
                type: "success",
            });
            if (onClose) onClose();
        } catch (error) {
            NotificationManager.notify({
                message: error?.data?.message || "Error adding user!",
                type: "error",
            });
        }
    };

    return (
        <Box component="form" onSubmit={handleFormSubmission}>
            <Typography variant="h5">Add {label}</Typography>
            <Box py={2}>
                <Divider />
            </Box>
            <FormControl
                sx={{ marginTop: "0.5em", marginBottom: "0.5em" }}
                fullWidth
                variant="outlined"
            >
                <TextField
                    required
                    disabled={isUserDataAdded}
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
                    required
                    disabled={isUserDataAdded}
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
                    required
                    disabled={isUserDataAdded}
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
            <Button disabled={isUserDataAdded} type={"submit"}>
                Add {label}
            </Button>
            {isUserDataAdded && (
                <LinearProgress sx={{ width: "150px", height: "5px" }} />
            )}
        </Box>
    );
}
