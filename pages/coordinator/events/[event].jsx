import { Box, Typography, Grid, Skeleton, Modal, IconButton, Button, Divider, LinearProgress } from "@mui/material";
import { GridActionsCellItem } from '@mui/x-data-grid';
import Layout from "../../../components/Layout/Layout";
import styles from "./Event.module.scss"
import AuthenticationManager from '../../../lib/AuthenticationManager';
import { useEffect, useState } from 'react';
import { useRouter } from "next/router"
import { defaultConfig } from '../../../config/default';
import NotificationManager from '../../../lib/NotificationManager';
import DataTable from "../../../components/DataTable/DataTable";
import { Security as SecurityIcon, Close as CloseIcon, ManageAccounts as ManageAccountsIcon } from '@mui/icons-material';
import { useAppContext } from "../../../context/AppContext";

export default function EventDetails() {
	const router = useRouter();
	const [event, setEvent] = useState([]);
	const [mosip_secrets, setMosipSecrets] = useState([]);
	const [MIDDLEWARE_ROUTE, setMIDDLEWARE_ROUTE] = useState("https://example.com/");
	const [openModal, setOpenModal] = useState(false);
	const [openManualModal, setOpenManualModal] = useState(false);
	const [activeUser, setActiveUser] = useState({});
	const { isLoading, setLoading } = useAppContext();
	const event_id = router.query.event;

	const headCells = [
		{ field: 'name', headerName: 'Name', width: 250 },
		{ field: 'andrewID', headerName: 'AndrewID', width: 200 },
		{ field: 'VID', headerName: 'VID', width: 250 },
		{ field: 'createdAt', headerName: 'Created At', width: 200 },
		{
			field: 'actions',
			type: 'actions',
			width: 80,
			getActions: (params) => [
				<GridActionsCellItem
					icon={<SecurityIcon />}
					label="Authenticate"
					key={params.id}
					onClick={authicateUser(params)}
				/>
			],
		},
		{
			field: 'manual_actions',
			type: 'actions',
			width: 100,
			getActions: (params) => [
				<GridActionsCellItem
					icon={<ManageAccountsIcon />}
					label="Manual Authentication"
					key={params.id}
					onClick={manuallyAuthicateUser(params)}
				/>
			],
		},
	];

	const getActiveUser = () => {
		return activeUser;
	};

	const authicateUser = (params) => {
		return () => {
			setActiveUser(params.row)
			handleModalOpen();
		};
	};

	const manuallyAuthicateUser = (params) => {
		return () => {
			setActiveUser(params.row)
			handleManualModalOpen();
		};
	};

	const handleModalOpen = () => setOpenModal(true);
	const handleModalClose = () => setOpenModal(false);

	const handleManualModalOpen = () => setOpenManualModal(true);
	const handleManualModalClose = () => setOpenManualModal(false);

	const handleButtonClick = (user) => {
		fetch(defaultConfig.mainApi + "/events/" + event_id + "/persons/" + user.id, {
			cache: "no-cache",
			mode: process.NODE_ENV === "production" ? "no-cors" : "cors",
			method: "PATCH",
			headers: {
				"Content-Type": "application/json",
				"Accept": "application/json",
				"auth-token": AuthenticationManager.getUserToken()
			},
			body: JSON.stringify({
				"is_authenticated": true
			})
		}).then(res => res.json())
			.then(res => {
				// Pending res.status from JP
				console.log("After auth", res);
				setLoading(false);
				NotificationManager.notify({ message: "Authentication successful" });
				handleManualModalClose();
			})
			.catch(err => {
				console.log(err);
				setLoading(false);
				NotificationManager.notify({ message: "Failed to fetch event from server" });
			})
	};

	useEffect(() => {
		const user = AuthenticationManager.getLoggedUser();
		if (!user || user.role !== "coordinator") {
			AuthenticationManager.deleteSavedUser();
			router.push("/");
		};

		setOpenModal(false);
		setOpenManualModal(false);

		if (event_id)
			setLoading(true);

		fetch(defaultConfig.mainApi + "/events/" + event_id + "/attends", {
			cache: "no-cache",
			mode: process.NODE_ENV === "production" ? "no-cors" : "cors",
			method: "GET",
			headers: {
				"Content-Type": "application/json",
				"Accept": "application/json",
				"auth-token": AuthenticationManager.getUserToken()
			}
		}).then(res => res.json())
			.then(res => {
				setEvent(res.data);
				setLoading(false);
			})
			.catch(err => {
				console.log(err);
				setLoading(false);
				NotificationManager.notify({ message: "Failed to fetch event from server" });
			})

		fetch(defaultConfig.mainApi + "/mosip/secrets", {
			mode: process.NODE_ENV === "production" ? "no-cors" : "cors",
			headers: {
				"Content-Type": "application/json",
				"Accept": "application/json",
				"auth-token": AuthenticationManager.getUserToken()
			}
		}).then(res => res.json())
			.then(res => {
				setMosipSecrets(res.data);
				setLoading(false);
			}).catch(err => {
				console.log(err);
				setLoading(false);
				NotificationManager.notify({ message: "Failed to fetch important data from server" });
			})
		return function cleanup() {
			setLoading(true);
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [event_id, router]);
	
	return <Layout user_role="coordinator" appBarTitle={event.name}>
		<Box component={"section"} mb={5}>
			<Grid container spacing={2}>
				<Grid item xs={6} md={6}>
					<Typography variant="subtitle2">Name:</Typography>
					<Typography variant="body1">{event.name ? event.name : <Skeleton />}</Typography>
				</Grid>
				<Grid item xs={6} md={6}>
					<Typography variant="subtitle2">No. of Attendees:</Typography>
					<Typography variant="body1">{event.attendees_number ? event.attends.length : <Skeleton />}</Typography>
				</Grid>
				<Grid item xs={6} md={6}>
					<Typography variant="subtitle2">Description:</Typography>
					<Typography variant="body1">{event.description ? event.description : <Skeleton />}</Typography>
				</Grid>
				<Grid item xs={6} md={6}>
					<Typography variant="subtitle2">Start Date:</Typography>
					<Typography variant="body1">{event.set_date ? event.set_date : <Skeleton />}</Typography>
				</Grid>
				<Grid item xs={6} md={6}>
					<Typography variant="subtitle2">End Date:</Typography>
					<Typography variant="body1">{event.expiry_date ? event.expiry_date : <Skeleton />}</Typography>
				</Grid>
				<Grid item xs={6} md={6}>
					<Typography variant="subtitle2">Allow Duplicates:</Typography>
					<Typography variant="body1">{event ? (event.duplicate ? "Yes" : "No") : <Skeleton />}</Typography>
				</Grid>
			</Grid>
		</Box>

		<Box>
			{
				event.attends ?
					<DataTable title={"Event Attendees"} columns={headCells} rows={event.attendees} pageSize={10} height={"60vh"} />
					: <Skeleton
						animation="wave"
						variant="rectangular"
						width={"100%"}
						height={"40vh"}
					/>
			}
		</Box>

		<Modal
			open={openModal}
			onClose={handleModalClose}
			aria-labelledby="modal-modal-title"
			aria-describedby="modal-modal-description"
			sx={{ minWidth: "300px" }}
		>
			<Box className={styles.Modal}>
				<Box className={styles.CloseButton}>
					<IconButton onClick={handleModalClose}>
						<CloseIcon />
					</IconButton>
				</Box>
				<Box className={styles.ContentWrapper}>
					<iframe width="500px" height="400px" src={`${MIDDLEWARE_ROUTE}${activeUser.VID}/${mosip_secrets}`} title="MOSIP middleware"></iframe>
				</Box>
			</Box>
		</Modal>

		<Modal
			open={openManualModal}
			onClose={handleManualModalClose}
			aria-labelledby="modal-modal-title"
			aria-describedby="modal-modal-description"
			sx={{
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'center',
			}}
		>
			<Box
				className={styles.Modal}
				sx={{
					width: "500px",
					height: "300px",
					padding: "20px",
					borderRadius: "8px",
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
					flexDirection: 'column',
					alignItems: 'center',
				}}
			>
				<Box className={styles.CloseButton}>
					<IconButton onClick={handleManualModalClose}>
						<CloseIcon />
					</IconButton>
				</Box>

				<Box
					className={styles.ContentWrapper}
					sx={{
						margin: '10px',
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						flexDirection: 'column'
					}}
				>
					<Typography variant="h6" gutterBottom>
						<p sx={{ display: 'flex', alignItems: 'center' }}>
							Would you like to authenticate {activeUser.name} manually?
						</p>
						<Divider style={{ margin: '16px 0' }} />
					</Typography>

					<Button
						variant="contained"
						disabled={isLoading}
						onClick={() => handleButtonClick(activeUser)}
						sx={{
							backgroundColor: '#7C0000',
							'&:hover': {
								backgroundColor: '#7C0000',
								boxShadow: 'none',
							},
						}}
					>
						AUTHENTICATE
					</Button>
					{
						isLoading && <LinearProgress sx={{ width: "178px", height: "5px" }} />
					}
				</Box>
			</Box>
		</Modal>
	</Layout>
};