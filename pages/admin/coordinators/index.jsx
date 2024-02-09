import { Box, Modal, IconButton, Typography, Divider } from "@mui/material";
import AddCoordinatorForm from "../../../components/CoordinatorForm/AddCoordinatorForm";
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
import BlockIcon from '@mui/icons-material/Block';
import CloseIcon from '@mui/icons-material/Close';
import { useAppContext } from "../../../context/AppContext";
import EditCoordinatorForm from "../../../components/CoordinatorForm/EditCoordinatorForm";
import NotificationManager from "../../../lib/NotificationManager";

export default function Coordinators() {
	const router = useRouter();
	const [coordinatorData, setCoordinatorData] = useState([]);
	const { isLoading, setLoading } = useAppContext();
	const [coordinator, setCoordinator] = useState({});
	const [openModal, setOpenModal] = useState(false);

	const handleModalClose = () => {
		setOpenModal(false);
	}

	const editCoordinator = useCallback(
		(row) => () => {
			setCoordinator(row);
			setOpenModal(true);
		},
		[],
	);

	const disableCoordinator = useCallback(
		(row) => () => {
			console.log(row)
			setLoading(true);
			fetch(defaultConfig.mainApi + "/users/activate/" + row, {
				method: "PATCH",
				mode: "cors",
				cache: "no-cache",
				headers: {
					"Content-Type": "application/json",
					"Accept": "application/json",
					"auth-token": AuthenticationManager.getUserToken()
				},
				body: JSON.stringify({
					active: false
				})
			})
				.then(async res => res.json())
				.then(res => {
					if (res.success) {
						NotificationManager.notify({ message: "Coordinator has been disabled", type: "info" })
					} else {
						NotificationManager.notify({ message: "Failed to disable coordinator", type: "warning" })
					}
					setLoading(false);
				}).catch(err => {
					console.log(err);
					setLoading(false);
					NotificationManager.notify({ message: "Internal Server Error", type: "error" })
				})
		},
		[],
	);

	const headCells = [
		{ field: 'full_name', headerName: 'Name', width: 300 },
		{ field: 'email', headerName: 'Email', width: 300 },
		// { field: 'role', headerName: 'Role', width: 100 },
		{ field: 'active', headerName: 'Active', width: 100 },
		{ field: 'createdAt', headerName: 'Created At', width: 200 },
		{
			headerName: 'Actions',
			field: 'actions',
			type: 'actions',
			width: 80,
			getActions: (params) => [
				<GridActionsCellItem
					icon={<EditIcon />}
					label="edit"
					onClick={editCoordinator(params.row)}
					key={params.id}
					showInMenu
				/>,
				<GridActionsCellItem
					icon={<BlockIcon />}
					label="disable"
					onClick={disableCoordinator(params.id)}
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
		}).then(res => res.json()
		).then(res => {
			const admins = res.data.filter(row => row.role === "coordinator")
			setCoordinatorData(admins);
			setLoading(false);
		}).catch(err => {
			console.log(err);
			setLoading(false);
			NotificationManager.notify({ message: "Failed to fetch coordinators from server" });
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
			{/* <Typography variant="h4">Coordinators</Typography> */}
			<Divider sx={{ mb: 1 }} />
			<DataTable title={"Coordinators"} columns={headCells} rows={coordinatorData} pageSize={10} />
		</Box>
		<Modal
			open={openModal}
			onClose={handleModalClose}
			aria-labelledby="modal-modal-title"
			aria-describedby="modal-modal-description"
		>
			<Box className="Modal">
				<Box className="CloseButton">
					<IconButton onClick={handleModalClose}>
						<CloseIcon />
					</IconButton>
				</Box>
				<Box className="ContentWrapper">
					<EditCoordinatorForm user={coordinator} />
				</Box>
			</Box>
		</Modal>
	</Layout>
}