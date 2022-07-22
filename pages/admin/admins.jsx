import { Box } from "@mui/material";
import ActionTable from "../../components/ActionTable/ActionTable";
import AddAdminForm from "../../components/AddAdminForm/AddAdminForm";
import Layout from "../../components/Layout/Layout";
import ModalButton from "../../components/ModalButton/ModalButton";
import styles from "./styles/Index.module.scss"
import AuthenticationManager from '../../lib/AuthenticationManager';
import { useEffect } from 'react';
import { useRouter } from "next/router"
export default function Admins() {
	const router = useRouter();
	const headCells = [
		{
			id: 'name',
			numeric: false,
			disablePadding: true,
			label: 'Name',
		},
		{
			id: 'email',
			numeric: false,
			disablePadding: false,
			label: 'Description',
		},
		{
			id: 'date',
			numeric: false,
			disablePadding: false,
			label: 'Date/Time',
		}
	]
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
			<ModalButton text={"Add Admin"}>
				<AddAdminForm title={"Admins"} />
			</ModalButton>
		</Box>
		<Box component={"section"}>
			<ActionTable title={"Admins"} />
		</Box>
	</Layout>
}