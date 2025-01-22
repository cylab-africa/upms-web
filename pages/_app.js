import { AppWrapper } from "../context/AppContext";
import { ThemeProvider } from "@mui/material/styles";
import { CssBaseline } from "@mui/material";
import theme from "../styles/theme";
import "../styles/globals.scss";
import "react-toastify/dist/ReactToastify.css";
import StoreProvider from "../lib/StoreProvider";

function Application({ Component, pageProps }) {
	return (
		<StoreProvider>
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