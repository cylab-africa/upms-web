// components/FileUpload/FileUploadSection.js
import {
    Box,
    Button,
    IconButton,
    Paper,
    Tooltip,
    Typography,
} from "@mui/material";
import { HelpCircle, Upload } from "lucide-react";

const FileUploadSection = ({
    field,
    label,
    helperText,
    value,
    onChange,
    error,
}) => (
    <Box marginTop="1rem">
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mb: 1 }}>
            <Typography variant="subtitle2">{label}</Typography>
            <Tooltip title={helperText}>
                <IconButton size="small">
                    <HelpCircle className="w-4 h-4" />
                </IconButton>
            </Tooltip>
        </Box>

        <Paper
            elevation={0}
            sx={{
                p: 3,
                mb: 3,
                border: "1px dashed #aaa",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                textAlign: "center",
                backgroundColor: "#fafafa",
                borderRadius: "8px",
            }}
        >
            <Typography variant="body2" color="textSecondary">
                Drag & drop a file here, or
            </Typography>
            <input
                type="file"
                accept=".csv,.xlsx"
                onChange={(e) => {
                    const file = e.target.files[0];
                    if (file) {
                        onChange(field, file);
                    }
                }}
                id={`${field}-upload`}
                style={{ display: "none" }}
            />
            <label htmlFor={`${field}-upload`}>
                <Button
                    variant="outlined"
                    color="primary"
                    component="span"
                    sx={{ mt: 1 }}
                >
                    <Upload style={{ marginRight: 8 }} /> Choose File
                </Button>
            </label>
            {value && (
                <Typography
                    variant="body2"
                    color="textSecondary"
                    sx={{ mt: 1 }}
                >
                    Selected file: <strong>{value.name}</strong>
                </Typography>
            )}
            {error && (
                <Typography variant="caption" color="error" sx={{ mt: 1 }}>
                    {error}
                </Typography>
            )}
        </Paper>
    </Box>
);

export default FileUploadSection;
