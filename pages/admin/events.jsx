import { Box } from "@mui/material";
import ActionTable from "../../components/ActionTable/ActionTable";
import AddEventForm from "../../components/AddEventForm/AddEventForm";
import Layout from "../../components/Layout/Layout";
import ModalButton from "../../components/ModalButton/ModalButton";
import styles from "./styles/Event.module.scss"
import AuthenticationManager from '../../lib/AuthenticationManager';
import { useEffect, useState } from 'react';
import { useRouter } from "next/router"
import { defaultConfig } from '../../config/default';
import NotificationManager from '../../lib/NotificationManager';

export default function Events() {
	const router = useRouter();
	const handleFormSubmit = () => {

	}

	const [eventData, setEventData] = useState();

	useEffect(() => {
		const user = AuthenticationManager.getLoggedUser();
		if (!user || user.role !== "admin") {
			AuthenticationManager.deleteSavedUser();
			router.push("/")
		}
		fetch(defaultConfig.mainApi + "/events", {
			cache: "no-cache",
			mode: "no-cors",
			headers: {
				"Content-Type": "application/json",
				"Accept": "application/json"
			}
		})
			.then(res => res.json())
			.then(res => {
				setEventData(res.body);
			})
			.catch(err => {
				console.log(err);
				NotificationManager.notify({ message: "Failed to fetch events from server" });
			})
	}, [eventData]);
	return <Layout>
		<Box component="section" className={styles.TopSection}>
			<ModalButton text={"Add Event"}>
				<AddEventForm title={"Events"} />
			</ModalButton>
		</Box>
		<Box component={"section"}>
			<ActionTable title={"Events"} />
		</Box>
	</Layout>
}