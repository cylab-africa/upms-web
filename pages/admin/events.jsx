import { Box } from "@mui/material";
import ActionTable from "../../components/ActionTable/ActionTable";
import AddEventForm from "../../components/AddEventForm/AddEventForm";
import Button from "../../components/Button/Button";
import Layout from "../../components/Layout/Layout";
import ModalButton from "../../components/ModalButton/ModalButton";
import styles from "./styles/Event.module.scss"

export default function Events() {
	const handleFormSubmit = () =>{

	}

	return <Layout>
		<Box component="section" className={styles.TopSection}>
			<ModalButton text={"Add Event"}>
				<AddEventForm title={"Events"}/>
			</ModalButton>
		</Box>
		<Box component={"section"}>
			<ActionTable title={"Events"} />
		</Box>
	</Layout>
}