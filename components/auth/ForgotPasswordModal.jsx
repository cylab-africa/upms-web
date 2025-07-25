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
    LinearProgress,
} from "@mui/material";
import { useState, useEffect } from "react";
import NotificationManager from "../../lib/NotificationManager";
import { useForgotPasswordMutation, useResetPasswordMutation } from "../../lib/features/user/userApi";

const ForgotPasswordModal = ({ open, onClose }) => {
    const [activeStep, setActiveStep] = useState(0);
    const [formData, setFormData] = useState({
        email: "",
        otp: "",
        newPassword: "",
        confirmPassword: "",
    });
    const [errors, setErrors] = useState({});
    const [countdown, setCountdown] = useState(0);

    const [forgotPassword, { isLoading: isSendingEmail, error: forgotPasswordError }] = useForgotPasswordMutation();
    const [resetPassword, { isLoading: isResetting, error: resetPasswordError }] = useResetPasswordMutation();

    const steps = ["Enter Email", "Enter OTP", "Reset Password"];

    // Countdown timer for resend OTP
    useEffect(() => {
        let timer;
        if (countdown > 0) {
            timer = setInterval(() => {
                setCountdown((prev) => prev - 1);
            }, 1000);
        }
        return () => clearInterval(timer);
    }, [countdown]);

    // Reset form when modal closes
    useEffect(() => {
        if (!open) {
            handleClose();
        }
    }, [handleClose, open]);

    const handleInputChange = (field) => (event) => {
        let value = event.target.value;

        // Format OTP input (numbers only)
        if (field === "otp") {
            value = value.replace(/\D/g, "").slice(0, 6);
        }

        setFormData((prev) => ({
            ...prev,
            [field]: value,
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

        if (!formData.email.trim()) {
            newErrors.email = "Email is required";
        } else if (!emailRegex.test(formData.email.trim())) {
            newErrors.email = "Please enter a valid email address";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const validateResetCode = () => {
        const newErrors = {};

        if (!formData.otp.trim()) {
            newErrors.otp = "OTP is required";
        } else if (formData.otp.length !== 6) {
            newErrors.otp = "OTP must be 6 digits";
        } else if (!/^\d{6}$/.test(formData.otp)) {
            newErrors.otp = "OTP must contain only numbers";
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
            const result = await forgotPassword({
                email: formData.email.trim(),
            }).unwrap();

            console.log("Forgot password result:", result);

            NotificationManager.notify({
                message: result?.message || "Reset code sent to your email!",
                type: "success",
            });

            setActiveStep(1);
            setCountdown(60); // 60 seconds countdown
        } catch (error) {
            console.error("Forgot password error:", error);

            const errorMessage = error?.data?.message || error?.message || "Failed to send reset email";

            NotificationManager.notify({
                message: errorMessage,
                type: "error",
            });

            // Handle specific field errors
            if (error?.data?.field) {
                setErrors({
                    [error.data.field]: error.data.message,
                });
            } else if (errorMessage.toLowerCase().includes("email")) {
                setErrors({
                    email: errorMessage,
                });
            }
        }
    };

    const handleVerifyCode = () => {
        if (!validateResetCode()) return;

        // Move to next step - actual verification happens during password reset
        setActiveStep(2);
    };

    const handleResetPassword = async () => {
        if (!validateNewPassword()) return;

        try {
            const result = await resetPassword({
                email: formData.email.trim(),
                otp: formData.otp.trim(),
                newPassword: formData.newPassword,
                confirmPassword: formData.confirmPassword,
            }).unwrap();

            NotificationManager.notify({
                message: result?.message || "Password reset successfully! Please login with your new password.",
                type: "success",
            });

            handleClose();
        } catch (error) {
            console.error("Reset password error:", error);

            const errorMessage = error?.data?.message || error?.message || "Failed to reset password";

            NotificationManager.notify({
                message: errorMessage,
                type: "error",
            });

            // Handle specific field errors
            if (error?.data?.field) {
                setErrors({
                    [error.data.field]: error.data.message,
                });
            } else {
                // Check if error is related to OTP
                if (errorMessage.toLowerCase().includes("otp") || errorMessage.toLowerCase().includes("code")) {
                    setErrors({
                        otp: errorMessage,
                    });
                } else if (errorMessage.toLowerCase().includes("password")) {
                    setErrors({
                        newPassword: errorMessage,
                    });
                } else {
                    // Generic error - show in OTP field as it's most likely the issue
                    setErrors({
                        otp: errorMessage,
                    });
                }
            }
        }
    };

    const handleResendCode = async () => {
        if (countdown > 0) return;

        try {
            await forgotPassword({
                email: formData.email.trim(),
            }).unwrap();

            NotificationManager.notify({
                message: "New reset code sent to your email!",
                type: "success",
            });

            setCountdown(60);
            setErrors({});
        } catch (error) {
            NotificationManager.notify({
                message: error?.data?.message || "Failed to resend code",
                type: "error",
            });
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
            otp: "",
            newPassword: "",
            confirmPassword: "",
        });
        setErrors({});
        setCountdown(0);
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
                            autoComplete="email"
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
                            value={formData.otp}
                            onChange={handleInputChange("otp")}
                            error={!!errors.otp}
                            helperText={errors.otp || "Enter the 6-digit code from your email"}
                            disabled={isResetting}
                            autoComplete="one-time-code"
                            inputProps={{
                                maxLength: 6,
                                pattern: "[0-9]*",
                                inputMode: "numeric",
                                style: { textAlign: "center", fontSize: "1.5rem", letterSpacing: "0.5rem" },
                            }}
                            InputProps={{
                                startAdornment: <Security sx={{ mr: 1, color: "text.secondary" }} />,
                            }}
                        />

                        <Box sx={{ textAlign: "center" }}>
                            <Typography variant="caption" color="text.secondary">
                                Didn&apos;t receive the code? Check your spam folder or{" "}
                            </Typography>
                            <Button
                                variant="text"
                                size="small"
                                onClick={handleResendCode}
                                disabled={countdown > 0 || isSendingEmail}
                                sx={{ textTransform: "none", p: 0, minWidth: "auto" }}
                            >
                                {countdown > 0 ? `resend in ${countdown}s` : "resend code"}
                            </Button>
                        </Box>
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
                                autoComplete="new-password"
                            />

                            {/* Password Strength Indicator */}
                            {formData.newPassword && (
                                <Box sx={{ mt: 1 }}>
                                    <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.5 }}>
                                        <Typography variant="caption" color="text.secondary">
                                            Password strength:
                                        </Typography>
                                        <Typography
                                            variant="caption"
                                            color={`${passwordStrength.color}.main`}
                                            sx={{ fontWeight: 600 }}
                                        >
                                            {passwordStrength.label}
                                        </Typography>
                                    </Box>
                                    <LinearProgress
                                        variant="determinate"
                                        value={(passwordStrength.score / 5) * 100}
                                        color={passwordStrength.color}
                                        sx={{
                                            height: 6,
                                            borderRadius: 3,
                                            bgcolor: "grey.200",
                                        }}
                                    />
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
                            autoComplete="new-password"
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
                            disabled={isLoading || !formData.email.trim()}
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
                            disabled={isLoading || formData.otp.length !== 6}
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
                            disabled={
                                isLoading ||
                                !formData.newPassword ||
                                !formData.confirmPassword ||
                                formData.newPassword !== formData.confirmPassword ||
                                passwordStrength.score < 3
                            }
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
            onClose={!isSendingEmail && !isResetting ? handleClose : undefined}
            maxWidth="sm"
            fullWidth
            PaperProps={{
                sx: { borderRadius: 2, maxHeight: "90vh" },
            }}
        >
            <DialogTitle
                sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    pb: 4,
                }}
            >
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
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
