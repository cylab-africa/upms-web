import { Box } from "@mui/material";
import ActionTable from "../../components/ActionTable/ActionTable";
import AddCoordinatorForm from "../../components/AddCoordinator/AddCoordinatorForm";
import Layout from "../../components/Layout/Layout";
import ModalButton from "../../components/ModalButton/ModalButton";
import styles from "./styles/Event.module.scss"

export default function Coordinators() {
	const handleFormSubmit = () => {

	}

	return <Layout>
		<Box component="section" className={styles.TopSection}>
			<ModalButton text={"Add Coordinator"}>
				<AddCoordinatorForm title={"Coordinators"} />
			</ModalButton>
		</Box>
		<Box component={"section"}>
			<ActionTable title={"Coordinators"} />
		</Box>
	</Layout>
}