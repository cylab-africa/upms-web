import { Box, Divider, Grid } from "@mui/material";
import Layout from "../../../components/Layout/Layout";
import AuthenticationManager from '../../../lib/AuthenticationManager';
import { useRouter } from "next/router";
import { useAppContext } from "../../../context/AppContext";
import { useEffect, useState } from 'react';
import Participants from "../../../components/Participants";
import Chip from "../../../components/Chip";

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
	}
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
			<Grid container sx={{ marginBottom: 1, borderBottom: "1px solid #eeeeee" }}>
				<Grid item sm={6} xs={12} lg={6} sx={{ marginBottom: 1 }}>
					<Box gutterBottom component={"section"} sx={{ display: "flex", justifyContent: "space-around" }}>
						<Chip label="Participants" variant={activeComponent === "participant" ? "contained" : "outlined"} onClick={handleClick} />
						<Chip label="Devices" variant={activeComponent === "device" ? "contained" : "outlined"} onClick={handleClick} />
					</Box>
				</Grid>
			</Grid>

			<Grid container>
				<Grid item sm={12} lg={12} xl={8} xs={12}>
					{activeComponent === "participant" &&
						<Participants />
					}
					{activeComponent === "device" &&
						<h1>Devices</h1>
					}
				</Grid>
			</Grid>
		</Box>
	</Layout>
}