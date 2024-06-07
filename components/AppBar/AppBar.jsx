import * as React from "react";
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
  if (title === "") {
    let res = router.pathname;
    res = res.split("/");

    if (res[res.length - 1].toLocaleUpperCase() === "EVENT_ADMIN") {
      title = "EVENT ADMIN";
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

  const handleDashboardMenuClick = () => {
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
      sx={{ backgroundColor: "#009246" }}
    >
      <Container maxWidth="xxl" disableGutters>
        <Toolbar disableGutters sx={{ justifyContent: "space-between"}}>
          <Typography
            variant="h6"
            noWrap
            component="a"
            sx={{
              // mr: 2,
              display: { xs: "none", md: "flex" },
              textTransform: "uppercase",
              textDecoration: "none",
              // fontFamily: "monospace",
              // fontWeight: 700,
              // letterSpacing: ".3rem",
              // color: "inherit",
            }}
          >
            {title}
          </Typography>

          {/* <Box sx={{ flexGrow: 1, display: { xs: "flex", md: "none" } }}>
            <IconButton
              size="large"
              aria-label="account of current user"
              aria-controls="menu-appbar"
              aria-haspopup="true"
              onClick={handleOpenNavMenu}
              color="inherit"
            ></IconButton>
          </Box> */}

          <Typography
            variant="h6"
            noWrap
            component="a"
            href=""
            sx={{
              mr: 2,
              display: { xs: "flex", md: "none" },
              flexGrow: 1,
              color: "inherit",
              textDecoration: "none",
              textTransform: "uppercase",
            }}
          >
            {title}
          </Typography>

          <Box sx={{ flexGrow: 0 }}>
            <Tooltip title="Open settings">
              <IconButton onClick={handleOpenUserMenu} sx={{ p: 0 }}>
                <Avatar>{userLetter}</Avatar>
              </IconButton>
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
              <MenuItem key="dashboard" onClick={handleDashboardMenuClick}>
                <Typography textAlign="center">Dashboard</Typography>
              </MenuItem>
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
