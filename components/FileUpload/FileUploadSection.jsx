import { Close, InfoOutlined } from "@mui/icons-material";
import {
    Box,
    Button,
    Dialog,
    DialogContent,
    IconButton,
    Paper,
    Tooltip,
    Typography,
} from "@mui/material";
import { Download, Upload } from "lucide-react";
import Image from "next/image";
import React, { useState } from "react";

const sampleFiles = {
    fileIntegrators: {
        previewImage: "/sample-files/integrators.png",
        sampleUrl:
            "https://example.com/sample-sheet",
    },
    fileCoordinators: {
        previewImage: "/sample-files/coordinators.png",
        sampleUrl:
            "https://example.com/sample-sheet",
    },
    fileProducts: {
        previewImage: "/sample-files/products.png",
        sampleUrl:
            "https://example.com/sample-sheet",
    },
    fileBeneficiaries: {
        previewImage: "/sample-files/beneficiaries-sample.png",
        sampleUrl:
            "https://example.com/sample-sheet",
    },
    fileCitizens: {
        previewImage: "/sample-files/citizens.png",
        sampleUrl:
            "https://example.com/sample-sheet",
    },
};

const FileUploadSection = ({ field, label, value, onChange, error }) => {
    const [open, setOpen] = useState(false);

    const handleSampleDownload = () => {
        window.open(sampleFiles[field].sampleUrl, "_blank");
    };

    const handleImageClick = () => {
        setOpen(true);
    };

    const handleClose = () => {
        setOpen(false);
    };
    return (
        <Box sx={{ mb: 3 }}>
            <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
                <Typography variant="subtitle2">{label}</Typography>
                <Tooltip
                    title={
                        <Box
                            sx={{
                                p: 2,
                                maxWidth: 500,
                                backgroundColor: "white",
                            }}
                        >
                            <Image
                                src={sampleFiles[field].previewImage}
                                alt="File format preview"
                                style={{
                                    width: "100%",
                                    borderRadius: 8,
                                    marginBottom: 2,
                                    cursor: "pointer",
                                }}
                                width={500}
                                height={200}
                                onClick={handleImageClick}
                            />
                            <Button
                                variant="contained"
                                onClick={handleSampleDownload}
                                startIcon={<Download />}
                                fullWidth
                            >
                                Download Sample File
                            </Button>
                        </Box>
                    }
                >
                    <IconButton size="small">
                        <InfoOutlined size={16} />
                    </IconButton>
                </Tooltip>
            </Box>

            <Dialog open={open} onClose={handleClose} maxWidth="lg">
                <IconButton
                    aria-label="close"
                    onClick={handleClose}
                    sx={{
                        position: "absolute",
                        right: 8,
                        top: 8,
                        color: "secondary",
                    }}
                >
                    <Close />
                </IconButton>
                <DialogContent dividers>
                    <Image
                        src={sampleFiles[field].previewImage}
                        alt="File format preview (enlarged)"
                        style={{
                            width: "100%",
                            height: "auto",
                            borderRadius: 8,
                        }}
                        width={800}
                        height={600}
                    />
                </DialogContent>
            </Dialog>

            <Paper
                elevation={0}
                sx={{
                    p: 2,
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
                        startIcon={<Upload />}
                        sx={{ mt: 1 }}
                    >
                        Choose File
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
};

export default FileUploadSection;
