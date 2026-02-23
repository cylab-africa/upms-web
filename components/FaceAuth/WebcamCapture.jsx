import { useCallback, useRef, useState } from "react";
import Webcam from "react-webcam";
import { Box, Button, CircularProgress, Alert, IconButton, Tooltip } from "@mui/material";
import { CameraAlt, CameraswitchRounded } from "@mui/icons-material";
import { WEBCAM_CONFIG, FACING_MODES } from "../../utils/faceAuthHelpers";

export default function WebcamCapture({ onCapture, disabled = false, width, height }) {
    const webcamRef = useRef(null);
    const [isCameraReady, setIsCameraReady] = useState(false);
    const [cameraError, setCameraError] = useState(null);
    const [facingMode, setFacingMode] = useState(WEBCAM_CONFIG.facingMode);

    const isBackCamera = facingMode === FACING_MODES.BACK;

    const videoConstraints = {
        width: width || WEBCAM_CONFIG.width,
        height: height || WEBCAM_CONFIG.height,
        facingMode,
    };

    const handleToggleCamera = useCallback(() => {
        setIsCameraReady(false);
        setFacingMode((prev) => (prev === FACING_MODES.FRONT ? FACING_MODES.BACK : FACING_MODES.FRONT));
    }, []);

    const handleCapture = useCallback(() => {
        if (webcamRef.current) {
            const screenshot = webcamRef.current.getScreenshot();
            if (screenshot && onCapture) {
                onCapture(screenshot);
            }
        }
    }, [onCapture]);

    const handleUserMedia = () => {
        setIsCameraReady(true);
        setCameraError(null);
    };

    const handleUserMediaError = () => {
        setCameraError("Camera access denied or not available. Please allow camera permissions.");
        setIsCameraReady(false);
    };

    return (
        <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
            {cameraError && (
                <Alert severity="error" sx={{ width: "100%" }}>
                    {cameraError}
                </Alert>
            )}

            <Box
                sx={{
                    position: "relative",
                    width: videoConstraints.width,
                    height: videoConstraints.height,
                    maxWidth: "100%",
                    backgroundColor: "grey.900",
                    borderRadius: 2,
                    overflow: "hidden",
                    border: "2px solid",
                    borderColor: isCameraReady ? "primary.main" : "grey.400",
                }}
            >
                {!isCameraReady && !cameraError && (
                    <Box
                        sx={{
                            position: "absolute",
                            inset: 0,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            zIndex: 1,
                        }}
                    >
                        <CircularProgress color="primary" />
                    </Box>
                )}

                <Webcam
                    key={facingMode}
                    ref={webcamRef}
                    audio={false}
                    screenshotFormat={WEBCAM_CONFIG.screenshotFormat}
                    screenshotQuality={WEBCAM_CONFIG.screenshotQuality}
                    videoConstraints={videoConstraints}
                    onUserMedia={handleUserMedia}
                    onUserMediaError={handleUserMediaError}
                    style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                    }}
                    mirrored={!isBackCamera}
                />

                {/* Face guide overlay */}
                {isCameraReady && (
                    <Box
                        sx={{
                            position: "absolute",
                            inset: 0,
                            pointerEvents: "none",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                        }}
                    >
                        <Box
                            sx={{
                                width: 200,
                                height: 260,
                                border: "2px dashed rgba(255,255,255,0.5)",
                                borderRadius: "50%",
                            }}
                        />
                    </Box>
                )}

                {/* Camera switch button */}
                {isCameraReady && (
                    <Tooltip title={isBackCamera ? "Switch to front camera" : "Switch to back camera"}>
                        <IconButton
                            onClick={handleToggleCamera}
                            disabled={disabled}
                            sx={{
                                position: "absolute",
                                top: 8,
                                right: 8,
                                zIndex: 2,
                                color: "white",
                                backgroundColor: "rgba(0, 0, 0, 0.45)",
                                backdropFilter: "blur(4px)",
                                "&:hover": {
                                    backgroundColor: "rgba(0, 0, 0, 0.65)",
                                },
                                transition: "transform 0.3s ease",
                            }}
                        >
                            <CameraswitchRounded />
                        </IconButton>
                    </Tooltip>
                )}
            </Box>

            <Button
                variant="contained"
                startIcon={<CameraAlt />}
                onClick={handleCapture}
                disabled={disabled || !isCameraReady}
                size="large"
                sx={{ minWidth: 160, textTransform: "none" }}
            >
                Capture Photo
            </Button>
        </Box>
    );
}
