import { Box, Typography, Divider } from "@mui/material";
import DashboardCard from "../../components/DashboardCard/DashboardCard";
import Layout from "../../components/Layout/Layout";
import EventIcon from '@mui/icons-material/Event';
import styles from "./styles/Index.module.scss"
import SimpleTable from '../../components/Table/SimpleTable';
import { useRouter } from "next/router";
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
			console.log("Current data:", response)
			setEventCount(length);

			let recent = res.data.slice(length - 10, length);
			recent = recent.map(item => ({
				...item,
				attendees: item.attendees_number,
			}));
			setEvents(recent);
			return true;
		} catch (err) {
			console.log(err);
			return false;
		};
	};

	useEffect(() => {
		const user = AuthenticationManager.getLoggedUser();
		if (!user || user.role !== "event_admin") {
			AuthenticationManager.deleteSavedUser();
			router.push("/")
		};

		if (fetchEvents()) {
			setLoading(false);
		} else {
			setLoading(false);
			NotificationManager.notify({ message: "Failed to fetch events from server" });
		};

		return function cleanup() {
			setLoading(true);
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [router]);

	return <Layout user_role="event_admin">
		<Box component="section" className={styles.CardContainer}>
			<DashboardCard className={styles.Card} number={eventCount} text="Events" Icon={<EventIcon />} link={"/event_admin/events"} />
		</Box>
		<Box component={"section"} className={styles.TableSection}>
			<Typography variant="h4">Recent Events</Typography>
			<Divider sx={{ mb: 1 }} />
			<SimpleTable titles={["name", "start date", "end date", "No. of Attendees"]} headings={["name", "set_date", "expiry_date", "attendees"]} rows={events} />
		</Box>
	</Layout>
};