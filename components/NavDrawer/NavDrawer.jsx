import {
    Menu as MenuIcon,
    ManageAccounts as ManageAccountsIcon,
    SupervisorAccount as SupervisorAccountIcon,
    AdminPanelSettings as AdminPanelSettingsIcon,
} from "@mui/icons-material";
import { Divider, IconButton, Typography, useMediaQuery } from "@mui/material";
import MuiDrawer from "@mui/material/Drawer";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import { styled, useTheme } from "@mui/material/styles";
import Image from "next/image";
import { useRouter } from "next/router";
import React, { useEffect } from "react";
import styles from "./NavDrawer.module.scss";
import Link from "next/link";
import { PiUsersFourBold } from "react-icons/pi";
import { TbCalendarEvent } from "react-icons/tb";
import { HiViewGrid, HiDocumentReport } from "react-icons/hi";
import { MdGroups } from "react-icons/md";
import { TiThList } from "react-icons/ti";

const drawerWidth = 240;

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
    width: `calc(${theme.spacing(7)} + 1px)`,
    [theme.breakpoints.up("sm")]: {
        width: `calc(${theme.spacing(8)} + 1px)`,
    },
});

const DrawerHeader = styled("div")(({ theme }) => ({
    display: "flex",
    alignItems: "center",
    justifyContent: "flex-start",
    padding: theme.spacing(0, 1),
    ...theme.mixins.toolbar,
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
        "& .MuiDrawer-paper": openedMixin(theme),
    }),
    ...(!open && {
        ...closedMixin(theme),
        "& .MuiDrawer-paper": closedMixin(theme),
    }),
}));

const NavItem = ({ icon: Icon, label, path, open, color }) => {
    const router = useRouter();
    const theme = useTheme();
    const isActive =
        router.pathname === path || router.pathname === path.slice(0, -1);

    return (
        <ListItem
            disablePadding
            sx={{ display: "block" }}
            onClick={() => router.push(path)}
        >
            <ListItemButton
                sx={{
                    minHeight: 48,
                    justifyContent: open ? "initial" : "center",
                    px: 2.5,
                    backgroundColor: isActive
                        ? theme.palette.action.selected
                        : "inherit",
                }}
            >
                <ListItemIcon
                    sx={{
                        minWidth: 0,
                        marginRight: open ? 1.5 : "auto",
                        justifyContent: "center",
                        color: isActive ? color : "inherit",
                    }}
                >
                    <Icon size={22} />
                </ListItemIcon>
                <ListItemText
                    primary={label}
                    sx={{
                        opacity: open ? 1 : 0,
                        color: isActive ? color : "inherit",
                    }}
                />
            </ListItemButton>
        </ListItem>
    );
};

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
    // const role = user_role;

    // Update path construction
    const getPath = (basePath) => {
        if (user_role === "event_admin") {
            return basePath.replace("/program_admin/", "/event_admin/");
        }
        return basePath;
    };

    return (
        <Drawer variant="permanent" open={open}>
            <DrawerHeader>
                <IconButton
                    onClick={handleDrawerSwitch}
                    title={open ? "Click to Collapse" : "Click to Expand"}
                >
                    <MenuIcon />
                </IconButton>

                <Link
                    style={{ opacity: open ? 1 : 0 }}
                    className={styles.HeaderLink}
                    href="/admin"
                >
                    <Image
                        src="/img/Upanzi Network transparent logo.png"
                        alt="CMU Programs"
                        className={styles.img}
                        width={open ? 35 : 30}
                        height={open ? 35 : 30}
                    />

                    <Typography
                        variant="h6"
                        sx={{ marginLeft: 1, color: "primary.main" }}
                    >
                        UPMS
                    </Typography>
                </Link>
            </DrawerHeader>

            <Divider />

            <List sx={{ pt: 0 }}>
                <NavItem
                    icon={HiViewGrid}
                    label="Dashboard"
                    path={`/${role}`}
                    open={open}
                    color="primary.main"
                />
                <Divider />

                <NavItem
                    icon={TbCalendarEvent}
                    label="Programs"
                    path={`/${role}/programs`}
                    // path={getPath(`/${role}/programs`)}
                    open={open}
                    color="primary.main"
                />

                <Divider />

                {role === "admin" && (
                    <>
                        <NavItem
                            icon={AdminPanelSettingsIcon}
                            label="Admins"
                            path="/admin/admins"
                            open={open}
                            color="primary.main"
                        />

                        <Divider />

                        <NavItem
                            icon={ManageAccountsIcon}
                            label="Program Admins"
                            path="/admin/program_admins"
                            open={open}
                            color="primary.main"
                        />

                        <Divider />

                        <NavItem
                            icon={SupervisorAccountIcon}
                            label="Coordinators"
                            path="/admin/coordinators"
                            open={open}
                            color="primary.main"
                        />

                        <Divider />

                        <NavItem
                            icon={MdGroups}
                            label="Viewers"
                            path="/admin/viewers"
                            open={open}
                            color="primary.main"
                        />

                        <Divider />

                        <NavItem
                            icon={PiUsersFourBold}
                            label="Integrators"
                            path="/admin/integrators"
                            open={open}
                            color="primary.main"
                        />

                        <Divider />

                        <NavItem
                            icon={PiUsersFourBold}
                            label="Citizens"
                            path="/admin/citizens"
                            open={open}
                            color="primary.main"
                        />

                        <Divider />

                        <NavItem
                            icon={TiThList}
                            label="Audit Logs"
                            path="/admin/audit-logs"
                            open={open}
                            color="primary.main"
                        />

                        <Divider />

                        {/* <NavItem
                            icon={HiDocumentReport}
                            label="Reports"
                            path="/admin/reports"
                            open={open}
                            color="primary.main"
                        />

                        <Divider /> */}
                    </>
                )}

                {role === "program_admin" && (
                    <>
                        <NavItem
                            icon={SupervisorAccountIcon}
                            label="Coordinators"
                            path="/program_admin/coordinators"
                            open={open}
                            color="primary.main"
                        />

                        <Divider />

                        <NavItem
                            icon={TiThList}
                            label="Audit Logs"
                            path="/program_admin/audit-logs"
                            open={open}
                            color="primary.main"
                        />

                        <Divider />

                        {/* <NavItem
                            icon={HiDocumentReport}
                            label="Reports"
                            path="/program_admin/reports"
                            open={open}
                            color="primary.main"
                        />

                        <Divider /> */}
                    </>
                )}

                {role === "viewer" && (
                    <>
                        <NavItem
                            icon={AdminPanelSettingsIcon}
                            label="Admins"
                            path="/viewer/admins"
                            open={open}
                            color="primary.main"
                        />

                        <Divider />

                        <NavItem
                            icon={SupervisorAccountIcon}
                            label="Coordinators"
                            path="/viewer/coordinators"
                            open={open}
                            color="primary.main"
                        />

                        <Divider />

                        <NavItem
                            icon={MdGroups}
                            label="Viewers"
                            path="/viewer/viewers"
                            open={open}
                            color="primary.main"
                        />

                        <Divider />

                        <NavItem
                            icon={PiUsersFourBold}
                            label="Participants"
                            path="/viewer/citizens"
                            open={open}
                            color="primary.main"
                        />

                        <Divider />
                    </>
                )}
            </List>
        </Drawer>
    );
}
