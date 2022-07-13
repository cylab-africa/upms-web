import { Box } from "@mui/material";
import ActionTable from "../../components/ActionTable/ActionTable";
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
				<h1>It works!</h1>
			</ModalButton>
		</Box>
		<Box component={"section"}>
			<ActionTable />
		</Box>
	</Layout>
}