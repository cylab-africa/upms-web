import { Box, Divider } from "@mui/material";
import { GridActionsCellItem } from '@mui/x-data-grid';
import Layout from "../../../components/Layout/Layout";
import styles from "./Report.module.scss"
import AuthenticationManager from '../../../lib/AuthenticationManager';
import { useEffect, useState, useCallback } from 'react';
import { useRouter } from "next/router"
import { defaultConfig } from '../../../config/default';
import NotificationManager from '../../../lib/NotificationManager';
import DataTable from "../../../components/DataTable/DataTable";
import { useAppContext } from "../../../context/AppContext";
import DashboardCard from "../../../components/DashboardCard/DashboardCard";
import EventIcon from '@mui/icons-material/Event';
import AssessmentIcon from '@mui/icons-material/Assessment';
import FingerprintIcon from '@mui/icons-material/Fingerprint';
import HowToRegIcon from '@mui/icons-material/HowToReg';
import FactCheckIcon from '@mui/icons-material/FactCheck';

export default function Events() {
	const router = useRouter();
	const { isLoading, setLoading } = useAppContext();
	const [eventData, setEventData] = useState([]);

	const handleEventReport = useCallback(
		(id) => () => {
			router.push("reports/" + id);
		},
		[router],
	);

	const fetchEvents = () => {
		fetch(defaultConfig.mainApi + "/events", {
			method: "GET",
			mode: process.NODE_ENV === "production" ? "no-cors" : "cors",
			headers: {
				"Content-Type": "application/json",
				"Accept": "application/json",
				"auth-token": AuthenticationManager.getUserToken()
			}
		})
			.then(res => res.json())
			.then(res => {
				let events = res.data.map(item => ({
					...item,
					attendees: item.attendees_number,
				}));

				setEventData(events);
				setLoading(false);
			})
			.catch(err => {
				console.log(err);
				setLoading(false);
				NotificationManager.notify({ message: "Failed to fetch events from server" });
			});
	};

	const headCells = [
		{ field: 'name', headerName: 'Name', width: 230 },
		{ field: 'attendees_number', headerName: 'Attendees', width: 170 },
		{ field: 'set_date', headerName: 'Start Date', width: 180 },
		{ field: 'expiry_date', headerName: 'End Date', width: 180 },
		{ field: 'createdAt', headerName: 'Creation Date', width: 180 },
		{
			field: 'actions',
			headerName: 'Actions',
			type: 'actions',
			width: 80,
			getActions: (params) => [
				<GridActionsCellItem
					icon={<AssessmentIcon />}
					label="View Report"
					onClick={handleEventReport(params.id)}
					key={params.id}
					showInMenu
				/>
			],
		}
	];

	useEffect(() => {
		const user = AuthenticationManager.getLoggedUser();
		if (!user || user.role !== "event_admin") {
			AuthenticationManager.deleteSavedUser();
			router.push("/");
		};

		setLoading(true);
		fetchEvents();

		return function cleanup() {
			setLoading(true);
		};
	}, [router]);

	return <Layout user_role="event_admin">
		<Box component="section" className={styles.CardContainer}>
			<DashboardCard className={styles.Card} number={1} text="Events" Icon={<EventIcon />} />
			<DashboardCard className={styles.Card} number={1} text="Verification" Icon={<FactCheckIcon />} />
			<DashboardCard className={styles.Card} number={1} text="Biometric" Icon={<FingerprintIcon />} />
			<DashboardCard className={styles.Card} number={1} text="Manual" Icon={<HowToRegIcon  />} />
		</Box>

		<Box component={"section"} className={styles.TableSection}>
			<Divider sx={{ mb: 1 }} />
			<DataTable title={"Events"} columns={headCells} rows={eventData} pageSize={10} />
		</Box>
	</Layout>
};