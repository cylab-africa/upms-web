import { createTheme } from "@mui/material/styles";

const theme = createTheme({
    palette: {
        primary: {
            main: "#009647",
            light: "#33a76b",
            dark: "#006631",
            contrastText: "#fff",
        },
        secondary: {
            light: "#999999",
            main: "#6D6E71",
            dark: "#595959",
            contrastText: "#000",
        },
        // Add error, warning, info, success colors
        error: {
            main: "#f44336",
            light: "#e57373",
            dark: "#d32f2f",
        },
        warning: {
            main: "#ff9800",
            light: "#ffb74d",
            dark: "#f57c00",
        },
        info: {
            main: "#2196f3",
            light: "#64b5f6",
            dark: "#1976d2",
        },
        success: {
            main: "#4caf50",
            light: "#81c784",
            dark: "#388e3c",
        },
        // Background colors
        background: {
            default: "#fafafa",
            paper: "#fff",
        },
    },
    typography: {
        fontFamily: [
            "-apple-system",
            "BlinkMacSystemFont",
            '"Segoe UI"',
            "Roboto",
            '"Helvetica Neue"',
            "Arial",
            "sans-serif",
            '"Apple Color Emoji"',
            '"Segoe UI Emoji"',
            '"Segoe UI Symbol"',
        ].join(","),
        // Add consistent typography variants
        h1: {
            fontSize: "2.5rem",
            fontWeight: 600,
        },
        h2: {
            fontSize: "2rem",
            fontWeight: 600,
        },
        body2: {
            fontSize: 15,
            "@media (min-width:1700px)": {
                fontSize: 16,
            },
        },
    },
    breakpoints: {
        values: {
            xs: 0,
            sm: 600,
            md: 900,
            lg: 1200,
            xl: 1536,
            xxl: 1600,
        },
    },
    // Add spacing and shape
    spacing: 8,
    shape: {
        borderRadius: 8,
    },
    // Add component overrides
    components: {
        MuiButton: {
            styleOverrides: {
                root: {
                    textTransform: "none",
                    fontWeight: 600,
                },
            },
        },
    },
});

export default theme;
