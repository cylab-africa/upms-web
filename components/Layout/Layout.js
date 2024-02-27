import React from "react";
import Meta from "../Meta";
import Box from "@mui/material/Box";
import { ToastContainer } from "react-toastify";
import CssBaseline from "@mui/material/CssBaseline";
import NavDrawer from "../NavDrawer/NavDrawer";
import AppBar from "../AppBar/AppBar";
import { useState } from "react";
import ReloadPageView from "../ReloadPageView";
import { useAppContext } from "../../context/AppContext";
import { Container } from "@mui/material";

export default function Layout({
  children,
  user_role,
  title = "CMU Identity: Dashboard",
  appBarTitle = "",
}) {
  const { isLoading } = useAppContext();
  return (
    <>
      <Meta title={title} />
      <Box sx={{ display: "flex" }}>
        <CssBaseline />
        <NavDrawer user_role={user_role} />
        <Box component="main" sx={{ width: "100%" }}>
          <AppBar title={appBarTitle} />
          {isLoading && <ReloadPageView />}
          {!isLoading && (
            <Box component="section" sx={{ flexGrow: 1, p: 3 }}>
              <Container maxWidth="xl">{children}</Container>
            </Box>
          )}
        </Box>
      </Box>
    </>
  );
}
