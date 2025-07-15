import {
    AdminPanelSettings as AdminPanelSettingsIcon,
    ChevronLeft,
    ChevronRight,
    ManageAccounts as ManageAccountsIcon,
    SupervisorAccount as SupervisorAccountIcon,
} from "@mui/icons-material";
import { Box, Divider, IconButton, Tooltip, Typography, useMediaQuery } from "@mui/material";
import MuiDrawer from "@mui/material/Drawer";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import { styled, useTheme } from "@mui/material/styles";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/router";
import React, { useEffect } from "react";
import { HiViewGrid } from "react-icons/hi";
import { MdGroups, MdOutlineExtension } from "react-icons/md";
import { PiUsersFourBold } from "react-icons/pi";
import { TbCalendarEvent } from "react-icons/tb";
import { TiThList } from "react-icons/ti";

const drawerWidth = 260;

const openedMixin = (theme) => ({
    width: drawerWidth,
    transition: theme.transitions.create("width", {
        easing: theme.transitions.easing.sharp,
        duration: theme.transitions.duration.enteringScreen,
    }),
    overflowX: "hidden",
});

const closedMixin = (theme) => ({
    transition: theme.transitions.create("width", {
        easing: theme.transitions.easing.sharp,
        duration: theme.transitions.duration.leavingScreen,
    }),
    overflowX: "hidden",
    width: `calc(${theme.spacing(9)} + 1px)`,
    [theme.breakpoints.up("sm")]: {
        width: `calc(${theme.spacing(10)} + 1px)`,
    },
});

const DrawerHeader = styled("div")(({ theme }) => ({
    display: "flex",
    alignItems: "center",
    justifyContent: "flex-start",
    padding: theme.spacing(2, 2),
    minHeight: 72,
    borderBottom: `1px solid ${theme.palette.divider}`,
    backgroundColor: theme.palette.background.paper,
}));

const Drawer = styled(MuiDrawer, {
    shouldForwardProp: (prop) => prop !== "open",
})(({ theme, open }) => ({
    width: drawerWidth,
    flexShrink: 0,
    whiteSpace: "nowrap",
    boxSizing: "border-box",
    ...(open && {
        ...openedMixin(theme),
        "& .MuiDrawer-paper": {
            ...openedMixin(theme),
            borderRight: `1px solid ${theme.palette.divider}`,
            backgroundColor: theme.palette.background.paper,
        },
    }),
    ...(!open && {
        ...closedMixin(theme),
        "& .MuiDrawer-paper": {
            ...closedMixin(theme),
            borderRight: `1px solid ${theme.palette.divider}`,
            backgroundColor: theme.palette.background.paper,
        },
    }),
}));

// Floating chevron toggle button
const ChevronToggle = styled(IconButton)(({ theme, open }) => ({
    position: "absolute",
    right: -8,
    top: "50%",
    transform: "translateY(-50%)",
    zIndex: 2000,
    backgroundColor: theme.palette.background.paper,
    color: theme.palette.primary.main,
    width: 26,
    height: 26,
    border: `1px solid ${theme.palette.primary.light}`,
    "&:hover": {
        backgroundColor: theme.palette.primary.main,
        color: "white",
        transform: "translateY(-50%) scale(1.1)",
        boxShadow: theme.shadows[8],
    },
    "& .MuiSvgIcon-root": {
        fontSize: "1.6rem",
    },
    transition: theme.transitions.create(["background-color", "transform", "color", "box-shadow"], {
        duration: theme.transitions.duration.short,
    }),
}));

const NavItem = ({ icon: Icon, label, path, open, color }) => {
    const router = useRouter();
    const theme = useTheme();
    const isActive = router.pathname === path || router.pathname === path.slice(0, -1);

    const handleNavClick = () => {
        router.push(path);
    };

    return (
        <Tooltip title={!open ? label : ""} placement="right" arrow>
            <ListItem disablePadding sx={{ display: "block" }}>
                <ListItemButton
                    onClick={handleNavClick}
                    sx={{
                        minHeight: 48,
                        justifyContent: open ? "initial" : "center",
                        px: 2.5,
                        mx: 1,
                        borderRadius: 2,
                        mb: 0.5,
                        backgroundColor: isActive ? `${theme.palette.primary.main}25` : "transparent",
                        color: isActive ? theme.palette.primary.main : theme.palette.text.primary,
                        border: isActive ? `1px solid ${theme.palette.primary.main}25` : "none",
                        "&:hover": {
                            backgroundColor: isActive ? `${theme.palette.primary.main}20` : theme.palette.action.hover,
                            transform: "translateX(4px)",
                        },
                        transition: theme.transitions.create(["background-color", "transform"], {
                            duration: theme.transitions.duration.short,
                        }),
                    }}
                >
                    <ListItemIcon
                        sx={{
                            minWidth: 0,
                            marginRight: open ? 2 : "auto",
                            justifyContent: "center",
                            color: "inherit",
                        }}
                    >
                        <Icon size={22} />
                    </ListItemIcon>
                    <ListItemText
                        primary={label}
                        sx={{
                            opacity: open ? 1 : 0,
                            "& .MuiListItemText-primary": {
                                fontWeight: isActive ? 600 : 500,
                                fontSize: "0.9rem",
                            },
                        }}
                    />
                </ListItemButton>
            </ListItem>
        </Tooltip>
    );
};

