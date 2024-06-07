import { Box, Modal, IconButton, Typography, Divider } from "@mui/material";
import AddEventAdminForm from "../../../components/EventAdminForm/AddEventAdminForm";
import EditEventAdminForm from "../../../components/EventAdminForm/EditEventAdminForm";
import Layout from "../../../components/Layout/Layout";
import ModalButton from "../../../components/ModalButton/ModalButton";
import styles from "./Index.module.scss";
import AuthenticationManager from '../../../lib/AuthenticationManager';
import { useRouter } from "next/router";
import { useEffect, useState, useCallback } from 'react';
import DataTable from "../../../components/DataTable/DataTable";
import { defaultConfig } from '../../../config/default';
import { GridActionsCellItem } from '@mui/x-data-grid';
import EditIcon from '@mui/icons-material/Edit';
import BlockIcon from '@mui/icons-material/Block';
import CloseIcon from '@mui/icons-material/Close';
import { useAppContext } from "../../../context/AppContext";
import NotificationManager from "../../../lib/NotificationManager";

export default function EventAdmins() {
	const router = useRouter();
	const [eventAdminData, setEventAdminData] = useState([]);
	const { isLoading, setLoading } = useAppContext();
	const [eventAdmin, setEventAdmin] = useState({});
	const [openModal, setOpenModal] = useState(false);

	const handleModalClose = () => {
		setOpenModal(false);
	};

	const editEventAdmin = useCallback(
		(row) => () => {
			setEventAdmin(row);
			setOpenModal(true);
		},
		[],
	);

	const disableEventAdmin = useCallback(
		(row) => () => {
			// console.log(row);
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
						NotificationManager.notify({ message: "Event admin has been disabled", type: "info" });
					} else {
						NotificationManager.notify({ message: "Failed to disable event admin", type: "warning" });
					};
					setLoading(false);
				}).catch(err => {
					console.log(err);
					setLoading(false);
					NotificationManager.notify({ message: "Internal Server Error", type: "error" });
				});
		},
		[],
	);

	const headCells = [
		{ field: 'full_name', headerName: 'Name', width: 300 },
		{ field: 'email', headerName: 'Email', width: 300 },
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
					onClick={editEventAdmin(params.row)}
					key={params.id}
					showInMenu
				/>,
				<GridActionsCellItem
					icon={<BlockIcon />}
					label="disable"
					onClick={disableEventAdmin(params.id)}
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
			router.push("/");
		};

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
			const eventAdmins = res.data.filter(row => row.role === "event_admin")
			setEventAdminData(eventAdmins);
			setLoading(false);
		}).catch(err => {
			console.log(err);
			setLoading(false);
			NotificationManager.notify({ message: "Failed to fetch event admins from server" });
		})
		return function cleanup() {
			setLoading(true);
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [router]);

	return <Layout user_role="admin" title='Event Admins' appBarTitle="Event Admins">
		<Box component="section" className={styles.TopSection}>
			<ModalButton text={"Add Event Admin"}>
				<AddEventAdminForm title={"Event Admin"} />
			</ModalButton>
		</Box>

		<Box component={"section"}>
			<Divider sx={{ mb: 1 }} />
			<DataTable title={"Event Admin"} columns={headCells} rows={eventAdminData} pageSize={10} />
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
					<EditEventAdminForm user={eventAdmin} />
				</Box>
			</Box>
		</Modal>
	</Layout>
};