import { Box, Typography, Divider } from "@mui/material";
import Layout from "../../../components/Layout/Layout";
import AuthenticationManager from '../../../lib/AuthenticationManager';
import { useRouter } from "next/router"
import { useEffect, useState } from 'react';
import DataTable from "../../../components/DataTable/DataTable";
import { defaultConfig } from '../../../config/default';
import { useAppContext } from "../../../context/AppContext";
import NotificationManager from "../../../lib/NotificationManager";

export default function Participants() {
	const router = useRouter();
	const [coordinatorData, setCoordinatorData] = useState([]);
	const { isLoading, setLoading } = useAppContext();

	const headCells = [
		{ field: 'name', headerName: 'Name', width: 300 },
		{ field: 'andrewID', headerName: 'andrewID', width: 300 },
		{ field: 'VID_end', headerName: 'VID', width: 100 },
		{ field: 'createdAt', headerName: 'Created At', width: 300 },
	];

	useEffect(() => {
		const user = AuthenticationManager.getLoggedUser();
		if (!user || user.role !== "viewer") {
			AuthenticationManager.deleteSavedUser();
			router.push("/")
		}
		setLoading(true);
		fetch(defaultConfig.mainApi + "/links", {
			cache: "no-cache",
			mode: process.NODE_ENV === "production" ? "no-cors" : "cors",
			method: "GET",
			headers: {
				"Content-Type": "application/json",
				"Accept": "application/json",
				"auth-token": AuthenticationManager.getUserToken()
			}
		}).then(res => res.json()
		).then(res => {
			setCoordinatorData(res.data);
			setLoading(false);
		}).catch(err => {
			console.log(err);
			setLoading(false);
			NotificationManager.notify({ message: "Failed to fetch events from server" });
		})
		return function cleanup() {
			setLoading(true);
		};
	}, [router]);

	return <Layout user_role="viewer">
		<Box component={"section"}>
			<Divider sx={{ mb: 1 }} />
			<DataTable title={"Participants"} columns={headCells} rows={coordinatorData} pageSize={10} />
		</Box>
	</Layout>
};