const SectionDivider = ({ open }) => (
    <Box sx={{ px: open ? 2 : 1, py: 1 }}>
        <Divider sx={{ opacity: 0.6 }} />
    </Box>
);

export default function NavDrawer({ user_role, sx }) {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down("md"));
    const [open, setOpen] = React.useState(!isMobile);

    const handleDrawerSwitch = () => {
        setOpen(!open);
    };

    useEffect(() => {
        setOpen(!isMobile);
    }, [isMobile]);

    const role = user_role === "event_admin" ? "program_admin" : user_role;

    return (
        <Box sx={{ position: "relative" }}>
            <Drawer variant="permanent" open={open}>
                <DrawerHeader>
                    <Link
                        style={{
                            display: "flex",
                            alignItems: "center",
                            textDecoration: "none",
                            transition: "opacity 0.3s ease",
                        }}
                        href="/admin"
                    >
                        <Image
                            src="/img/Upanzi Network transparent logo.png"
                            alt="CMU Programs"
                            layout="fixed"
                            width={60}
                            height={20}
                            objectFit="contain"
                        />
                        <Box sx={{ ml: 1.5 }}>
                            <Typography variant="h6" sx={{ color: "primary.main", fontWeight: 700 }}>
                                UPMS
                            </Typography>
                        </Box>
                    </Link>
                </DrawerHeader>

                <List sx={{ pt: 2, pb: 2, flex: 1 }}>
                    <NavItem icon={HiViewGrid} label="Dashboard" path={`/${role}`} open={open} />

                    <SectionDivider open={open} />

                    <NavItem icon={TbCalendarEvent} label="Programs" path={`/${role}/programs`} open={open} />

                    {role === "admin" && (
                        <>
                            <SectionDivider open={open} />

                            <NavItem icon={AdminPanelSettingsIcon} label="Admins" path="/admin/admins" open={open} />

                            <NavItem
                                icon={ManageAccountsIcon}
                                label="Program Admins"
                                path="/admin/program_admins"
                                open={open}
                            />

                            <NavItem
                                icon={SupervisorAccountIcon}
                                label="Coordinators"
                                path="/admin/coordinators"
                                open={open}
                            />

                            <NavItem icon={MdGroups} label="Viewers" path="/admin/viewers" open={open} />

                            <NavItem
                                icon={MdOutlineExtension}
                                label="Integrators"
                                path="/admin/integrators"
                                open={open}
                            />

                            <NavItem icon={PiUsersFourBold} label="Citizens" path="/admin/citizens" open={open} />

                            <SectionDivider open={open} />

                            <NavItem icon={TiThList} label="Audit Logs" path="/admin/audit-logs" open={open} />
                        </>
                    )}

                    {role === "program_admin" && (
                        <>
                            <SectionDivider open={open} />

                            <NavItem
                                icon={SupervisorAccountIcon}
                                label="Coordinators"
                                path="/program_admin/coordinators"
                                open={open}
                            />

                            <NavItem
                                icon={MdOutlineExtension}
                                label="Integrators"
                                path="/program_admin/integrators"
                                open={open}
                            />

                            <SectionDivider open={open} />

                            <NavItem icon={TiThList} label="Audit Logs" path="/program_admin/audit-logs" open={open} />
                        </>
                    )}

                    {role === "viewer" && (
                        <>
                            <SectionDivider open={open} />

                            <NavItem icon={AdminPanelSettingsIcon} label="Admins" path="/viewer/admins" open={open} />
                            <NavItem
                                icon={AdminPanelSettingsIcon}
                                label="Program Admins"
                                path="/viewer/program_admins"
                                open={open}
                            />

                            <NavItem
                                icon={SupervisorAccountIcon}
                                label="Coordinators"
                                path="/viewer/coordinators"
                                open={open}
                            />

                            <NavItem icon={MdGroups} label="Viewers" path="/viewer/viewers" open={open} />
                            <NavItem
                                icon={MdOutlineExtension}
                                label="Integrators"
                                path="/viewer/integrators"
                                open={open}
                            />

                            <NavItem icon={PiUsersFourBold} label="Citizens" path="/viewer/citizens" open={open} />

                            <SectionDivider open={open} />

                            <NavItem icon={TiThList} label="Audit Logs" path="/viewer/audit-logs" open={open} />
                        </>
                    )}
                </List>

                {/* Floating Chevron Toggle */}
                <ChevronToggle open={open} onClick={handleDrawerSwitch}>
                    {open ? <ChevronLeft /> : <ChevronRight />}
                </ChevronToggle>
            </Drawer>
        </Box>
    );
}
