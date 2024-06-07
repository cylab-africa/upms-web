import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  palette: {
    primary: {
      main: "#009246",
      light: "#33a76b",
      dark: "#006631",
      contrastText: "#fff",
    },
    secondary: {
      light: "#999999",
      main: "#808080",
      dark: "#595959",
      contrastText: "#000",
    },
  },
  typography: {
    // fontFamily: ["Lato", "Arial", "sans-serif"].join(","),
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
});

export default theme;
