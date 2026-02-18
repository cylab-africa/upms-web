import { Business, CalendarToday, CheckCircle, Close as CloseIcon, Email, Person, Send } from "@mui/icons-material";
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
    TextField,
    Typography,
} from "@mui/material";
import { useState } from "react";
import NotificationManager from "../../lib/NotificationManager";
import { useRequestDemoMutation } from "../../lib/features/auth/authApi";

const RequestDemoModal = ({ open, onClose }) => {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        organization: "",
        preffered_date: "",
        message: "",
    });
    const [errors, setErrors] = useState({});
    const [showSuccess, setShowSuccess] = useState(false);
    const [requestDemo, { isLoading: isSubmitting }] = useRequestDemoMutation();

    const handleInputChange = (field) => (event) => {
        const value = event.target.value;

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

    const validateForm = () => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const newErrors = {};

        // Name validation
        if (!formData.name.trim()) {
            newErrors.name = "Name is required";
        } else if (formData.name.trim().length < 2) {
            newErrors.name = "Name must be at least 2 characters";
        }

        // Email validation
        if (!formData.email.trim()) {
            newErrors.email = "Email is required";
        } else if (!emailRegex.test(formData.email.trim())) {
            newErrors.email = "Please enter a valid email address";
        }

        // Organization validation (required)
        if (!formData.organization.trim()) {
            newErrors.organization = "Organization is required";
        } else if (formData.organization.trim().length < 2) {
            newErrors.organization = "Organization must be at least 2 characters";
        }

        // Preferred date validation (required)
        if (!formData.preffered_date) {
            newErrors.preffered_date = "Preferred date is required";
        } else {
            const selectedDate = new Date(formData.preffered_date);
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            if (selectedDate < today) {
                newErrors.preffered_date = "Date cannot be in the past";
            }
        }

        // Message validation (required)
        if (!formData.message.trim()) {
            newErrors.message = "Message is required";
        } else if (formData.message.trim().length < 10) {
            newErrors.message = "Message must be at least 10 characters";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async () => {
        if (!validateForm()) {
            NotificationManager.notify({
                message: "Please fix the form errors",
                type: "error",
            });
            return;
        }

        try {
            const demoRequestData = {
                name: formData.name.trim(),
                email: formData.email.trim(),
                organization: formData.organization.trim(),
                preffered_date: formData.preffered_date,
                message: formData.message.trim(),
            };

            // Submit demo request to backend
            await requestDemo(demoRequestData).unwrap();

            // Send notification to Google Chat (non-blocking)
            try {
                const response = await fetch("/api/notify-google-chat", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(demoRequestData),
                });

                if (!response.ok) {
                    console.warn("Failed to send Google Chat notification, but demo request was successful");
                }
            } catch (notificationError) {
                // Log but don't fail the entire request if notification fails
                console.warn("Google Chat notification error:", notificationError);
            }

            // Show success dialog
            setShowSuccess(true);
        } catch (error) {
            console.error("Demo request error:", error);

            const errorMessage = error?.data?.message || error?.message || "Failed to submit demo request";

            NotificationManager.notify({
                message: errorMessage,
                type: "error",
            });

            // Handle specific field errors
            if (error?.data?.field) {
                setErrors({
                    [error.data.field]: error.data.message,
                });
            }
        }
    };

    const handleClose = () => {
        if (isSubmitting) return;

        setFormData({
            name: "",
            email: "",
            organization: "",
            preffered_date: "",
            message: "",
        });
        setErrors({});
        setShowSuccess(false);
        onClose();
    };

    const handleSuccessClose = () => {
        setShowSuccess(false);
        handleClose();
    };

    return (
        <>
            <Dialog
                open={open}
                onClose={!isSubmitting ? handleClose : undefined}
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
                        pb: 2,
                    }}
                >
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        <Send color="primary" />
                        <Typography variant="h6">Request a Demo</Typography>
                    </Box>
                    <IconButton onClick={handleClose} size="small" disabled={isSubmitting}>
                        <CloseIcon />
                    </IconButton>
                </DialogTitle>

                <DialogContent sx={{ pt: 2 }}>
                    <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
                        <Alert severity="info">
                            Fill out the form and we&apos;ll get in touch with you to schedule a demo.
                        </Alert>

                        {/* Name */}
                        <TextField
                            fullWidth
                            label="Full Name"
                            type="text"
                            value={formData.name}
                            onChange={handleInputChange("name")}
                            error={!!errors.name}
                            helperText={errors.name}
                            disabled={isSubmitting}
                            required
                            autoComplete="name"
                            InputProps={{
                                startAdornment: <Person sx={{ mr: 1, color: "text.secondary" }} />,
                            }}
                        />

                        {/* Email */}
                        <TextField
                            fullWidth
                            label="Email Address"
                            type="email"
                            value={formData.email}
                            onChange={handleInputChange("email")}
                            error={!!errors.email}
                            helperText={errors.email}
                            disabled={isSubmitting}
                            required
                            autoComplete="email"
                            InputProps={{
                                startAdornment: <Email sx={{ mr: 1, color: "text.secondary" }} />,
                            }}
                        />

                        {/* Organization */}
                        <TextField
                            fullWidth
                            label="Organization"
                            type="text"
                            value={formData.organization}
                            onChange={handleInputChange("organization")}
                            error={!!errors.organization}
                            helperText={errors.organization}
                            disabled={isSubmitting}
                            required
                            autoComplete="organization"
                            InputProps={{
                                startAdornment: <Business sx={{ mr: 1, color: "text.secondary" }} />,
                            }}
                        />

                        {/* Preferred Date */}
                        <TextField
                            fullWidth
                            label="Preferred Date"
                            type="date"
                            value={formData.preffered_date}
                            onChange={handleInputChange("preffered_date")}
                            error={!!errors.preffered_date}
                            helperText={errors.preffered_date || "Select your preferred date for the demo"}
                            disabled={isSubmitting}
                            required
                            InputLabelProps={{
                                shrink: true,
                            }}
                            InputProps={{
                                startAdornment: <CalendarToday sx={{ mr: 1, color: "text.secondary" }} />,
                            }}
                            inputProps={{
                                min: new Date().toISOString().split("T")[0],
                            }}
                        />

                        {/* Message */}
                        <TextField
                            fullWidth
                            label="Message"
                            multiline
                            rows={3}
                            value={formData.message}
                            onChange={handleInputChange("message")}
                            error={!!errors.message}
                            helperText={errors.message || "Tell us more about your needs or any specific requirements"}
                            disabled={isSubmitting}
                            required
                            placeholder="Tell us about your organization and what you'd like to see in the demo..."
                        />
                    </Box>
                </DialogContent>

                <DialogActions sx={{ p: 3, pt: 2, gap: 1 }}>
                    <Button onClick={handleClose} variant="outlined" disabled={isSubmitting}>
                        Cancel
                    </Button>
                    <Button
                        onClick={handleSubmit}
                        variant="contained"
                        disabled={
                            isSubmitting ||
                            !formData.name.trim() ||
                            !formData.email.trim() ||
                            !formData.organization.trim() ||
                            !formData.preffered_date ||
                            !formData.message.trim()
                        }
                        startIcon={isSubmitting ? <CircularProgress size={16} /> : <Send />}
                    >
                        {isSubmitting ? "Submitting..." : "Submit Request"}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Success Dialog */}
            <Dialog
                open={showSuccess}
                onClose={handleSuccessClose}
                maxWidth="sm"
                fullWidth
                PaperProps={{
                    sx: { borderRadius: 2, textAlign: "center", py: 2 },
                }}
            >
                <DialogContent>
                    <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2, py: 2 }}>
                        <CheckCircle sx={{ fontSize: 80, color: "success.main" }} />
                        <Typography variant="h5" fontWeight="bold">
                            Request Submitted Successfully!
                        </Typography>
                        <Typography variant="body1" color="text.secondary">
                            Thank you for your interest! Our admin team will review your demo request and contact you
                            shortly.
                        </Typography>
                    </Box>
                </DialogContent>
                <DialogActions sx={{ justifyContent: "center", pb: 3 }}>
                    <Button onClick={handleSuccessClose} variant="contained" size="large">
                        Got it
                    </Button>
                </DialogActions>
            </Dialog>
        </>
    );
};

export default RequestDemoModal;
