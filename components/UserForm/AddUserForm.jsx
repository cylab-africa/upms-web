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
import { useAddUserDataMutation } from "../../lib/features/user/userSlice";
import { useRouter } from "next/router";

export default function AddUserForm({ role, label }) {
    const [formData, setFormData] = useState({
        full_name: "",
        email: "",
        password: "",
    });

    const router = useRouter();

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
        try {
            const result = await addUserData({
                formData: formData,
                userRole: role,
            }).unwrap();
            console.log("result", result);

            if (result.success) {
                router.reload();
                NotificationManager.notify({
                    message: "User added successfully!",
                    type: "success",
                });
            }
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
            <Button disabled={isUserDataAdded} onClick={handleFormSubmission}>
                Add {label}
            </Button>
            {isUserDataAdded && (
                <LinearProgress sx={{ width: "150px", height: "5px" }} />
            )}
        </Box>
    );
}
