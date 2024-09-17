import React from "react";
import Meta from "../Meta";
import Box from "@mui/material/Box";
import { ToastContainer } from "react-toastify";
import CssBaseline from "@mui/material/CssBaseline";
import NavDrawer from "../NavDrawer/NavDrawer";
import AppBar from "../AppBar/AppBar";
import ReloadPageView from "../ReloadPageView";
import { useAppContext } from "../../context/AppContext";
import Footer from "../Footer";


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
        <Box component="main" sx={{ width: "100%" }}>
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

