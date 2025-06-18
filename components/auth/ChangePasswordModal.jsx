import { CheckCircle, Close as CloseIcon, LockReset, Visibility, VisibilityOff } from "@mui/icons-material";
import {
    Alert,
    Box,
    Button,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    IconButton,
    InputAdornment,
    TextField,
    Typography,
} from "@mui/material";
import { useState } from "react";
import { useChangePasswordMutation } from "../../lib/features/user/userSlice";
import NotificationManager from "../../lib/NotificationManager";

const ChangePasswordModal = ({ open, onClose }) => {
    const [formData, setFormData] = useState({
        currentPassword: "",
        newPassword: "",
        confirm_password: "",
    });
    const [showPasswords, setShowPasswords] = useState({
        current: false,
        new: false,
        confirm: false,
    });
    const [errors, setErrors] = useState({});
    const [changePassword, { isLoading }] = useChangePasswordMutation();

    const handleInputChange = (field) => (event) => {
        setFormData((prev) => ({
            ...prev,
            [field]: event.target.value,
        }));

        // Clear error when user starts typing
        if (errors[field]) {
            setErrors((prev) => ({
                ...prev,
                [field]: "",
            }));
        }
    };

    const togglePasswordVisibility = (field) => {
        setShowPasswords((prev) => ({
            ...prev,
            [field]: !prev[field],
        }));
    };

    const validateForm = () => {
        const newErrors = {};

        if (!formData.currentPassword) {
            newErrors.currentPassword = "Current password is required";
        }

        if (!formData.newPassword) {
            newErrors.newPassword = "New password is required";
        } else if (formData.newPassword.length < 8) {
            newErrors.newPassword = "Password must be at least 8 characters long";
        } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(formData.newPassword)) {
            newErrors.newPassword = "Password must contain uppercase, lowercase, and number";
        }

        if (!formData.confirm_password) {
            newErrors.confirm_password = "Please confirm your new password";
        } else if (formData.newPassword !== formData.confirm_password) {
            newErrors.confirm_password = "Passwords do not match";
        }

        if (formData.currentPassword === formData.newPassword) {
            newErrors.newPassword = "New password must be different from current password";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!validateForm()) {
            return;
        }

        try {
            await changePassword({
                old_password: formData.currentPassword,
                new_password: formData.newPassword,
                confirm_password: formData.confirm_password,
            }).unwrap();

            NotificationManager.notify({
                message: "Password changed successfully!",
                type: "success",
            });

            handleClose();
        } catch (error) {
            console.error("Password change error:", error);
            NotificationManager.notify({
                message: error?.data?.message || "Failed to change password",
                type: "error",
            });

            // Handle specific API errors
            if (error?.data?.field) {
                setErrors({
                    [error.data.field]: error.data.message,
                });
            }
        }
    };

    const handleClose = () => {
        setFormData({
            currentPassword: "",
            newPassword: "",
            confirm_password: "",
        });
        setErrors({});
        setShowPasswords({
            current: false,
            new: false,
            confirm: false,
        });
        onClose();
    };

    const getPasswordStrength = (password) => {
        if (!password) return { score: 0, label: "", color: "grey" };

        let score = 0;
        if (password.length >= 8) score++;
        if (/[a-z]/.test(password)) score++;
        if (/[A-Z]/.test(password)) score++;
        if (/\d/.test(password)) score++;
        if (/[^a-zA-Z\d]/.test(password)) score++;

        const strength = {
            0: { label: "", color: "grey" },
            1: { label: "Very Weak", color: "error" },
            2: { label: "Weak", color: "warning" },
            3: { label: "Fair", color: "info" },
            4: { label: "Good", color: "success" },
            5: { label: "Strong", color: "success" },
        };

        return { score, ...strength[score] };
    };

    const passwordStrength = getPasswordStrength(formData.newPassword);

    return (
        <Dialog
            open={open}
            onClose={handleClose}
            maxWidth="sm"
            fullWidth
            PaperProps={{
                sx: { borderRadius: 2 },
            }}
        >
            <DialogTitle
                sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    pb: 1,
                }}
            >
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <LockReset color="primary" />
                    <Typography variant="h6">Change Password</Typography>
                </Box>
                <IconButton onClick={handleClose} size="small" disabled={isLoading}>
                    <CloseIcon />
                </IconButton>
            </DialogTitle>

            <form onSubmit={handleSubmit}>
                <DialogContent sx={{ pt: 2 }}>
                    <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
                        {/* Current Password */}
                        <TextField
                            fullWidth
                            label="Current Password"
                            type={showPasswords.current ? "text" : "password"}
                            value={formData.currentPassword}
                            onChange={handleInputChange("currentPassword")}
                            error={!!errors.currentPassword}
                            helperText={errors.currentPassword}
                            disabled={isLoading}
                            InputProps={{
                                endAdornment: (
                                    <InputAdornment position="end">
                                        <IconButton
                                            onClick={() => togglePasswordVisibility("current")}
                                            edge="end"
                                            size="small"
                                        >
                                            {showPasswords.current ? <VisibilityOff /> : <Visibility />}
                                        </IconButton>
                                    </InputAdornment>
                                ),
                            }}
                        />

                        {/* New Password */}
                        <Box>
                            <TextField
                                fullWidth
                                label="New Password"
                                type={showPasswords.new ? "text" : "password"}
                                value={formData.newPassword}
                                onChange={handleInputChange("newPassword")}
                                error={!!errors.newPassword}
                                helperText={errors.newPassword}
                                disabled={isLoading}
                                InputProps={{
                                    endAdornment: (
                                        <InputAdornment position="end">
                                            <IconButton
                                                onClick={() => togglePasswordVisibility("new")}
                                                edge="end"
                                                size="small"
                                            >
                                                {showPasswords.new ? <VisibilityOff /> : <Visibility />}
                                            </IconButton>
                                        </InputAdornment>
                                    ),
                                }}
                            />

                            {/* Password Strength Indicator */}
                            {formData.newPassword && (
                                <Box sx={{ mt: 1, display: "flex", alignItems: "center", gap: 1 }}>
                                    <Box
                                        sx={{
                                            flex: 1,
                                            height: 4,
                                            backgroundColor: "grey.200",
                                            borderRadius: 2,
                                            overflow: "hidden",
                                        }}
                                    >
                                        <Box
                                            sx={{
                                                width: `${(passwordStrength.score / 5) * 100}%`,
                                                height: "100%",
                                                backgroundColor: `${passwordStrength.color}.main`,
                                                transition: "all 0.3s ease",
                                            }}
                                        />
                                    </Box>
                                    <Typography
                                        variant="caption"
                                        color={`${passwordStrength.color}.main`}
                                        sx={{ minWidth: 60, textAlign: "right" }}
                                    >
                                        {passwordStrength.label}
                                    </Typography>
                                </Box>
                            )}
                        </Box>

                        {/* Confirm Password */}
                        <TextField
                            fullWidth
                            label="Confirm New Password"
                            type={showPasswords.confirm ? "text" : "password"}
                            value={formData.confirm_password}
                            onChange={handleInputChange("confirm_password")}
                            error={!!errors.confirm_password}
                            helperText={errors.confirm_password}
                            disabled={isLoading}
                            InputProps={{
                                endAdornment: (
                                    <InputAdornment position="end">
                                        <IconButton
                                            onClick={() => togglePasswordVisibility("confirm")}
                                            edge="end"
                                            size="small"
                                        >
                                            {showPasswords.confirm ? <VisibilityOff /> : <Visibility />}
                                        </IconButton>
                                    </InputAdornment>
                                ),
                            }}
                        />

                        {/* Password Requirements */}
                        <Alert severity="info" sx={{ mt: 1 }}>
                            <Typography variant="body2" sx={{ fontWeight: 500, mb: 1 }}>
                                Password Requirements:
                            </Typography>
                            <Box component="ul" sx={{ m: 0, pl: 2 }}>
                                <Typography component="li" variant="caption">
                                    At least 8 characters long
                                </Typography>
                                <Typography component="li" variant="caption">
                                    Contains uppercase and lowercase letters
                                </Typography>
                                <Typography component="li" variant="caption">
                                    Contains at least one number
                                </Typography>
                                <Typography component="li" variant="caption">
                                    Different from current password
                                </Typography>
                            </Box>
                        </Alert>
                    </Box>
                </DialogContent>

                <DialogActions sx={{ p: 3, pt: 2, gap: 1 }}>
                    <Button onClick={handleClose} variant="outlined" disabled={isLoading} sx={{ minWidth: 100 }}>
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        variant="contained"
                        disabled={
                            isLoading ||
                            !formData.currentPassword ||
                            !formData.newPassword ||
                            !formData.confirm_password
                        }
                        sx={{ minWidth: 120 }}
                        startIcon={isLoading ? <CircularProgress size={16} /> : <CheckCircle />}
                    >
                        {isLoading ? "Changing..." : "Change Password"}
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
};

export default ChangePasswordModal;
