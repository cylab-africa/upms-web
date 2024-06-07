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
import Link from "next/link";
import ManageAccountsIcon from '@mui/icons-material/ManageAccounts';
import { PiUsersFourBold } from "react-icons/pi";
import { TbLogs, TbCalendarEvent } from "react-icons/tb";
import { HiViewGrid } from "react-icons/hi";





import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import SupervisorAccountIcon from '@mui/icons-material/SupervisorAccount';
import VisibilityIcon from '@mui/icons-material/Visibility';
import PeopleIcon from '@mui/icons-material/People';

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

	const isActive = (path) => router.pathname === path;


	return (
		<Drawer variant="permanent" open={open}>
			<DrawerHeader className={styles.DrawerHeader}>
				<IconButton
					onClick={handleDrawerSwitch}
					title={open ? "Click to Collapse" : "Click to Expand"}
				>
					<MenuIcon />
				</IconButton>
				
				<Link style={{ opacity: open ? 1 : 0 }} className={styles.HeaderLink} href="/admin">
					<Image
						src="/favicon.ico"
						alt="CMU Events"
						className={styles.img}
						width={open ? 35 : 30}
						height={open ? 35 : 30}
					/>
					<Typography
						variant="h6"
						sx={{ opacity: open ? 1 : 0, marginLeft: 1, color:'#009246' }}
					>
						Upanzi Events
					</Typography>
				</Link>
			</DrawerHeader>

			<Divider />

			<List className={styles.MainList} >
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
							backgroundColor: isActive(`/admin`) ? theme.palette.action.selected : "inherit",

						}}
					>
						<ListItemIcon
							sx={{
								minWidth: 0,
								mr: open ? 1.5 : "auto",
								justifyContent: "center",
							}}
						>
							<HiViewGrid size={22} />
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
							backgroundColor: isActive(`/${user_role}/events`) ? theme.palette.action.selected : "inherit",

						}}
					>
						<ListItemIcon
							sx={{
								minWidth: 0,
								mr: open ? 1.5 : "auto",
								justifyContent: "center",
							}}
						>
							<TbCalendarEvent size={22} />
						</ListItemIcon>
						<ListItemText primary={"Events"} sx={{ opacity: open ? 1 : 0 }} />
					</ListItemButton>
				</ListItem>

				<Divider />

				{
					user_role === "admin" && (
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
										backgroundColor: isActive("/admin/admins") ? theme.palette.action.selected : "inherit",
									}}
								>
									<ListItemIcon
										sx={{
											minWidth: 0,
											mr: open ? 1.5 : "auto",
											justifyContent: "center",
										}}
									>
										<AdminPanelSettingsIcon />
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
										backgroundColor: isActive("/admin/event_admins") ? theme.palette.action.selected : "inherit",
									}}
								>
									<ListItemIcon
										sx={{
											minWidth: 0,
											mr: open ? 1.5 : "auto",
											justifyContent: "center",
										}}
									>
										<ManageAccountsIcon />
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
										backgroundColor: isActive("/admin/coordinators") ? theme.palette.action.selected : "inherit",
									}}
								>
									<ListItemIcon
										sx={{
											minWidth: 0,
											mr: open ? 1.5 : "auto",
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
										backgroundColor: isActive(`/admin/viewers/`) ? theme.palette.action.selected : "inherit",
									}}
								>
									<ListItemIcon
										sx={{
											minWidth: 0,
											mr: open ? 1.5 : "auto",
											justifyContent: "center",
										}}
									>
										<VisibilityIcon />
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
										backgroundColor: isActive(`/admin/participants`) ? theme.palette.action.selected : "inherit",
									}}
								>
									<ListItemIcon
										sx={{
											minWidth: 0,
											mr: open ? 1.5 : "auto",
											justifyContent: "center",
										}}
									>
										<PiUsersFourBold  size={22}/>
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
										backgroundColor: isActive(`/admin/audit-logs`) ? theme.palette.action.selected : "inherit",
									}}
								>
									<ListItemIcon
										sx={{
											minWidth: 0,
											mr: open ? 1.5 : "auto",
											justifyContent: "center",
										}}
									>
										<TbLogs color='#555' size={22} />
									</ListItemIcon>
									<ListItemText
										primary={"Audit Logs"}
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
									router.push("/admin/reports");
								}}
							>
								<ListItemButton
									sx={{
										minHeight: 48,
										justifyContent: open ? "initial" : "center",
										px: 2.5,
										backgroundColor: isActive("/admin/reports") ? theme.palette.action.selected : "inherit",
									}}
								>
									<ListItemIcon
										sx={{
											minWidth: 0,
											mr: open ? 1.5 : "auto",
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

				{
					user_role === "event_admin" && (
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
										backgroundColor: isActive("/event_admin/coordinators") ? theme.palette.action.selected : "inherit",
									}}
								>
									<ListItemIcon
										sx={{
											minWidth: 0,
											mr: open ? 1.5 : "auto",
											justifyContent: "center",
										}}
									>
										<SupervisorAccountIcon />
									</ListItemIcon>
									<ListItemText
										primary={"Coordinators"}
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
									router.push("/event_admin/audit-logs");
								}}
							>
								<ListItemButton
									sx={{
										minHeight: 48,
										justifyContent: open ? "initial" : "center",
										px: 2.5,
										backgroundColor: isActive("/event_admin/audit-logs") ? theme.palette.action.selected : "inherit",
									}}
								>
									<ListItemIcon
										sx={{
											minWidth: 0,
											mr: open ? 1.5 : "auto",
											justifyContent: "center",
										}}
									>
										<TbLogs color='#555' size={22} />
									</ListItemIcon>
									<ListItemText
										primary={"Audit Logs"}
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
										backgroundColor: isActive("/event_admin/reports") ? theme.palette.action.selected : "inherit",
									}}
								>
									<ListItemIcon
										sx={{
											minWidth: 0,
											mr: open ? 1.5 : "auto",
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

				{
					user_role === "viewer" && (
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
										backgroundColor: isActive("/viewer/admins") ? theme.palette.action.selected : "inherit",
									}}
								>
									<ListItemIcon
										sx={{
											minWidth: 0,
											mr: open ? 1.5 : "auto",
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
										backgroundColor: isActive("/viewer/coordinators") ? theme.palette.action.selected : "inherit",

									}}
								>
									<ListItemIcon
										sx={{
											minWidth: 0,
											mr: open ? 1.5 : "auto",
											justifyContent: "center",
										}}
									>
										<SupervisorAccountIcon />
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
										backgroundColor: isActive("/viewer/viewers") ? theme.palette.action.selected : "inherit",
									}}
								>
									<ListItemIcon
										sx={{
											minWidth: 0,
											mr: open ? 1.5 : "auto",
											justifyContent: "center",
										}}
									>
										<VisibilityIcon />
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
										backgroundColor: isActive("/viewer/participants") ? theme.palette.action.selected : "inherit",
									}}
								>
									<ListItemIcon
										sx={{
											minWidth: 0,
											mr: open ? 1.5 : "auto",
											justifyContent: "center",
										}}
									>
										<PiUsersFourBold size={22} />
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
