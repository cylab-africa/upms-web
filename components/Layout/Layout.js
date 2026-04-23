import Box from "@mui/material/Box";
import { useAppContext } from "../../context/AppContext";
import AppBar from "../AppBar/AppBar";
import Footer from "../Footer";
import Meta from "../Meta";
import NavDrawer from "../NavDrawer/NavDrawer";
import ReloadPageView from "../ReloadPageView";

export default function Layout({ children, user_role, title, appBarTitle = "" }) {
    const { isLoading } = useAppContext();
    return (
        <>
            <Meta title={title} />
            <Box sx={{ display: "flex" }}>
                <NavDrawer user_role={user_role} />
                <Box
                    component="main"
                    sx={{
                        flexGrow: 1,
                        minWidth: 0,
                        backgroundColor: "#f5f5f5",
                        minHeight: "100vh",
                        display: "flex",
                        flexDirection: "column",
                    }}
                >
                    <AppBar title={appBarTitle || title} />
                    {isLoading && <ReloadPageView />}
                    {!isLoading && (
                        <Box
                            component="section"
                            sx={{
                                flexGrow: 1,
                                py: 3,
                                px: { xs: 1.5, sm: 2, md: 3 },
                            }}
                            // maxWidth={"xl"}
                            minHeight={"80vh"}
                            margin={"auto"}
                            width="100%"
                        >
                            {children}
                        </Box>
                    )}
                    <Footer />
                </Box>
            </Box>
        </>
    );
}
