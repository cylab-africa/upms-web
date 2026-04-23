/**
 * Camera facing modes
 */
export const FACING_MODES = {
    FRONT: "user",
    BACK: "environment",
};

/**
 * Webcam configuration constants
 */
export const WEBCAM_CONFIG = {
    width: 640,
    height: 480,
    facingMode: FACING_MODES.FRONT,
    screenshotFormat: "image/jpeg",
    screenshotQuality: 0.92,
};

/**
 * Validates that a base64 string is a valid image
 */
export const isValidBase64Image = (base64String) => {
    if (!base64String || typeof base64String !== "string") return false;
    return base64String.startsWith("data:image/");
};

/**
 * Extracts just the base64 data portion (strips the data:image prefix)
 */
export const extractBase64Data = (dataUrl) => {
    if (!dataUrl) return "";
    const parts = dataUrl.split(",");
    return parts.length > 1 ? parts[1] : dataUrl;
};
