import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  palette: {
    primary: {
      main: "#7C0000",
    },
  },
  typography: {
    fontFamily: ["Lato", "Arial", "sans-serif"].join(","),
  },
});

export default theme;
