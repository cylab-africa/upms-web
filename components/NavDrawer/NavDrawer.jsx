import {
  Dashboard as DashboardIcon,
  InsertInvitation as InsertInvitationIcon,
  Menu as MenuIcon,
} from "@mui/icons-material";
import FormatListBulletedIcon from "@mui/icons-material/FormatListBulleted";
import ReportIcon from "@mui/icons-material/Report";
import UserIcon from "@mui/icons-material/SupervisorAccount";
import { Divider, IconButton, Typography } from "@mui/material";
import MuiDrawer from "@mui/material/Drawer";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import { styled, useTheme } from "@mui/material/styles";
import Image from "next/image";
import { useRouter } from "next/router";
import React from "react";
import styles from "./NavDrawer.module.scss";

export default function NavDrawer({ user_role }) {
  const router = useRouter();
  const drawerWidth = 240;
  const theme = useTheme();
  const [open, setOpen] = React.useState(true);
  const handleDrawerSwitch = () => {
    setOpen(!open);
  };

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
    justifyContent: "flex-end",
    padding: theme.spacing(0, 1),
    // necessary for content to be below app bar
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

  return (
    <Drawer variant="permanent" open={open}>
      <DrawerHeader className={styles.DrawerHeader}>
        <IconButton
          onClick={handleDrawerSwitch}
          title={open ? "Click to Collapse" : "Click to Expand"}
        >
          <MenuIcon />
        </IconButton>
        <a style={{ opacity: open ? 1 : 0 }} className={styles.HeaderLink}>
          <Image
            src="/favicon.ico"
            alt="CMU Events"
            className={styles.img}
            width={open ? 35 : 30}
            height={open ? 35 : 30}
          />
          <Typography
            variant="h6"
            sx={{ opacity: open ? 1 : 0, marginLeft: 1 }}
          >
            Upanzi Events
          </Typography>
        </a>
      </DrawerHeader>

      <Divider />

      <List className={styles.MainList}>
        <ListItem
          key={"Overview"}
          disablePadding
          sx={{ display: "block" }}
          onClick={() => {
            router.push(`/${user_role}/`);
          }}
        >
          <ListItemButton
            sx={{
              minHeight: 48,
              justifyContent: open ? "initial" : "center",
              px: 2.5,
            }}
          >
            <ListItemIcon
              sx={{
                minWidth: 0,
                mr: open ? 3 : "auto",
                justifyContent: "center",
              }}
            >
              <DashboardIcon />
            </ListItemIcon>
            <ListItemText primary={"Overview"} sx={{ opacity: open ? 1 : 0 }} />
          </ListItemButton>
        </ListItem>

        <Divider />

        <ListItem
          key={"Events"}
          disablePadding
          sx={{ display: "block" }}
          onClick={() => {
            router.push(`/${user_role}/events`);
          }}
        >
          <ListItemButton
            sx={{
              minHeight: 48,
              justifyContent: open ? "initial" : "center",
              px: 2.5,
            }}
          >
            <ListItemIcon
              sx={{
                minWidth: 0,
                mr: open ? 3 : "auto",
                justifyContent: "center",
              }}
            >
              <InsertInvitationIcon />
            </ListItemIcon>
            <ListItemText primary={"Events"} sx={{ opacity: open ? 1 : 0 }} />
          </ListItemButton>
        </ListItem>

        <Divider />

        {user_role === "admin" && (
          <>
            <ListItem
              key={"Admins"}
              disablePadding
              sx={{ display: "block" }}
              onClick={() => {
                router.push("/admin/admins");
              }}
            >
              <ListItemButton
                sx={{
                  minHeight: 48,
                  justifyContent: open ? "initial" : "center",
                  px: 2.5,
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 0,
                    mr: open ? 3 : "auto",
                    justifyContent: "center",
                  }}
                >
                  <UserIcon />
                </ListItemIcon>
                <ListItemText
                  primary={"Admins"}
                  sx={{ opacity: open ? 1 : 0 }}
                />
              </ListItemButton>
            </ListItem>

            <Divider />

            <ListItem
              key={"Event Admins"}
              disablePadding
              sx={{ display: "block" }}
              onClick={() => {
                router.push("/admin/event_admins");
              }}
            >
              <ListItemButton
                sx={{
                  minHeight: 48,
                  justifyContent: open ? "initial" : "center",
                  px: 2.5,
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 0,
                    mr: open ? 3 : "auto",
                    justifyContent: "center",
                  }}
                >
                  <UserIcon />
                </ListItemIcon>
                <ListItemText
                  primary={"Event Admins"}
                  sx={{ opacity: open ? 1 : 0 }}
                />
              </ListItemButton>
            </ListItem>

            <Divider />

            <ListItem
              key={"Coordinators"}
              disablePadding
              sx={{ display: "block" }}
              onClick={() => {
                router.push("/admin/coordinators");
              }}
            >
              <ListItemButton
                sx={{
                  minHeight: 48,
                  justifyContent: open ? "initial" : "center",
                  px: 2.5,
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 0,
                    mr: open ? 3 : "auto",
                    justifyContent: "center",
                  }}
                >
                  <UserIcon />
                </ListItemIcon>
                <ListItemText
                  primary={"Coordinators"}
                  sx={{ opacity: open ? 1 : 0 }}
                />
              </ListItemButton>
            </ListItem>

            <Divider />

            <ListItem
              key={"viewers"}
              disablePadding
              sx={{ display: "block" }}
              onClick={() => {
                router.push("/admin/viewers");
              }}
            >
              <ListItemButton
                sx={{
                  minHeight: 48,
                  justifyContent: open ? "initial" : "center",
                  px: 2.5,
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 0,
                    mr: open ? 3 : "auto",
                    justifyContent: "center",
                  }}
                >
                  <UserIcon />
                </ListItemIcon>
                <ListItemText
                  primary={"Viewers"}
                  sx={{ opacity: open ? 1 : 0 }}
                />
              </ListItemButton>
            </ListItem>

            <Divider />

            <ListItem
              key={"Participants"}
              disablePadding
              sx={{ display: "block" }}
              onClick={() => {
                router.push("/admin/participants");
              }}
            >
              <ListItemButton
                sx={{
                  minHeight: 48,
                  justifyContent: open ? "initial" : "center",
                  px: 2.5,
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 0,
                    mr: open ? 3 : "auto",
                    justifyContent: "center",
                  }}
                >
                  <UserIcon />
                </ListItemIcon>
                <ListItemText
                  primary={"Participants"}
                  sx={{ opacity: open ? 1 : 0 }}
                />
              </ListItemButton>
            </ListItem>

            <Divider />

            <ListItem
              key={"Audit Logs"}
              disablePadding
              sx={{ display: "block" }}
              onClick={() => {
                router.push("/admin/audit-logs");
              }}
            >
              <ListItemButton
                sx={{
                  minHeight: 48,
                  justifyContent: open ? "initial" : "center",
                  px: 2.5,
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 0,
                    mr: open ? 3 : "auto",
                    justifyContent: "center",
                  }}
                >
                  <FormatListBulletedIcon />
                </ListItemIcon>
                <ListItemText
                  primary={"Audit Logs"}
                  sx={{ opacity: open ? 1 : 0 }}
                />
              </ListItemButton>
            </ListItem>
          </>
        )}

        {user_role === "event_admin" && (
          <>
            <ListItem
              key={"Coordinators"}
              disablePadding
              sx={{ display: "block" }}
              onClick={() => {
                router.push("/event_admin/coordinators");
              }}
            >
              <ListItemButton
                sx={{
                  minHeight: 48,
                  justifyContent: open ? "initial" : "center",
                  px: 2.5,
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 0,
                    mr: open ? 3 : "auto",
                    justifyContent: "center",
                  }}
                >
                  <UserIcon />
                </ListItemIcon>
                <ListItemText
                  primary={"Coordinators"}
                  sx={{ opacity: open ? 1 : 0 }}
                />
              </ListItemButton>
            </ListItem>

            <Divider />

            <ListItem
              key={"Reports"}
              disablePadding
              sx={{ display: "block" }}
              onClick={() => {
                router.push("/event_admin/reports");
              }}
            >
              <ListItemButton
                sx={{
                  minHeight: 48,
                  justifyContent: open ? "initial" : "center",
                  px: 2.5,
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 0,
                    mr: open ? 3 : "auto",
                    justifyContent: "center",
                  }}
                >
                  <ReportIcon />
                </ListItemIcon>
                <ListItemText
                  primary={"Reports"}
                  sx={{ opacity: open ? 1 : 0 }}
                />
              </ListItemButton>
            </ListItem>

            <Divider />
          </>
        )}

        {user_role === "viewer" && (
          <>
            <ListItem
              key={"Admins"}
              disablePadding
              sx={{ display: "block" }}
              onClick={() => {
                router.push("/viewer/admins");
              }}
            >
              <ListItemButton
                sx={{
                  minHeight: 48,
                  justifyContent: open ? "initial" : "center",
                  px: 2.5,
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 0,
                    mr: open ? 3 : "auto",
                    justifyContent: "center",
                  }}
                >
                  <UserIcon />
                </ListItemIcon>
                <ListItemText
                  primary={"Admins"}
                  sx={{ opacity: open ? 1 : 0 }}
                />
              </ListItemButton>
            </ListItem>

            <Divider />

            <ListItem
              key={"Coordinators"}
              disablePadding
              sx={{ display: "block" }}
              onClick={() => {
                router.push("/viewer/coordinators");
              }}
            >
              <ListItemButton
                sx={{
                  minHeight: 48,
                  justifyContent: open ? "initial" : "center",
                  px: 2.5,
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 0,
                    mr: open ? 3 : "auto",
                    justifyContent: "center",
                  }}
                >
                  <UserIcon />
                </ListItemIcon>
                <ListItemText
                  primary={"Coordinators"}
                  sx={{ opacity: open ? 1 : 0 }}
                />
              </ListItemButton>
            </ListItem>

            <Divider />

            <ListItem
              key={"viewers"}
              disablePadding
              sx={{ display: "block" }}
              onClick={() => {
                router.push("/viewer/viewers");
              }}
            >
              <ListItemButton
                sx={{
                  minHeight: 48,
                  justifyContent: open ? "initial" : "center",
                  px: 2.5,
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 0,
                    mr: open ? 3 : "auto",
                    justifyContent: "center",
                  }}
                >
                  <UserIcon />
                </ListItemIcon>
                <ListItemText
                  primary={"Viewers"}
                  sx={{ opacity: open ? 1 : 0 }}
                />
              </ListItemButton>
            </ListItem>

            <Divider />

            <ListItem
              key={"Participants"}
              disablePadding
              sx={{ display: "block" }}
              onClick={() => {
                router.push("/viewer/participants");
              }}
            >
              <ListItemButton
                sx={{
                  minHeight: 48,
                  justifyContent: open ? "initial" : "center",
                  px: 2.5,
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 0,
                    mr: open ? 3 : "auto",
                    justifyContent: "center",
                  }}
                >
                  <UserIcon />
                </ListItemIcon>
                <ListItemText
                  primary={"Participants"}
                  sx={{ opacity: open ? 1 : 0 }}
                />
              </ListItemButton>
            </ListItem>

            <Divider />
          </>
        )}
      </List>
    </Drawer>
  );
}
