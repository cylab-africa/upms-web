import { Box, Divider } from "@mui/material";
import AddParticipantForm from "../../../components/ParticipantForm/AddParticipantForm";
import Layout from "../../../components/Layout/Layout";
import ModalButton from "../../../components/ModalButton/ModalButton";
import styles from "./Index.module.scss";
import AuthenticationManager from "../../../lib/AuthenticationManager";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import DataTable from "../../../components/DataTable/DataTable";
import { defaultConfig } from "../../../config/default";
import { useAppContext } from "../../../context/AppContext";
import NotificationManager from "../../../lib/NotificationManager";

export default function Participants() {
	const router = useRouter();
	const [participantData, setParticipantData] = useState([]);
	const { isLoading, setLoading } = useAppContext();
	
	const headCells = [
		{ field: "name", headerName: "Name", width: 300 },
		{ field: "andrewID", headerName: "andrewID", width: 200 },
		{ field: "VID_end", headerName: "VID", width: 100 },
		{ field: "createdAt", headerName: "Created At", width: 200 }
	];

	useEffect(() => {
		const user = AuthenticationManager.getLoggedUser();
		if (!user || user.role !== "event_admin") {
			AuthenticationManager.deleteSavedUser();
			router.push("/");
		};

		setLoading(true);
		fetch(defaultConfig.mainApi + "/links", {
			cache: "no-cache",
			mode: process.NODE_ENV === "production" ? "no-cors" : "cors",
			method: "GET",
			headers: {
				"Content-Type": "application/json",
				Accept: "application/json",
				"auth-token": AuthenticationManager.getUserToken(),
			},
		})
			.then((res) => res.json())
			.then((res) => {
				const participants = res.data;
				setParticipantData(participants);
				setLoading(false);
			})
			.catch((err) => {
				console.log(err);
				setLoading(false);
				NotificationManager.notify({
					message: "Failed to fetch events from server",
				});
			});
		return function cleanup() {
			setLoading(true);
		};
	}, [router]);

	return (
		<Layout user_role="event_admin">
			<Box component="section" className={styles.TopSection}>
				<ModalButton text={"Add participant"}>
					<AddParticipantForm title={"participants"} />
				</ModalButton>
			</Box>

			<Box component={"section"}>
				<Divider sx={{ mb: 1 }} />
				<DataTable
					title={"Participants"}
					columns={headCells}
					rows={participantData}
					pageSize={10}
				/>
			</Box>
		</Layout>
	);
};