import { Box } from "@mui/material";
import ActionTable from "../../components/ActionTable/ActionTable";
import AddAdminForm from "../../components/AddAdminForm/AddAdminForm";
import Layout from "../../components/Layout/Layout";
import ModalButton from "../../components/ModalButton/ModalButton";
import styles from "./styles/Event.module.scss"

export default function Admins() {
	const handleFormSubmit = () => {

	}

	return <Layout>
		<Box component="section" className={styles.TopSection}>
			<ModalButton text={"Add Admin"}>
				<AddAdminForm title={"Admins"} />
			</ModalButton>
		</Box>
		<Box component={"section"}>
			<ActionTable title={"Admins"} />
		</Box>
	</Layout>
}