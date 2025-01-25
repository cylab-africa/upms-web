import Box from "@mui/material/Box";
import CssBaseline from "@mui/material/CssBaseline";
import React from "react";
import { useAppContext } from "../../context/AppContext";
import AppBar from "../AppBar/AppBar";
import Footer from "../Footer";
import Meta from "../Meta";
import NavDrawer from "../NavDrawer/NavDrawer";
import ReloadPageView from "../ReloadPageView";

export default function Layout({
    children,
    user_role,
    title,
    appBarTitle = "",
}) {
    const { isLoading } = useAppContext();
    return (
        <>
            <Meta title={`UPMS | ${title}`} />
            <Box sx={{ display: "flex" }}>
                <CssBaseline />
                <NavDrawer user_role={user_role} />
                <Box
                    component="main"
                    sx={{ width: "100%", backgroundColor: "#f5f5f5" }}
                >
                    <AppBar title={appBarTitle || title} />
                    {isLoading && <ReloadPageView />}
                    {!isLoading && (
                        <Box
                            component="section"
                            sx={{ flexGrow: 1, py: 3, px: { xs: 1.5, xxl: 0 } }}
                            maxWidth={"xxl"}
                            minHeight={"80vh"}
                            margin={"auto"}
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
