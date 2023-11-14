import { Box, Divider, Grid, TextField, Typography } from "@mui/material";
import Layout from "../../../components/Layout/Layout";
import AuthenticationManager from '../../../lib/AuthenticationManager';
import { useRouter } from "next/router";
import { useAppContext } from "../../../context/AppContext";
import { useEffect, useState } from 'react';
import Participants from "../../../components/Participants";
import Chip from "../../../components/Chip";
import MiddlewareConfig from "../../../components/MiddlewareConfig";

export default function Admins() {
	const router = useRouter();
	const { setLoading } = useAppContext();
	const [activeComponent, setActiveComponent] = useState("participant");

	const handleClick = (evt) => {
		switch (evt.target.innerHTML) {
			case "Devices":
				setActiveComponent("device");
				break;
			case "Participants":
				setActiveComponent("participant");
				break;
			default:
				break;
		}
	};

	// const handleEditParticipant = (row) => {
	// 	setParticipantRow(row);
	// 	setOpenModal(true);
	// };

	// const headCells = [
	// 	{ field: 'name', headerName: 'Name', width: 250 },
	// 	{ field: 'andrewID', headerName: 'andrewID', width: 200 },
	// 	{ field: 'VID', headerName: 'VID', width: 200 },
	// 	{ field: 'createdAt', headerName: 'Created At', width: 200 },
	// 	{
	// 		headerName: 'Actions',
	// 		type: 'actions',
	// 		field: 'actions',
	// 		width: 80,
	// 		getActions: (params) => [
	// 			<GridActionsCellItem
	// 				icon={<EditIcon />}
	// 				label="edit"
	// 				onClick={() => handleEditParticipant(params.row)}
	// 				key={params.id}
	// 				showInMenu
	// 			/>,
	// 		],
	// 	},
	// ];

	useEffect(() => {
		const user = AuthenticationManager.getLoggedUser();
		if (!user || user.role !== "admin") {
			AuthenticationManager.deleteSavedUser();
			router.push("/")
		}
		setLoading(false);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	return <Layout user_role="admin">
		<Box>
			<Typography variant="h4">Settings</Typography>
			<Divider sx={{ mb: 1 }} />
			<Grid container sx={{ marginBottom: 1, borderBottom: "1px solid #eeeeee" }}>
				<Grid item sm={6} xs={12} lg={6} sx={{ marginBottom: 1 }}>
					<Box gutterBottom component={"section"} sx={{ display: "flex", justifyContent: "space-around" }}>
						<Typography variant="subtitle2">Change Page:</Typography>
						<Chip label="Participants" variant={activeComponent === "participant" ? "contained" : "outlined"} onClick={handleClick} />
						<Chip label="Middleware" variant={activeComponent === "middleware" ? "contained" : "outlined"} onClick={handleClick} />
					</Box>
				</Grid>
			</Grid>
			{activeComponent === "participant" &&
				<Participants />
			}
			{activeComponent === "middleware" &&
				<MiddlewareConfig />
			}
		</Box>
	</Layout>
}