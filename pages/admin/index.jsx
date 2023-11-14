import { Box, Divider, Typography } from "@mui/material";
import DashboardCard from "../../components/DashboardCard/DashboardCard";
import Layout from "../../components/Layout/Layout";
import EventIcon from '@mui/icons-material/Event';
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
			let recent = res.data.slice(length - 10, length);
			recent = recent.map(item => ({
				...item,
				attendees: item.attendees_number,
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
		if (!user || user.role !== "admin") {
			AuthenticationManager.deleteSavedUser();
			router.push("/")
		}
		if (fetchEvents()) {
			setLoading(false);
		} else {
			setLoading(false);
			NotificationManager.notify({ message: "Failed to fetch events from server" });
		}
		if (fetchUsers()) {
			setLoading(false);
		} else {
			setLoading(false);
			NotificationManager.notify({ message: "Failed to fetch users data from server" });
		}

		/* fetch(defaultConfig.mainApi + "/events", {
			cache: "no-cache",
			mode: "no-cors",
			method: "GET",
			headers: {
				"Content-Type": "application/json",
				"Accept": "application/json",
				"auth-token": AuthenticationManager.getUserToken()
			}
		})
			.then(res => res.json())
			.then(res => {
				const length = res.data.length;
				const recent = res.data.slice(length - 10, length);
				setEvents(recent);
				setLoading(false);
			})
			.catch(err => {
				console.log(err);
				setLoading(false);
				NotificationManager.notify({ message: "Failed to fetch events from server" });
			}) */
		return function cleanup() {
			setLoading(true);
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [router]);
	
	return <Layout user_role="admin">
		<Box component="section" className={styles.CardContainer}>
			<DashboardCard className={styles.Card} number={eventCount} text="Events" Icon={<EventIcon />} link={"/admin/events"} />
			<DashboardCard className={styles.Card} number={adminCount} text="Admins" Icon={<UserIcon />} link={"/admin/admins"} />
			<DashboardCard className={styles.Card} number={coordinatorCount} text="Cordinators" Icon={<UserIcon />} link={"/admin/coordinators"} />
			<DashboardCard className={styles.Card} number={viewerCount} text="Viewers" Icon={<UserIcon />} link={"/admin/viewers"} />
		</Box>
		<Box component={"section"} className={styles.TableSection}>
			<Typography variant="h4">Recent Events</Typography>
			<Divider sx={{ mb: 1 }} />
			<SimpleTable titles={["name", "start date", "end date", "No# of Attendees"]} headings={["name", "set_date", "expiry_date", "attendees"]} rows={events} />
		</Box>
	</Layout>
}