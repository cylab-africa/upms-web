import {
    Alert,
    AlertTitle,
    Box,
    Dialog,
    DialogContent,
    DialogTitle,
    Divider,
    FormControl,
    IconButton,
    LinearProgress,
    MenuItem,
    Paper,
    Select,
    Stack,
    TextField,
    Tooltip,
    Typography,
    alpha,
} from "@mui/material";
import { useEffect, useState } from "react";
import NotificationManager from "../../lib/NotificationManager";
import Button from "../Button/Button";

import { 
    ContentCopyOutlined, 
    DataObjectOutlined, 
    HelpOutlineRounded, 
    KeyOutlined, 
    SaveOutlined, 
    WarningAmberRounded 
} from "@mui/icons-material";
import {
    useRegenerateApiKeyMutation,
    useUpdateIntegratorMutation,
} from "../../lib/features/integrators/integratorsSlice";

export default function EditIntegratorForm({ onClose, integrator, webhookTypes }) {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        webhookUrl: "",
        webhookUrlType: "",
    });

    const [updateIntegrator, { isLoading: isUpdating, error: updateError }] = useUpdateIntegratorMutation();
    const [regenerateApiKey, { isLoading: isRegenerating }] = useRegenerateApiKeyMutation();

    const [newApiKey, setNewApiKey] = useState(null);
    const [showRegenerateWarning, setShowRegenerateWarning] = useState(false);
    const [showPayloadPreview, setShowPayloadPreview] = useState(false);

    useEffect(() => {
        if (integrator) {
            setFormData({
                name: integrator.name || "",
                email: integrator.email || "",
                webhookUrl: integrator.webhookUrl || "",
                webhookUrlType: integrator.webhookUrlType || "",
            });
        }
    }, [integrator]);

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
            const result = await updateIntegrator({
                integratorId: integrator._id,
                data: formData,
            }).unwrap();

            NotificationManager.notify({
                message: result.message || "Integrator updated successfully",
                type: "success",
            });

            if (onClose) onClose();
        } catch (err) {
            NotificationManager.notify({
                message: err.data?.message || "Failed to update integrator",
                type: "error",
            });
        }
    };

    const confirmRegenerateApiKey = () => {
        setShowRegenerateWarning(true);
    };

    const handleRegenerateApiKey = async () => {
        setShowRegenerateWarning(false);
        try {
            const result = await regenerateApiKey(integrator._id).unwrap();

            setNewApiKey(result.data?.apiKey);

            NotificationManager.notify({
                message: result.message || "API key regenerated successfully",
                type: "success",
            });
        } catch (err) {
            NotificationManager.notify({
                message: err.data?.message || "Failed to regenerate API key",
                type: "error",
            });
        }
    };

    const loading = isUpdating || isRegenerating;

    // Sample payload structure that will be sent to the webhook
    const samplePayload = {
        event: "transaction.created",
        timestamp: new Date().toISOString(),
        data: {
            id: "txn_12345",
            amount: 100.00,
            currency: "USD",
            status: "completed",
            customer: {
                id: "cus_67890",
                email: "customer@example.com"
            },
            metadata: {
                reference: "INV-001"
            }
        }
    };

    return (
        <Box sx={{ width: "100%", maxWidth: 550 }}>
            <Box sx={{ mb: 3, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <Typography variant="h5" sx={{ fontWeight: 600, color: "primary.main" }}>
                    Edit Integrator
                </Typography>
            </Box>

            {updateError && (
                <Alert severity="error" sx={{ mt: 1, mb: 2, borderRadius: "8px" }}>
                    {updateError.data?.message}
                </Alert>
            )}

            {/* Info section */}
            <Paper
                elevation={0}
                sx={{
                    p: 2,
                    mb: 3,
                    borderRadius: "10px",
                    bgcolor: (theme) => alpha(theme.palette.background.paper, 0.7),
                    border: "1px solid",
                    borderColor: "divider",
                }}
            >
                <Stack spacing={1}>
                    <Typography variant="body2" sx={{ display: "flex", alignItems: "center" }}>
                        <Box component="span" sx={{ fontWeight: 600, minWidth: 110 }}>
                            Created:
                        </Box>
                        {new Date(integrator.createdAt).toLocaleString()}
                    </Typography>

                    {integrator.updatedAt && (
                        <Typography variant="body2" sx={{ display: "flex", alignItems: "center" }}>
                            <Box component="span" sx={{ fontWeight: 600, minWidth: 110 }}>
                                Last Updated:
                            </Box>
                            {new Date(integrator.updatedAt).toLocaleString()}
                        </Typography>
                    )}
                </Stack>
            </Paper>

            {newApiKey && (
                <Alert
                    severity="warning"
                    variant="filled"
                    sx={{
                        mt: 2,
                        mb: 3,
                        borderRadius: "10px",
                    }}
                >
                    <AlertTitle sx={{ fontWeight: 600 }}>New API Key Generated</AlertTitle>
                    <Typography variant="body2" sx={{ mb: 1.5 }}>
                        This key will only be shown once. Save it now!
                    </Typography>
                    <Box
                        sx={{
                            display: "flex",
                            width: "100%",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: 2,
                        }}
                    >
                        <TextField
                            fullWidth
                            variant="outlined"
                            size="small"
                            value={newApiKey}
                            InputProps={{
                                readOnly: true,
                                sx: {
                                    fontFamily: "monospace",
                                    fontSize: "0.85rem",
                                    bgcolor: "#fff",
                                    borderRadius: "6px",
                                    py: 0.5,
                                    minWidth: "320px",
                                    "& .MuiOutlinedInput-notchedOutline": {
                                        borderColor: "rgba(0, 0, 0, 0.12)",
                                    },
                                    "& .MuiOutlinedInput-input": {
                                        overflow: "visible",
                                        textOverflow: "clip",
                                        whiteSpace: "normal",
                                        wordBreak: "break-all",
                                    },
                                },
                            }}
                        />
                        <Box sx={{ alignSelf: "flex-end", mt: 1 }}>
                            <IconButton
                                onClick={() => copyToClipboard(newApiKey)}
                                sx={{
                                    bgcolor: "background.paper",
                                    "&:hover": {
                                        bgcolor: "background.default",
                                    },
                                }}
                            >
                                <ContentCopyOutlined />
                            </IconButton>
                        </Box>
                    </Box>
                </Alert>
            )}

            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    handleFormSubmission();
                }}
            >
                <Paper
                    elevation={0}
                    sx={{
                        p: 3,
                        mb: 3,
                        borderRadius: "10px",
                        boxShadow: "0 2px 12px rgba(0, 0, 0, 0.08)",
                    }}
                >
                    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
                        <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                            Integrator Settings
                        </Typography>
                        <Tooltip title="View sample payload" arrow>
                            <IconButton 
                                size="small" 
                                color="primary" 
                                onClick={() => setShowPayloadPreview(true)}
                                sx={{ 
                                    bgcolor: (theme) => alpha(theme.palette.primary.main, 0.08),
                                    '&:hover': {
                                        bgcolor: (theme) => alpha(theme.palette.primary.main, 0.15),
                                    }
                                }}
                            >
                                <DataObjectOutlined fontSize="small" />
                            </IconButton>
                        </Tooltip>
                    </Box>

                    <FormControl sx={{ mb: 2.5 }} fullWidth variant="outlined">
                        <Typography variant="body2" sx={{ mb: 0.5 }}>
                            Name
                        </Typography>
                        <TextField
                            disabled={loading}
                            id="name"
                            name="name"
                            size="small"
                            value={formData.name}
                            onChange={handleChange}
                            fullWidth
                            placeholder="Enter integrator name"
                            variant="outlined"
                            required
                            sx={{
                                "& .MuiOutlinedInput-root": {
                                    borderRadius: "8px",
                                },
                            }}
                        />
                    </FormControl>

                    <FormControl sx={{ mb: 2.5 }} fullWidth variant="outlined">
                        <Typography variant="body2" sx={{ mb: 0.5 }}>
                            Email
                        </Typography>
                        <TextField
                            disabled={loading}
                            id="email"
                            name="email"
                            type="email"
                            size="small"
                            value={formData.email}
                            onChange={handleChange}
                            fullWidth
                            placeholder="Enter contact email"
                            variant="outlined"
                            required
                            sx={{
                                "& .MuiOutlinedInput-root": {
                                    borderRadius: "8px",
                                },
                            }}
                        />
                    </FormControl>

                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        <FormControl fullWidth variant="outlined">
                            <Typography variant="body2" sx={{ mb: 0.5 }}>
                                Webhook URL
                            </Typography>
                            <TextField
                                disabled={loading}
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
                                disabled={loading}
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
                </Paper>

                <Box sx={{ mt: 4, display: "flex", justifyContent: "space-between" }}>
                    <Button
                        variant="outlined"
                        color="primary"
                        startIcon={<KeyOutlined />}
                        onClick={confirmRegenerateApiKey}
                        disabled={loading}
                        sx={{
                            borderRadius: "8px",
                            textTransform: "none",
                            px: 2,
                        }}
                    >
                        {isRegenerating ? "Regenerating..." : "Regenerate API Key"}
                    </Button>

                    <Box sx={{ display: "flex", gap: 2 }}>
                        <Button
                            type="submit"
                            disabled={loading}
                            startIcon={<SaveOutlined />}
                            sx={{
                                borderRadius: "8px",
                                textTransform: "none",
                                boxShadow: 2,
                            }}
                        >
                            {isUpdating ? "Saving..." : "Save Changes"}
                        </Button>
                    </Box>
                </Box>

                {loading && (
                    <Box sx={{ mt: 3, borderRadius: "4px", overflow: "hidden" }}>
                        <LinearProgress sx={{ height: "4px" }} />
                    </Box>
                )}
            </form>

            {/* API Key Regeneration Warning Dialog */}
            <Dialog 
                open={showRegenerateWarning} 
                onClose={() => setShowRegenerateWarning(false)}
                PaperProps={{
                    sx: { borderRadius: "12px", maxWidth: "500px" }
                }}
            >
                <DialogTitle sx={{ 
                    display: "flex", 
                    alignItems: "center", 
                    gap: 1.5,
                    color: "warning.dark",
                    pb: 1
                }}>
                    <WarningAmberRounded color="warning" />
                    Regenerate API Key?
                </DialogTitle>
                <DialogContent>
                    <Alert severity="warning" sx={{ mb: 2, borderRadius: "8px" }}>
                        This action cannot be undone. Your current API key will be invalidated immediately.
                    </Alert>
                    <Typography variant="body2" sx={{ mb: 2, color: "text.secondary" }}>
                        Regenerating your API key will:
                    </Typography>
                    <ul style={{ paddingLeft: "1.5rem", marginTop: 0 }}>
                        <li>
                            <Typography variant="body2" sx={{ mb: 0.5 }}>
                                Immediately revoke the existing API key
                            </Typography>
                        </li>
                        <li>
                            <Typography variant="body2" sx={{ mb: 0.5 }}>
                                Generate a new key that you&apos;ll need to update in your systems
                            </Typography>
                        </li>
                        <li>
                            <Typography variant="body2">
                                Cause service interruption until you update the key
                            </Typography>
                        </li>
                    </ul>
                    <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1, mt: 3 }}>
                        <Button 
                            variant="outlined" 
                            onClick={() => setShowRegenerateWarning(false)}
                            sx={{ borderRadius: "8px" }}
                        >
                            Cancel
                        </Button>
                        <Button 
                            color="warning"
                            onClick={handleRegenerateApiKey}
                            sx={{ borderRadius: "8px" }}
                        >
                            Regenerate Key
                        </Button>
                    </Box>
                </DialogContent>
            </Dialog>

            {/* Payload Preview Dialog */}
            <Dialog 
                open={showPayloadPreview} 
                onClose={() => setShowPayloadPreview(false)}
                PaperProps={{
                    sx: { borderRadius: "12px", maxWidth: "600px" }
                }}
            >
                <DialogTitle sx={{ 
                    display: "flex", 
                    alignItems: "center", 
                    justifyContent: "space-between",
                    pb: 1
                }}>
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
                    <Paper elevation={0} sx={{ 
                        p: 2, 
                        bgcolor: alpha("#000", 0.02), 
                        border: "1px solid",
                        borderColor: "divider",
                        borderRadius: "8px",
                        fontFamily: "monospace",
                        fontSize: "0.85rem",
                        overflowX: "auto"
                    }}>
                        <pre style={{ margin: 0 }}>
                            {JSON.stringify(samplePayload, null, 2)}
                        </pre>
                    </Paper>
                    <Typography variant="body2" sx={{ mt: 2, color: "text.secondary" }}>
                        Your webhook endpoint should return a 2xx status code to acknowledge receipt.
                    </Typography>
                </DialogContent>
            </Dialog>
        </Box>
    );
}