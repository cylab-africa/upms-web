import { Box } from "@mui/material";
import ActionTable from "../../../components/ActionTable/ActionTable";
import AddCoordinatorForm from "../../../components/AddCoordinator/AddCoordinatorForm";
import Layout from "../../../components/Layout/Layout";
import ModalButton from "../../../components/ModalButton/ModalButton";
import styles from "./Index.module.scss"
import AuthenticationManager from '../../../lib/AuthenticationManager';
import { useRouter } from "next/router"
import { useEffect, useState, useCallback } from 'react';
import DataTable from "../../../components/DataTable/DataTable";
import { defaultConfig } from '../../../config/default';
import { GridActionsCellItem } from '@mui/x-data-grid';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { useAppContext } from "../../../context/AppContext";

export default function Coordinators() {
	const router = useRouter();
	const [coordinatorData, setCoordinatorData] = useState([]);
	const { isLoading, setLoading } = useAppContext();

	const editAdmin = useCallback(
		(id) => () => {

		},
		[],
	);

	const deleteAdmin = useCallback(
		(id) => () => {
			console.log(id)
		},
		[],
	);
	const headCells = [
		{ field: 'full_name', headerName: 'Name', width: 250 },
		{ field: 'email', headerName: 'Email', width: 200 },
		{ field: 'role', headerName: 'Role', width: 200 },
		{ field: 'createdAt', headerName: 'Created At', width: 200 },
		{
			headerName: 'actions',
			field: 'actions',
			type: 'actions',
			width: 80,
			getActions: (params) => [
				<GridActionsCellItem
					icon={<EditIcon />}
					label="edit"
					onClick={editAdmin(params.id)}
					key={params.id}
					showInMenu
				/>,
				<GridActionsCellItem
					icon={<DeleteIcon />}
					label="delete"
					onClick={deleteAdmin(params.id)}
					key={params.id}
					showInMenu
				/>,
			],
		},
	];

	useEffect(() => {
		const user = AuthenticationManager.getLoggedUser();
		if (!user || user.role !== "admin") {
			AuthenticationManager.deleteSavedUser();
			router.push("/")
		}
		setLoading(true);
		fetch(defaultConfig.mainApi + "/users", {
			cache: "no-cache",
			mode: process.NODE_ENV === "production" ? "no-cors" : "cors",
			method: "GET",
			headers: {
				"Content-Type": "application/json",
				"Accept": "application/json",
				"auth-token": AuthenticationManager.getUserToken()
			}
		})
			.then(res => res.json())
			.then(res => {
				const admins = res.data.filter(row => row.role === "coordinator")
				setCoordinatorData(admins);
				setLoading(false);
			})
			.catch(err => {
				console.log(err);
				setLoading(false);
				NotificationManager.notify({ message: "Failed to fetch events from server" });
			})
		return function cleanup() {
			setLoading(true);
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [router]);
	return <Layout user_role="admin">
		<Box component="section" className={styles.TopSection}>
			<ModalButton text={"Add Coordinator"}>
				<AddCoordinatorForm title={"Coordinators"} />
			</ModalButton>
		</Box>
		<Box component={"section"}>
			<DataTable title={"Coordinators"} columns={headCells} rows={coordinatorData} pageSize={10} />
		</Box>
	</Layout>
}