import { ArrowBack, CheckCircle, Close as CloseIcon, Email, LockReset, Security } from "@mui/icons-material";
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
    Step,
    StepLabel,
    Stepper,
    TextField,
    Typography,
} from "@mui/material";
import { useState } from "react";
import NotificationManager from "../../lib/NotificationManager";
import { useForgotPasswordMutation, useResetPasswordMutation } from "../../lib/features/user/userSlice";

const ForgotPasswordModal = ({ open, onClose }) => {
    const [activeStep, setActiveStep] = useState(0);
    const [formData, setFormData] = useState({
        email: "",
        resetCode: "",
        newPassword: "",
        confirmPassword: "",
    });
    const [errors, setErrors] = useState({});

    const [forgotPassword, { isLoading: isSendingEmail }] = useForgotPasswordMutation();
    const [resetPassword, { isLoading: isResetting }] = useResetPasswordMutation();

    const steps = ["Enter Email", "Verify Code", "Reset Password"];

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

    const validateEmail = () => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const newErrors = {};

        if (!formData.email) {
            newErrors.email = "Email is required";
        } else if (!emailRegex.test(formData.email)) {
            newErrors.email = "Please enter a valid email address";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const validateResetCode = () => {
        const newErrors = {};

        if (!formData.resetCode) {
            newErrors.resetCode = "Reset code is required";
        } else if (formData.resetCode.length !== 6) {
            newErrors.resetCode = "Reset code must be 6 digits";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const validateNewPassword = () => {
        const newErrors = {};

        if (!formData.newPassword) {
            newErrors.newPassword = "New password is required";
        } else if (formData.newPassword.length < 8) {
            newErrors.newPassword = "Password must be at least 8 characters long";
        } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(formData.newPassword)) {
            newErrors.newPassword = "Password must contain uppercase, lowercase, and number";
        }

        if (!formData.confirmPassword) {
            newErrors.confirmPassword = "Please confirm your new password";
        } else if (formData.newPassword !== formData.confirmPassword) {
            newErrors.confirmPassword = "Passwords do not match";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSendResetEmail = async () => {
        if (!validateEmail()) return;

        try {
            await forgotPassword({
                email: formData.email,
            }).unwrap();

            NotificationManager.notify({
                message: "Reset code sent to your email!",
                type: "success",
            });

            setActiveStep(1);
        } catch (error) {
            console.error("Forgot password error:", error);
            NotificationManager.notify({
                message: error?.data?.message || "Failed to send reset email",
                type: "error",
            });

            if (error?.data?.field) {
                setErrors({
                    [error.data.field]: error.data.message,
                });
            }
        }
    };

    const handleVerifyCode = async () => {
        if (!validateResetCode()) return;

        // Just move to next step for code verification
        // The actual verification happens when resetting password
        setActiveStep(2);
    };

    const handleResetPassword = async () => {
        if (!validateNewPassword()) return;

        try {
            await resetPassword({
                email: formData.email,
                reset_code: formData.resetCode,
                new_password: formData.newPassword,
                confirm_password: formData.confirmPassword,
            }).unwrap();

            NotificationManager.notify({
                message: "Password reset successfully! Please login with your new password.",
                type: "success",
            });

            handleClose();
        } catch (error) {
            console.error("Reset password error:", error);
            NotificationManager.notify({
                message: error?.data?.message || "Failed to reset password",
                type: "error",
            });

            if (error?.data?.field) {
                setErrors({
                    [error.data.field]: error.data.message,
                });
            }
        }
    };

    const handleBack = () => {
        setActiveStep((prev) => prev - 1);
        setErrors({});
    };

    const handleClose = () => {
        setActiveStep(0);
        setFormData({
            email: "",
            resetCode: "",
            newPassword: "",
            confirmPassword: "",
        });
        setErrors({});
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

    const renderStepContent = () => {
        switch (activeStep) {
            case 0:
                return (
                    <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
                        <Alert severity="info">
                            Enter your email address and we&apos;ll send you a reset code to create a new password.
                        </Alert>

                        <TextField
                            fullWidth
                            label="Email Address"
                            type="email"
                            value={formData.email}
                            onChange={handleInputChange("email")}
                            error={!!errors.email}
                            helperText={errors.email}
                            disabled={isSendingEmail}
                            InputProps={{
                                startAdornment: <Email sx={{ mr: 1, color: "text.secondary" }} />,
                            }}
                        />
                    </Box>
                );

            case 1:
                return (
                    <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
                        <Alert severity="info">
                            We&apos;ve sent a 6-digit reset code to <strong>{formData.email}</strong>. Please check your
                            email and enter the code below.
                        </Alert>

                        <TextField
                            fullWidth
                            label="Reset Code"
                            type="text"
                            value={formData.resetCode}
                            onChange={handleInputChange("resetCode")}
                            error={!!errors.resetCode}
                            helperText={errors.resetCode || "Enter the 6-digit code from your email"}
                            disabled={isResetting}
                            inputProps={{
                                maxLength: 6,
                                style: { textAlign: "center", fontSize: "1.5rem", letterSpacing: "0.5rem" },
                            }}
                            InputProps={{
                                startAdornment: <Security sx={{ mr: 1, color: "text.secondary" }} />,
                            }}
                        />

                        <Typography variant="caption" color="text.secondary" sx={{ textAlign: "center" }}>
                            Didn&apos;t receive the code? Check your spam folder or
                            <Button
                                variant="text"
                                size="small"
                                onClick={() => setActiveStep(0)}
                                sx={{ ml: 0.5, textTransform: "none" }}
                            >
                                try a different email
                            </Button>
                        </Typography>
                    </Box>
                );

            case 2:
                return (
                    <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
                        <Alert severity="success">Code verified! Now create your new password.</Alert>

                        {/* New Password */}
                        <Box>
                            <TextField
                                fullWidth
                                label="New Password"
                                type="password"
                                value={formData.newPassword}
                                onChange={handleInputChange("newPassword")}
                                error={!!errors.newPassword}
                                helperText={errors.newPassword}
                                disabled={isResetting}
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
                            type="password"
                            value={formData.confirmPassword}
                            onChange={handleInputChange("confirmPassword")}
                            error={!!errors.confirmPassword}
                            helperText={errors.confirmPassword}
                            disabled={isResetting}
                        />

                        {/* Password Requirements */}
                        <Alert severity="info">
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
                            </Box>
                        </Alert>
                    </Box>
                );

            default:
                return null;
        }
    };

    const getActionButtons = () => {
        const isLoading = isSendingEmail || isResetting;

        switch (activeStep) {
            case 0:
                return (
                    <>
                        <Button onClick={handleClose} variant="outlined" disabled={isLoading}>
                            Cancel
                        </Button>
                        <Button
                            onClick={handleSendResetEmail}
                            variant="contained"
                            disabled={isLoading || !formData.email}
                            startIcon={isLoading ? <CircularProgress size={16} /> : <Email />}
                        >
                            {isLoading ? "Sending..." : "Send Reset Code"}
                        </Button>
                    </>
                );

            case 1:
                return (
                    <>
                        <Button onClick={handleBack} variant="outlined" startIcon={<ArrowBack />} disabled={isLoading}>
                            Back
                        </Button>
                        <Button
                            onClick={handleVerifyCode}
                            variant="contained"
                            disabled={isLoading || !formData.resetCode}
                            startIcon={<Security />}
                        >
                            Verify Code
                        </Button>
                    </>
                );

            case 2:
                return (
                    <>
                        <Button onClick={handleBack} variant="outlined" startIcon={<ArrowBack />} disabled={isLoading}>
                            Back
                        </Button>
                        <Button
                            onClick={handleResetPassword}
                            variant="contained"
                            disabled={isLoading || !formData.newPassword || !formData.confirmPassword}
                            startIcon={isLoading ? <CircularProgress size={16} /> : <CheckCircle />}
                        >
                            {isLoading ? "Resetting..." : "Reset Password"}
                        </Button>
                    </>
                );

            default:
                return null;
        }
    };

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
                <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 3 }}>
                    <LockReset color="primary" />
                    <Typography variant="h6">Reset Password</Typography>
                </Box>
                <IconButton onClick={handleClose} size="small" disabled={isSendingEmail || isResetting}>
                    <CloseIcon />
                </IconButton>
            </DialogTitle>

            <DialogContent sx={{ pt: 2 }}>
                {/* Stepper */}
                <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
                    {steps.map((label) => (
                        <Step key={label}>
                            <StepLabel>{label}</StepLabel>
                        </Step>
                    ))}
                </Stepper>

                {/* Step Content */}
                {renderStepContent()}
            </DialogContent>

            <DialogActions sx={{ p: 3, pt: 2, gap: 1 }}>{getActionButtons()}</DialogActions>
        </Dialog>
    );
};

export default ForgotPasswordModal;
