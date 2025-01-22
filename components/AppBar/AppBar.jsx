import ResponsiveAppBar from "@mui/material/AppBar";
import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import IconButton from "@mui/material/IconButton";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Toolbar from "@mui/material/Toolbar";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import { useRouter } from "next/router";
import React, { useEffect, useState } from "react";
import { AiOutlineLogout } from "react-icons/ai";
import AuthenticationManager from "../../lib/AuthenticationManager";
import { Divider } from "@mui/material";
import { ChangeCircleOutlined } from "@mui/icons-material";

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
      sx={{ backgroundColor: "primary.main" }}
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
                <Box
                  display={"flex"}
                  alignItems={"flex-end"}
                  flexDirection={"column"}
                  sx={{ display: { xs: "none", md: "flex" } }}
                >
                  <Typography variant="link">{currentUser?.email}</Typography>
                  {currentUser?.role && (
                    <Box
                      component={"div"}
                      sx={{
                        padding: "0 8px",
                        width: "fit-content",
                        borderRadius: "20px",
                        fontSize: "12px",
                        border: "1px solid #fff",
                      }}
                    >
                      {currentUser?.role?.charAt(0).toUpperCase() +
                        currentUser?.role?.slice(1)}
                    </Box>
                  )}
                </Box>
                <IconButton onClick={handleOpenUserMenu} sx={{ p: 0 }}>
                  <Avatar sx={{ width: 50, height: 50, fontSize: 16 }}>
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
                <AiOutlineLogout color="red" />
                <Typography sx={{ marginLeft: 1 }} textAlign="center">
                  Logout
                </Typography>
              </MenuItem>
              <Divider />
              <MenuItem key="changePassword" onClick={handleLogoutClick}>
                <ChangeCircleOutlined />
                <Typography sx={{ marginLeft: 1 }} textAlign="center">
                  Change Password
                </Typography>
              </MenuItem>
            </Menu>
          </Box>
        </Toolbar>
      </Container>
    </ResponsiveAppBar>
  );
};

export default AppBar;
