import React, { useEffect, useState } from "react";
import ResponsiveAppBar from "@mui/material/AppBar";
import Box from "@mui/material/Box";
import Toolbar from "@mui/material/Toolbar";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import Menu from "@mui/material/Menu";
import Container from "@mui/material/Container";
import Avatar from "@mui/material/Avatar";
import Tooltip from "@mui/material/Tooltip";
import MenuItem from "@mui/material/MenuItem";
import { useRouter } from "next/router";
import AuthenticationManager from "../../lib/AuthenticationManager";
import Badge from "@mui/material/Badge";
import Stack from "@mui/material/Stack";
import MailIcon from "@mui/icons-material/Mail";
import NotificationsNoneIcon from "@mui/icons-material/NotificationsNone";

const AppBar = ({ title = "", userLetter = "U" }) => {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    const user = AuthenticationManager.getLoggedUser();
    setCurrentUser(user);
  }, []);

  if (title === "") {
    let res = router.pathname;
    res = res.split("/");

    if (res[res.length - 1].toLocaleUpperCase() === "event_admin") {
      title = "Program Admin";
    } else {
      title = res[res.length - 1].toLocaleUpperCase();
    }
  }
  const [anchorElNav, setAnchorElNav] = React.useState(null);
  const [anchorElUser, setAnchorElUser] = React.useState(null);

  const handleLogoutClick = () => {
    handleCloseUserMenu();
    AuthenticationManager.deleteSavedUser();
    router.push("/");
  };

  const initials =
    currentUser?.name
      ?.split(" ")
      .map((word) => word.charAt(0))
      .join("") || userLetter;

  const handleAccountClick = () => {
    handleCloseUserMenu();
    const user = AuthenticationManager.getLoggedUser();
    router.push("/" + user.role);
  };

  const handleOpenNavMenu = (event) => {
    setAnchorElNav(event.currentTarget);
  };

  const handleOpenUserMenu = (event) => {
    setAnchorElUser(event.currentTarget);
  };

  const handleCloseNavMenu = () => {
    setAnchorElNav(null);
  };

  const handleCloseUserMenu = () => {
    setAnchorElUser(null);
  };

  return (
    <ResponsiveAppBar
      position="sticky"
      top={0}
      sx={{ backgroundColor: "#009647" }}
    >
      <Container maxWidth="xxl" disableGutters sx={{ px: { xs: 1.5, xxl: 0 } }}>
        <Toolbar disableGutters sx={{ justifyContent: "space-between" }}>
          <Typography
            variant="h6"
            noWrap
            component="a"
            sx={{
              fontSize: { xs: "1rem", xl: "1.1rem" },
              textTransform: "uppercase",
            }}
          >
            {title}
          </Typography>
          <Box sx={{ flexGrow: 0 }}>
            <Tooltip title="Open settings">
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Typography
                  variant="link"
                  sx={{ display: { xs: "none", md: "block" } }}
                >
                  {currentUser?.email}
                </Typography>
                <IconButton onClick={handleOpenUserMenu} sx={{ p: 0 }}>
                  <Avatar sx={{ width: 44, height: 44, fontSize: 16 }}>
                    {initials.toUpperCase()}
                  </Avatar>
                </IconButton>
              </Box>
            </Tooltip>
            <Menu
              sx={{ mt: "45px" }}
              id="menu-appbar"
              anchorEl={anchorElUser}
              anchorOrigin={{
                vertical: "top",
                horizontal: "right",
              }}
              keepMounted
              transformOrigin={{
                vertical: "top",
                horizontal: "right",
              }}
              open={Boolean(anchorElUser)}
              onClose={handleCloseUserMenu}
            >
              <MenuItem key="logout" onClick={handleLogoutClick}>
                <Typography textAlign="center">Logout</Typography>
              </MenuItem>
            </Menu>
          </Box>
        </Toolbar>
      </Container>
    </ResponsiveAppBar>
  );
};

export default AppBar;
