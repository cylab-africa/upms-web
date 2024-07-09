import { Box, Divider, Typography } from "@mui/material";
import DashboardCard from "../../components/DashboardCard/DashboardCard";
import Layout from "../../components/Layout/Layout";
import styles from "./styles/Index.module.scss"
import SimpleTable from '../../components/Table/SimpleTable';
import UserIcon from '@mui/icons-material/SupervisorAccount';
import { useRouter } from "next/router"
import AuthenticationManager from '../../lib/AuthenticationManager';
import { useEffect } from 'react';
import { useAppContext } from "../../context/AppContext";
import { defaultConfig } from '../../config/default';
import { useState } from "react";
import NotificationManager from "../../lib/NotificationManager";
import DataTable from "../../components/DataTable/DataTable";

import { TbCalendarEvent } from "react-icons/tb";
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { FaPeopleGroup } from "react-icons/fa6";

export default function Dashboard() {
	const router = useRouter();
	const [events, setEvents] = useState([]);
	const [eventCount, setEventCount] = useState("");
	const [adminCount, setAdminCount] = useState("");
	const [coordinatorCount, setCoordinatorCount] = useState("");
	const [viewerCount, setViewerCount] = useState("");

	const { setLoading } = useAppContext();

	const fetchEvents = async () => {
		try {
			const response = await fetch(defaultConfig.mainApi + "/events", {
				method: "GET",
				headers: {
					"Content-Type": "application/json",
					"Accept": "application/json",
					"auth-token": AuthenticationManager.getUserToken()
				}
			});
			const res = await response.json();
			const length = res.data.length;
			setEventCount(length);
			
			let recent = res.data.slice(length - 5, length);
			recent.sort((a, b) => new Date(b.created_date) - new Date(a.created_date));

			recent = recent.map(item => ({
				...item,
				attendees: item.attendees_number
			}))

			setEvents(recent);
			return true;
		} catch (err) {
			console.log(err);
			return false;
		}
	}

	const fetchUsers = async () => {
		try {
			const response = await fetch(defaultConfig.mainApi + "/users", {
				method: "GET",
				headers: {
					"Content-Type": "application/json",
					"Accept": "application/json",
					"auth-token": AuthenticationManager.getUserToken()
				}
			});

			const res = await response.json();

			const admins = res.data.filter(row => row.role === "admin");
			const coordinators = res.data.filter(row => row.role === "coordinator");
			const viewers = res.data.filter(row => row.role === "viewer");

			setAdminCount(admins.length);
			setCoordinatorCount(coordinators.length);
			setViewerCount(viewers.length)
			return true;
		} catch (err) {
			console.log(err);
			return false;
		}
	}

	useEffect(() => {
		const user = AuthenticationManager.getLoggedUser();
		if (!user || user.role !== "viewer") {
			AuthenticationManager.deleteSavedUser();
			router.push("/")
		}
		if (fetchEvents()) {
			setLoading(false);
		} else {
			setLoading(false);
			NotificationManager.notify({ message: "Failed to fetch events" });
		}
		if (fetchUsers()) {
			setLoading(false);
		} else {
			setLoading(false);
			NotificationManager.notify({ message: "Failed to fetch users data" });
		};

		return function cleanup() {
			setLoading(true);
		};
	}, [router]);

		
	const headCells = [
		{ field: 'name', headerName: 'Name', width: 300 },
		{ field: 'set_date', headerName: 'Start date', width: 300 },
		{ field: 'expiry_date', headerName: 'End date', width: 200 },
		{ field: 'attendees', headerName: 'No. of Attendees', width: 200 },

	];
	
	return <Layout user_role="viewer" appBarTitle='Viewers' title={'Viewers'}>
		<Box component="section" className={styles.CardContainer}>
			<DashboardCard className={styles.Card} number={eventCount} text="Events" Icon={<TbCalendarEvent />} link={"/viewer/events"} />
			<DashboardCard className={styles.Card} number={adminCount} text="Admins" Icon={<AdminPanelSettingsIcon />} link={"/viewer/admins"} />
			<DashboardCard className={styles.Card} number={coordinatorCount} text="Coordinators" Icon={<UserIcon />} link={"/viewer/coordinators"} />
			<DashboardCard className={styles.Card} number={viewerCount} text="Viewers" Icon={<FaPeopleGroup />} link={"/viewer/viewers"} />
		</Box>
		<Box component={"section"} className={styles.TableSection}>
			<Typography variant="h5" sx={{ mb: 1.5 }}>Recent Events</Typography>
			<DataTable title={"Dashboard"} columns={headCells} rows={events} pageSize={10} height={"60vh"}/>
		</Box>
	</Layout>
};