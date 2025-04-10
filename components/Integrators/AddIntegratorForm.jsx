import { useState } from "react";
import {
    Box,
    TextField,
    FormControl,
    FormHelperText,
    Typography,
    LinearProgress,
    Divider,
    Alert,
    AlertTitle,
    InputAdornment,
    Tooltip,
    IconButton,
} from "@mui/material";
import Button from "../Button/Button";
import NotificationManager from "../../lib/NotificationManager";
import { ContentCopyOutlined, InfoOutlined } from "@mui/icons-material";
import { useAddIntegratorMutation } from "../../lib/features/integrators/integratorsSlice";

export default function AddIntegratorForm({ onClose }) {
    const [formData, setFormData] = useState({
        name: "",
        code: "",
    });

    const [addIntegrator, { isLoading, error }] = useAddIntegratorMutation();
    const [createdIntegrator, setCreatedIntegrator] = useState(null);
    const [showKeys, setShowKeys] = useState(false);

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

    if (createdIntegrator) {
        return (
            <Box sx={{ width: "100%", maxWidth: 500 }}>
                <Typography variant="h5" gutterBottom>
                    Integrator Created Successfully
                </Typography>

                <Alert severity="success" sx={{ mb: 3 }}>
                    <AlertTitle>Important - Save these keys!</AlertTitle>
                    The API key is only shown once. Please save it now as you won&apos;t be able to retrieve it later.
                </Alert>

                <Box sx={{ mb: 3 }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: "bold", mb: 1 }}>
                        Integrator Details
                    </Typography>
                    <Box
                        sx={{
                            border: "1px solid #e0e0e0",
                            borderRadius: 1,
                            p: 2,
                            bgcolor: "#f9f9f9",
                        }}
                    >
                        <Typography variant="body2" sx={{ mb: 1 }}>
                            <strong>Name:</strong> {createdIntegrator.name}
                        </Typography>
                        <Typography variant="body2" sx={{ mb: 1 }}>
                            <strong>Code:</strong> {createdIntegrator.code}
                        </Typography>

                        <Box
                            sx={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                mb: 1,
                            }}
                        >
                            <Typography variant="body2" sx={{ fontWeight: "bold" }}>
                                API Key:
                            </Typography>
                            <IconButton
                                size="small"
                                onClick={() => copyToClipboard(createdIntegrator.apiKey)}
                                sx={{ ml: 1 }}
                            >
                                <ContentCopyOutlined fontSize="small" />
                            </IconButton>
                        </Box>

                        <TextField
                            fullWidth
                            variant="outlined"
                            size="small"
                            value={createdIntegrator.apiKey}
                            InputProps={{
                                readOnly: true,
                                sx: { fontFamily: "monospace" },
                            }}
                            sx={{ mb: 2 }}
                        />

                        <Box
                            sx={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                mb: 1,
                            }}
                        >
                            <Typography variant="body2" sx={{ fontWeight: "bold" }}>
                                Access Key:
                            </Typography>
                            <IconButton
                                size="small"
                                onClick={() => copyToClipboard(createdIntegrator.accessKey)}
                                sx={{ ml: 1 }}
                            >
                                <ContentCopyOutlined fontSize="small" />
                            </IconButton>
                        </Box>

                        <TextField
                            fullWidth
                            variant="outlined"
                            size="small"
                            value={createdIntegrator.accessKey}
                            InputProps={{
                                readOnly: true,
                                sx: { fontFamily: "monospace" },
                            }}
                        />
                    </Box>
                </Box>

                <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 3 }}>
                    <Button onClick={handleClose}>Close</Button>
                </Box>
            </Box>
        );
    }

    return (
        <Box
            component="form"
            onSubmit={(e) => {
                e.preventDefault();
                handleFormSubmission();
            }}
            sx={{ width: "100%", maxWidth: 500 }}
        >
            <Typography variant="h5">Add Integrator</Typography>

            {error && (
                <Typography variant="subtitle2" sx={{ color: "#C00" }} mt={1}>
                    {error.data?.message}
                </Typography>
            )}

            <Box py={2}>
                <Divider />
            </Box>

            <FormControl sx={{ marginTop: "0.5em", marginBottom: "0.5em" }} fullWidth variant="outlined">
                <TextField
                    disabled={isLoading}
                    id="name"
                    name="name"
                    size="medium"
                    value={formData.name}
                    onChange={handleChange}
                    fullWidth
                    label="Name"
                    variant="outlined"
                    required
                    InputProps={{
                        endAdornment: (
                            <InputAdornment position="end">
                                <Tooltip title="Enter the integrator's name">
                                    <InfoOutlined color="action" fontSize="small" />
                                </Tooltip>
                            </InputAdornment>
                        ),
                    }}
                />
                <FormHelperText margin="dense" id="nameLabel">
                    Enter integrator name
                </FormHelperText>
            </FormControl>

            <FormControl sx={{ marginTop: "0.5em", marginBottom: "1.5em" }} fullWidth variant="outlined">
                <TextField
                    disabled={isLoading}
                    id="code"
                    name="code"
                    type="text"
                    size="medium"
                    value={formData.code}
                    onChange={handleChange}
                    fullWidth
                    label="Code (Optional)"
                    variant="outlined"
                    InputProps={{
                        endAdornment: (
                            <InputAdornment position="end">
                                <Tooltip title="Optional: Specify a custom code, or leave blank for auto-generation">
                                    <InfoOutlined color="action" fontSize="small" />
                                </Tooltip>
                            </InputAdornment>
                        ),
                    }}
                />
                <FormHelperText margin="dense" id="codeLabel">
                    Enter custom code (leave empty to auto-generate)
                </FormHelperText>
            </FormControl>

            <Box sx={{ mt: 2 }}>
                <Alert severity="info" sx={{ mb: 2 }}>
                    API and Access keys will be generated automatically and shown only once after creation.
                </Alert>
            </Box>

            <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 2, mt: 3 }}>
                <Button variant="outlined" color="secondary" onClick={handleClose} disabled={isLoading}>
                    Cancel
                </Button>
                <Button type="submit" disabled={isLoading}>
                    {isLoading ? "Creating..." : "Add Integrator"}
                </Button>
            </Box>

            {isLoading && <LinearProgress sx={{ width: "100%", height: "5px", mt: 2 }} />}
        </Box>
    );
}
