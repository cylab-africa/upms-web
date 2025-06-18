import { ChangeCircleOutlined } from "@mui/icons-material";
import { Divider } from "@mui/material";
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
import React, { useState } from "react";
import { AiOutlineLogout } from "react-icons/ai";
import { useSelector } from "react-redux";
import AuthenticationManager from "../../lib/AuthenticationManager";
import { selectCurrentEmail, selectCurrentName, selectCurrentRole } from "../../lib/features/auth/authSlice";
import ChangePasswordModal from "../auth/ChangePasswordModal";

const AppBar = ({ title = "", userLetter = "U" }) => {
    const router = useRouter();

    const role = useSelector(selectCurrentRole);
    const currentUser = useSelector(selectCurrentName);
    const email = useSelector(selectCurrentEmail);

    // Add state for password change modal
    const [changePasswordOpen, setChangePasswordOpen] = useState(false);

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
        currentUser
            ?.split(" ")
            .map((word) => word.charAt(0))
            .join("") || userLetter;

    const handleAccountClick = () => {
        handleCloseUserMenu();
        const user = AuthenticationManager.getLoggedUser();
        router.push("/" + user.role);
    };

    // Add handler for change password
    const handleChangePasswordClick = () => {
        handleCloseUserMenu();
        setChangePasswordOpen(true);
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

    const userRole = role?.toLowerCase() === "event_admin" ? "program admin" : role;

    return (
        <>
            <ResponsiveAppBar position="sticky" top={0} sx={{ backgroundColor: "primary.main" }}>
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
                                <Box
                                    sx={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: 1,
                                    }}
                                >
                                    <Box
                                        display={"flex"}
                                        alignItems={"flex-end"}
                                        flexDirection={"column"}
                                        sx={{ display: { xs: "none", md: "flex" } }}
                                    >
                                        <Typography variant="link">{email}</Typography>
                                        {role && (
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
                                                {userRole}
                                            </Box>
                                        )}
                                    </Box>
                                    <IconButton onClick={handleOpenUserMenu} sx={{ p: 0 }}>
                                        <Avatar
                                            sx={{
                                                width: 50,
                                                height: 50,
                                                fontSize: 16,
                                            }}
                                        >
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
                                <MenuItem key="changePassword" onClick={handleChangePasswordClick}>
                                    <ChangeCircleOutlined color="primary" />
                                    <Typography sx={{ marginLeft: 1 }} textAlign="center">
                                        Change Password
                                    </Typography>
                                </MenuItem>
                                <Divider />
                                <MenuItem key="logout" onClick={handleLogoutClick}>
                                    <AiOutlineLogout color="red" />
                                    <Typography sx={{ marginLeft: 1 }} textAlign="center">
                                        Logout
                                    </Typography>
                                </MenuItem>
                            </Menu>
                        </Box>
                    </Toolbar>
                </Container>
            </ResponsiveAppBar>

            {/* Change Password Modal */}
            <ChangePasswordModal open={changePasswordOpen} onClose={() => setChangePasswordOpen(false)} />
        </>
    );
};

export default AppBar;
