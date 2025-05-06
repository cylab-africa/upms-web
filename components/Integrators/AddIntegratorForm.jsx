import {
    Alert,
    AlertTitle,
    Box,
    Dialog,
    DialogContent,
    DialogTitle,
    Divider,
    Fade,
    FormControl,
    IconButton,
    InputAdornment,
    LinearProgress,
    MenuItem,
    Paper,
    Select,
    TextField,
    Tooltip,
    Typography,
    alpha,
} from "@mui/material";
import { useState } from "react";
import { useSelector } from "react-redux";
import { selectCurrentId } from "../../lib/features/auth/authSlice";
import { useAddIntegratorMutation } from "../../lib/features/integrators/integratorsSlice";
import NotificationManager from "../../lib/NotificationManager";
import Button from "../Button/Button";

import {
    BusinessCenterOutlined,
    ContentCopyOutlined,
    DataObjectOutlined,
    EmailOutlined,
    HelpOutlineRounded,
} from "@mui/icons-material";

export default function AddIntegratorForm({ onClose, webhookTypes }) {
    const currentUserId = useSelector(selectCurrentId);

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        webhookUrl: "",
        webhookUrlType: "",
        createdBy: currentUserId,
    });

    const [addIntegrator, { isLoading, error }] = useAddIntegratorMutation();
    const [createdIntegrator, setCreatedIntegrator] = useState(null);
    const [showPayloadPreview, setShowPayloadPreview] = useState(false);

    const handleChange = (evt) => {
        setFormData((prev) => ({
            ...prev,
            [evt.target.name]: evt.target.value,
        }));
    };

    const copyToClipboard = (text) => {
        navigator.clipboard.writeText(text);
        NotificationManager.notify({
            message: "Copied to clipboard!",
            type: "success",
        });
    };

    const handleFormSubmission = async () => {
        try {
            const result = await addIntegrator(formData).unwrap();
            setCreatedIntegrator(result.data);

            NotificationManager.notify({
                message: result.message || "Integrator added successfully",
                type: "success",
            });
        } catch (err) {
            NotificationManager.notify({
                message: err.data?.message || "Failed to add integrator",
                type: "error",
            });
        }
    };

    const handleClose = () => {
        if (onClose) onClose();
    };

    // Sample payload structure that will be sent to the webhook
    const samplePayload = {
        event: "transaction.created",
        timestamp: new Date().toISOString(),
        data: {
            id: "txn_12345",
            amount: 100.0,
            currency: "USD",
            status: "completed",
            customer: {
                id: "cus_67890",
                email: "customer@example.com",
            },
            metadata: {
                reference: "INV-001",
            },
        },
    };

    if (createdIntegrator) {
        return (
            <Fade in={true}>
                <Paper elevation={0} sx={{ p: 3, borderRadius: 2, width: "100%", maxWidth: 500 }}>
                    <Typography variant="h5" fontWeight="500" gutterBottom>
                        Integrator Created
                    </Typography>

                    <Alert
                        severity="success"
                        variant="outlined"
                        sx={{
                            mb: 3,
                            mt: 2,
                            borderRadius: 1.5,
                            "& .MuiAlert-icon": { alignItems: "center" },
                        }}
                    >
                        <AlertTitle sx={{ fontWeight: 500 }}>Save your keys now</AlertTitle>
                        API key is only shown once and cannot be retrieved later
                    </Alert>

                    <Box sx={{ mb: 4 }}>
                        <Typography variant="subtitle1" sx={{ fontWeight: 500, mb: 1.5 }}>
                            Integrator Details
                        </Typography>
                        <Box
                            sx={{
                                p: 2,
                                bgcolor: "background.paper",
                                borderRadius: 1.5,
                                boxShadow: "0px 2px 4px rgba(0, 0, 0, 0.05)",
                            }}
                        >
                            <Box
                                sx={{
                                    display: "flex",
                                    alignItems: "flex-start",
                                    flexWrap: "wrap",
                                    gap: 3,
                                }}
                            >
                                <Typography variant="body2" sx={{ mb: 2, display: "flex", alignItems: "center" }}>
                                    <strong>Name:</strong>
                                    <Box component="span" sx={{ ml: 1 }}>
                                        {createdIntegrator.name}
                                    </Box>
                                </Typography>

                                <Typography variant="body2" sx={{ mb: 2, display: "flex", alignItems: "center" }}>
                                    <strong>Email:</strong>
                                    <Box component="span" sx={{ ml: 1 }}>
                                        {createdIntegrator.email}
                                    </Box>
                                </Typography>
                            </Box>

                            <Typography
                                variant="body2"
                                sx={{ mb: 2, display: "flex", alignItems: "center", wordBreak: "break-all" }}
                            >
                                <strong>Webhook URL:</strong>
                                <Box component="span" sx={{ ml: 1 }}>
                                    {createdIntegrator.webhookUrl}
                                </Box>
                            </Typography>

                            {createdIntegrator.webhookUrlType && (
                                <Typography variant="body2" sx={{ mb: 2, display: "flex", alignItems: "center" }}>
                                    <strong>Method:</strong>
                                    <Box component="span" sx={{ ml: 1 }}>
                                        {createdIntegrator.webhookUrlType}
                                    </Box>
                                </Typography>
                            )}

                            <Divider sx={{ my: 2 }} />

                            <Box sx={{ mb: 3 }}>
                                <Box
                                    sx={{
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "space-between",
                                        mb: 1,
                                    }}
                                >
                                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                        API Key
                                    </Typography>
                                    <IconButton
                                        size="small"
                                        onClick={() => copyToClipboard(createdIntegrator.apiKey)}
                                        sx={{ color: "primary.main" }}
                                    >
                                        <ContentCopyOutlined fontSize="small" />
                                    </IconButton>
                                </Box>

                                <TextField
                                    fullWidth
                                    variant="outlined"
                                    size="small"
                                    value={createdIntegrator.apiKey}
                                    multiline
                                    rows={2}
                                    InputProps={{
                                        readOnly: true,
                                        sx: {
                                            fontFamily: "monospace",
                                            fontSize: "0.9rem",
                                            bgcolor: "#f5f5f5",
                                            borderRadius: 1,
                                            "& .MuiOutlinedInput-input": {
                                                overflow: "visible",
                                                textOverflow: "clip",
                                                whiteSpace: "normal",
                                                wordBreak: "break-all",
                                            },
                                        },
                                    }}
                                />
                            </Box>

                            <Box>
                                <Box
                                    sx={{
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "space-between",
                                        mb: 1,
                                    }}
                                >
                                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                        Access Key
                                    </Typography>
                                    <IconButton
                                        size="small"
                                        onClick={() => copyToClipboard(createdIntegrator.accessKey)}
                                        sx={{ color: "primary.main" }}
                                    >
                                        <ContentCopyOutlined fontSize="small" />
                                    </IconButton>
                                </Box>

                                <TextField
                                    fullWidth
                                    variant="outlined"
                                    size="small"
                                    value={createdIntegrator.accessKey}
                                    multiline
                                    rows={2}
                                    InputProps={{
                                        readOnly: true,
                                        sx: {
                                            fontFamily: "monospace",
                                            fontSize: "0.9rem",
                                            bgcolor: "#f5f5f5",
                                            borderRadius: 1,
                                            "& .MuiOutlinedInput-input": {
                                                overflow: "visible",
                                                textOverflow: "clip",
                                                whiteSpace: "normal",
                                                wordBreak: "break-all",
                                            },
                                        },
                                    }}
                                />
                            </Box>
                        </Box>
                    </Box>

                    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <Button
                            variant="outlined"
                            color="primary"
                            onClick={() => setShowPayloadPreview(true)}
                            startIcon={<DataObjectOutlined />}
                            sx={{ px: 2, borderRadius: 1 }}
                        >
                            View Payload
                        </Button>
                        <Button onClick={handleClose} variant="contained" sx={{ px: 3, borderRadius: 1 }}>
                            Close
                        </Button>
                    </Box>
                </Paper>
            </Fade>
        );
    }

    return (
        <Fade in={true}>
            <Paper elevation={0} sx={{ p: 3, borderRadius: 2, width: "100%", maxWidth: 500 }}>
                <Box
                    component="form"
                    onSubmit={(e) => {
                        e.preventDefault();
                        handleFormSubmission();
                    }}
                    sx={{ width: "100%" }}
                >
                    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
                        <Typography variant="h5" fontWeight="500">
                            Add Integrator
                        </Typography>
                        <Tooltip title="View sample payload" arrow>
                            <IconButton
                                size="small"
                                color="primary"
                                onClick={() => setShowPayloadPreview(true)}
                                sx={{
                                    bgcolor: (theme) => alpha(theme.palette.primary.main, 0.08),
                                    "&:hover": {
                                        bgcolor: (theme) => alpha(theme.palette.primary.main, 0.15),
                                    },
                                }}
                            >
                                <DataObjectOutlined fontSize="small" />
                            </IconButton>
                        </Tooltip>
                    </Box>

                    {error && (
                        <Alert severity="error" sx={{ mt: 2, borderRadius: 1 }}>
                            {error.data?.message}
                        </Alert>
                    )}

                    <Box py={2}>
                        <Divider />
                    </Box>

                    <FormControl sx={{ mt: 1, mb: 3 }} fullWidth variant="outlined">
                        <TextField
                            disabled={isLoading}
                            id="name"
                            name="name"
                            size="medium"
                            value={formData.name}
                            onChange={handleChange}
                            fullWidth
                            label="Integrator Name"
                            variant="outlined"
                            required
                            placeholder="Enter a name for this integrator"
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <BusinessCenterOutlined color="action" fontSize="small" />
                                    </InputAdornment>
                                ),
                                sx: { borderRadius: 1 },
                            }}
                        />
                    </FormControl>

                    {/* Email Field */}
                    <FormControl sx={{ mb: 3 }} fullWidth variant="outlined">
                        <TextField
                            disabled={isLoading}
                            id="email"
                            name="email"
                            type="email"
                            size="medium"
                            value={formData.email}
                            onChange={handleChange}
                            fullWidth
                            label="Email Address"
                            variant="outlined"
                            required
                            placeholder="Enter contact email address"
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <EmailOutlined color="action" fontSize="small" />
                                    </InputAdornment>
                                ),
                                sx: { borderRadius: 1 },
                            }}
                        />
                    </FormControl>

                    {/* Webhook URL and Method in horizontal layout */}
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 3 }}>
                        <FormControl fullWidth variant="outlined">
                            <Typography variant="body2" sx={{ mb: 0.5 }}>
                                Webhook URL
                            </Typography>
                            <TextField
                                disabled={isLoading}
                                id="webhookUrl"
                                name="webhookUrl"
                                type="url"
                                size="small"
                                value={formData.webhookUrl}
                                onChange={handleChange}
                                fullWidth
                                placeholder="https://example.com/webhook"
                                variant="outlined"
                                required
                                sx={{
                                    "& .MuiOutlinedInput-root": {
                                        borderRadius: "8px",
                                    },
                                    fontSize: "0.875rem",
                                }}
                            />
                        </FormControl>
                        <FormControl sx={{ minWidth: "120px" }} variant="outlined">
                            <Typography variant="body2" sx={{ mb: 0.5 }}>
                                Method
                            </Typography>
                            <Select
                                disabled={isLoading}
                                id="webhookUrlType"
                                name="webhookUrlType"
                                size="small"
                                value={formData.webhookUrlType}
                                onChange={handleChange}
                                displayEmpty
                                required
                                fullWidth
                                sx={{
                                    borderRadius: "8px",
                                    "& .MuiOutlinedInput-notchedOutline": {
                                        borderColor: "rgba(0, 0, 0, 0.23)",
                                    },
                                    fontSize: "0.875rem",
                                }}
                            >
                                <MenuItem disabled value="">
                                    Method
                                </MenuItem>
                                {webhookTypes?.map((type) => (
                                    <MenuItem key={type} value={type}>
                                        {type}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </Box>

                    <Box sx={{ mt: 3 }}>
                        <Alert
                            severity="info"
                            variant="outlined"
                            sx={{
                                borderRadius: 1.5,
                                "& .MuiAlert-icon": { alignItems: "center" },
                            }}
                        >
                            API and Access keys will be generated automatically and shown only once after creation.
                        </Alert>
                    </Box>

                    <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 2, mt: 4 }}>
                        <Button
                            variant="outlined"
                            color="inherit"
                            onClick={handleClose}
                            disabled={isLoading}
                            sx={{ px: 3, borderRadius: 1 }}
                        >
                            Cancel
                        </Button>
                        <Button type="submit" disabled={isLoading} sx={{ px: 3, borderRadius: 1 }}>
                            {isLoading ? "Creating..." : "Add Integrator"}
                        </Button>
                    </Box>

                    {isLoading && (
                        <LinearProgress
                            sx={{
                                width: "100%",
                                height: "4px",
                                mt: 3,
                                borderRadius: 2,
                            }}
                        />
                    )}
                </Box>

                {/* Payload Preview Dialog */}
                <Dialog
                    open={showPayloadPreview}
                    onClose={() => setShowPayloadPreview(false)}
                    PaperProps={{
                        sx: { borderRadius: "12px", maxWidth: "600px" },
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
                            <DataObjectOutlined color="primary" />
                            <Typography variant="h6">Webhook Payload Preview</Typography>
                        </Box>
                        <IconButton
                            size="small"
                            onClick={() => copyToClipboard(JSON.stringify(samplePayload, null, 2))}
                            color="primary"
                        >
                            <ContentCopyOutlined fontSize="small" />
                        </IconButton>
                    </DialogTitle>
                    <Divider />
                    <DialogContent sx={{ bgcolor: alpha("#000", 0.03) }}>
                        <Typography variant="body2" sx={{ mb: 2, display: "flex", alignItems: "center", gap: 0.5 }}>
                            <HelpOutlineRounded fontSize="small" color="action" />
                            This is a sample of the data your webhook endpoint will receive
                        </Typography>
                        <Paper
                            elevation={0}
                            sx={{
                                p: 2,
                                bgcolor: alpha("#000", 0.02),
                                border: "1px solid",
                                borderColor: "divider",
                                borderRadius: "8px",
                                fontFamily: "monospace",
                                fontSize: "0.85rem",
                                overflowX: "auto",
                            }}
                        >
                            <pre style={{ margin: 0 }}>{JSON.stringify(samplePayload, null, 2)}</pre>
                        </Paper>
                        <Typography variant="body2" sx={{ mt: 2, color: "text.secondary" }}>
                            Your webhook endpoint should return a 2xx status code to acknowledge receipt.
                        </Typography>
                    </DialogContent>
                </Dialog>
            </Paper>
        </Fade>
    );
}
