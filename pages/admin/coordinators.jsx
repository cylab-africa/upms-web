import { Box } from "@mui/material";
import ActionTable from "../../components/ActionTable/ActionTable";
import AddCoordinatorForm from "../../components/AddCoordinator/AddCoordinatorForm";
import Layout from "../../components/Layout/Layout";
import ModalButton from "../../components/ModalButton/ModalButton";
import styles from "./styles/Index.module.scss"
import AuthenticationManager from '../../lib/AuthenticationManager';
import { useEffect } from 'react';
import { useRouter } from "next/router"

export default function Coordinators() {
	const router = useRouter();
	const handleFormSubmit = () => {

	}
	useEffect(() => {
		const user = AuthenticationManager.getLoggedUser();
		if (!user || user.role !== "admin") {
			AuthenticationManager.deleteSavedUser();
			router.push("/")
		}
	}, [router]);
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