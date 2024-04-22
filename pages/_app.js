import "../styles/globals.scss";
import "react-toastify/dist/ReactToastify.css";
import { AppWrapper } from "../context/AppContext";

import { ThemeProvider } from "@mui/material/styles";
import { CssBaseline } from "@mui/material";
import theme from "../styles/theme";

function Application({ Component, pageProps }) {
  return (
    <AppWrapper>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <Component {...pageProps} />
      </ThemeProvider>
    </AppWrapper>
  );
}

export default Application;
