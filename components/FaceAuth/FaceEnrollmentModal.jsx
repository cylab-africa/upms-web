import { Close as CloseIcon } from "@mui/icons-material";
import { Alert, Box, Chip, IconButton, LinearProgress, Modal, TextField, Typography } from "@mui/material";
import Image from "next/image";
import { useState } from "react";
import { MdFace } from "react-icons/md";
import { useEnrollFaceMutation } from "../../lib/features/faceAuth/faceAuthApi";
import NotificationManager from "../../lib/NotificationManager";
import CapturePreview from "./CapturePreview";
import WebcamCapture from "./WebcamCapture";

export default function FaceEnrollmentModal({ open, onClose, user, programId }) {
    const [capturedImage, setCapturedImage] = useState(null);
    const [enrollmentSuccess, setEnrollmentSuccess] = useState(false);
    const [error, setError] = useState(null);
    const [standaloneIdentifier, setStandaloneIdentifier] = useState("");

    const isStandalone = !user || Object.keys(user).length === 0;

    const [enrollFace, { isLoading: isEnrolling }] = useEnrollFaceMutation();

    const handleCapture = (screenshot) => {
        setCapturedImage(screenshot);
        setError(null);
    };

    const handleRetake = () => {
        setCapturedImage(null);
        setError(null);
    };

    const enrollIdentifier = isStandalone ? standaloneIdentifier.trim() : user?.email || user?.uin;

    const handleConfirm = async () => {
        if (!enrollIdentifier) {
            setError("Please enter an email address.");
            return;
        }
        try {
            setError(null);
            const result = await enrollFace({
                programId,
                email: enrollIdentifier,
                image: capturedImage,
            }).unwrap();

            setEnrollmentSuccess(true);
            NotificationManager.notify({
                message: result.message || "Face enrolled successfully!",
                type: "success",
            });
        } catch (err) {
            setError(err?.data?.message || "Failed to enroll face. Please try again.");
            NotificationManager.notify({
                message: err?.data?.message || "Failed to enroll face.",
                type: "error",
            });
        }
    };

    const handleClose = (event, reason) => {
        if (reason === "backdropClick") return;
        setCapturedImage(null);
        setEnrollmentSuccess(false);
        setError(null);
        setStandaloneIdentifier("");
        onClose(event, reason);
    };

    function convertDriveLinkToDirectViewUrl(url) {
        if (!url) return url;
        let fileId = null;
        let match = url.match(/\/file\/d\/([^/?]+)/);
        if (match) fileId = match[1];
        if (!fileId) {
            match = url.match(/[?&]id=([^&]+)/);
            if (match) fileId = match[1];
        }
        if (fileId) return `https://drive.google.com/thumbnail?id=${fileId}&sz=w400`;
        return url;
    }

    return (
        <Modal
            open={open}
            onClose={handleClose}
            sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
            }}
        >
            <Box
                sx={{
                    position: "relative",
                    width: "90%",
                    maxWidth: 720,
                    maxHeight: "90vh",
                    bgcolor: "background.paper",
                    borderRadius: 1,
                    boxShadow: 24,
                    overflow: "auto",
                }}
            >
                {/* Header */}
                <Box
                    sx={{
                        background: (theme) =>
                            `linear-gradient(135deg, ${theme.palette.primary.dark} 0%, ${theme.palette.primary.main} 100%)`,
                        color: "white",
                        px: 3,
                        pt: 2.5,
                        pb: 3,
                        position: "relative",
                    }}
                >
                    <IconButton
                        onClick={handleClose}
                        sx={{
                            position: "absolute",
                            top: 8,
                            right: 8,
                            color: "white",
                            "&:hover": { backgroundColor: "rgba(255, 255, 255, 0.15)" },
                        }}
                    >
                        <CloseIcon />
                    </IconButton>

                    {/* User Info Row */}
                    <Box display="flex" alignItems="center" gap={2}>
                        <Box
                            sx={{
                                p: 1.5,
                                borderRadius: "50%",
                                backgroundColor: "rgba(255, 255, 255, 0.15)",
                                backdropFilter: "blur(10px)",
                            }}
                        >
                            <MdFace size={32} color="white" />
                        </Box>
                        <Box>
                            <Typography variant="h5" component="div" sx={{ fontWeight: 600, mb: 0.5 }}>
                                Face Enrollment
                            </Typography>
                            <Typography variant="body2" sx={{ opacity: 0.9 }}>
                                {isStandalone
                                    ? "Register a participant's face for verification"
                                    : user?.fullName || user?.metadata?.beneficiaryName || "Register participant face"}
                            </Typography>
                        </Box>
                    </Box>
                </Box>

                {/* Content */}
                <Box p={4}>
                    {error && (
                        <Alert severity="error" sx={{ mb: 3 }}>
                            {error}
                        </Alert>
                    )}

                    {enrollmentSuccess ? (
                        <Box sx={{ textAlign: "center", py: 4 }}>
                            <Box
                                sx={{
                                    width: 80,
                                    height: 80,
                                    borderRadius: "50%",
                                    backgroundColor: "success.light",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    margin: "0 auto",
                                    mb: 2,
                                }}
                            >
                                <MdFace size={48} color="#2E7D32" />
                            </Box>
                            <Typography variant="h6" fontWeight={600} color="success.main">
                                Face Enrolled Successfully
                            </Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                                {user?.fullName || "This participant"} is now ready for face verification.
                            </Typography>
                        </Box>
                    ) : capturedImage ? (
                        <CapturePreview
                            imageSrc={capturedImage}
                            onRetake={handleRetake}
                            onConfirm={handleConfirm}
                            isLoading={isEnrolling}
                        />
                    ) : (
                        <Box>
                            {isStandalone && (
                                <TextField
                                    fullWidth
                                    label="Participant Email"
                                    placeholder="Enter email address"
                                    value={standaloneIdentifier}
                                    onChange={(e) => setStandaloneIdentifier(e.target.value)}
                                    size="small"
                                    sx={{ mb: 3 }}
                                    disabled={isEnrolling}
                                    helperText="Enter the email of the participant to enroll"
                                />
                            )}
                            <WebcamCapture onCapture={handleCapture} disabled={isEnrolling} />
                        </Box>
                    )}

                    {isEnrolling && (
                        <Box sx={{ mt: 3 }}>
                            <LinearProgress
                                sx={{
                                    width: "100%",
                                    height: 6,
                                    borderRadius: 3,
                                    backgroundColor: "primary.light",
                                    "& .MuiLinearProgress-bar": {
                                        backgroundColor: "primary.main",
                                        borderRadius: 3,
                                    },
                                }}
                            />
                            <Typography
                                variant="caption"
                                color="text.secondary"
                                sx={{ display: "block", textAlign: "center", mt: 1, fontStyle: "italic" }}
                            >
                                Enrolling face...
                            </Typography>
                        </Box>
                    )}
                </Box>
            </Box>
        </Modal>
    );
}
