import { Close as CloseIcon } from "@mui/icons-material";
import { Alert, Box, IconButton, LinearProgress, Modal, Typography } from "@mui/material";
import Image from "next/image";
import { useState } from "react";
import { useVerifyFaceMutation } from "../../lib/features/faceAuth/faceAuthApi";
import NotificationManager from "../../lib/NotificationManager";
import CapturePreview from "./CapturePreview";
import VerificationResult from "./VerificationResult";
import WebcamCapture from "./WebcamCapture";

export default function FaceVerificationModal({ open, onClose, user, programId }) {
    const [capturedImage, setCapturedImage] = useState(null);
    const [verificationResult, setVerificationResult] = useState(null);
    const [error, setError] = useState(null);

    const [verifyFace, { isLoading: isVerifying }] = useVerifyFaceMutation();

    const handleCapture = (screenshot) => {
        setCapturedImage(screenshot);
        setError(null);
    };

    const handleRetake = () => {
        setCapturedImage(null);
        setError(null);
    };

    const handleRetry = () => {
        setCapturedImage(null);
        setVerificationResult(null);
        setError(null);
    };

    const handleConfirm = async () => {
        try {
            setError(null);
            const result = await verifyFace({
                programId,
                email: user.email || user.uin,
                image: capturedImage,
            }).unwrap();

            const data = result.data || result;
            setVerificationResult({
                similarityScore: data.confidence,
                isMatch: data.verified || data.match_found,
            });

            if (data.verified || data.match_found) {
                NotificationManager.notify({
                    message: result.message || "Face verification successful!",
                    type: "success",
                });
            } else {
                NotificationManager.notify({
                    message: "Face did not match. Please try again.",
                    type: "warning",
                });
            }
        } catch (err) {
            setError(err?.data?.message || "Failed to verify face. Please try again.");
            NotificationManager.notify({
                message: err?.data?.message || "Failed to verify face.",
                type: "error",
            });
        }
    };

    const handleClose = (event, reason) => {
        if (reason === "backdropClick") return;
        setCapturedImage(null);
        setVerificationResult(null);
        setError(null);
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
                        <Box>
                            <Box sx={{ position: "relative", flexShrink: 0 }}>
                                {user?.imageUrl ? (
                                    <Box
                                        sx={{
                                            width: 56,
                                            height: 56,
                                            borderRadius: "50%",
                                            overflow: "hidden",
                                            border: "2px solid rgba(255, 255, 255, 0.7)",
                                            position: "relative",
                                        }}
                                    >
                                        <Image
                                            src={convertDriveLinkToDirectViewUrl(user.imageUrl)}
                                            alt="Participant Profile"
                                            fill
                                            unoptimized
                                            style={{ objectFit: "cover" }}
                                        />
                                    </Box>
                                ) : (
                                    <Box
                                        sx={{
                                            width: 56,
                                            height: 56,
                                            borderRadius: "50%",
                                            backgroundColor: "rgba(255, 255, 255, 0.2)",
                                            backdropFilter: "blur(8px)",
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            border: "2px solid rgba(255, 255, 255, 0.4)",
                                        }}
                                    >
                                        <Typography variant="h5" sx={{ color: "white", fontWeight: 700 }}>
                                            {(user?.fullName ||
                                                user?.metadata?.beneficiaryName ||
                                                "?")[0]?.toUpperCase()}
                                        </Typography>
                                    </Box>
                                )}
                            </Box>
                        </Box>

                        <Box sx={{ flex: 1, minWidth: 0 }}>
                            <Typography
                                variant="h6"
                                sx={{
                                    fontWeight: 700,
                                    color: "white",
                                    lineHeight: 1.3,
                                    overflow: "hidden",
                                    textOverflow: "ellipsis",
                                    whiteSpace: "nowrap",
                                }}
                            >
                                {user?.fullName || user?.metadata?.beneficiaryName || "Unknown Participant"}
                            </Typography>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 2, mt: 0.5 }}>
                                {user?.uin && (
                                    <Typography
                                        variant="caption"
                                        sx={{
                                            color: "rgba(255, 255, 255, 0.85)",
                                            fontWeight: 500,
                                            fontSize: "0.8rem",
                                        }}
                                    >
                                        UIN: {user.uin}
                                    </Typography>
                                )}
                                {user?.vid && (
                                    <Typography
                                        variant="caption"
                                        sx={{
                                            color: "rgba(255, 255, 255, 0.85)",
                                            fontWeight: 500,
                                            fontSize: "0.8rem",
                                        }}
                                    >
                                        VID: {user.vid}
                                    </Typography>
                                )}
                            </Box>
                        </Box>
                        {/* <Chip
                                               label="Face Registration"
                                               size="small"
                                               sx={{
                                                   ml: "auto",
                                                   backgroundColor: "rgba(255, 255, 255, 0.2)",
                                                   color: "white",
                                                   fontWeight: 700,
                                                   fontSize: "0.65rem",
                                                   height: 24,
                                                   letterSpacing: 1,
                                                   border: "1px solid rgba(255, 255, 255, 0.3)",
                                                   alignSelf: "flex-end",
                                               }}
                                           /> */}
                    </Box>
                </Box>

                {/* Content */}
                <Box p={4}>
                    {error && (
                        <Alert severity="error" sx={{ mb: 3 }}>
                            {error}
                        </Alert>
                    )}

                    {verificationResult ? (
                        <VerificationResult
                            similarityScore={verificationResult.similarityScore}
                            isMatch={verificationResult.isMatch}
                            onRetry={handleRetry}
                            onClose={handleClose}
                        />
                    ) : capturedImage ? (
                        <CapturePreview
                            imageSrc={capturedImage}
                            onRetake={handleRetake}
                            onConfirm={handleConfirm}
                            isLoading={isVerifying}
                        />
                    ) : (
                        <Box>
                            {/* <Typography variant="body2" color="text.secondary" sx={{ mb: 2, textAlign: "center" }}>
                                Position the participant&apos;s face within the guide for identity verification.
                            </Typography> */}
                            <WebcamCapture onCapture={handleCapture} disabled={isVerifying} />
                        </Box>
                    )}

                    {isVerifying && (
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
                                Verifying face against enrolled template...
                            </Typography>
                        </Box>
                    )}
                </Box>
            </Box>
        </Modal>
    );
}
