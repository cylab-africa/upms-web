import { CssBaseline } from "@mui/material";
import { ThemeProvider } from "@mui/material/styles";
import { AppWrapper } from "../context/AppContext";
import "../styles/globals.scss";
import theme from "../styles/theme";
import { Toaster } from "sonner";
import StoreProvider from "../lib/StoreProvider";

function Application({ Component, pageProps }) {
    return (
        <StoreProvider>
            <Toaster richColors position="bottom-right" />

            <AppWrapper>
                <ThemeProvider theme={theme}>
                    <CssBaseline />
                    <Component {...pageProps} />
                </ThemeProvider>
            </AppWrapper>
        </StoreProvider>
    );
}

export default Application;
