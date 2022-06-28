import { Box } from "@mui/material";
import DashboardCard from "../../components/DashboardCard/DashboardCard";
import Layout from "../../components/Layout/Layout";
import EventIcon from '@mui/icons-material/Event';
import styles from "./styles/Index.module.scss"
import UserIcon from '@mui/icons-material/SupervisorAccount';

export default function Dashboard(){
	return	<Layout>
		<Box component="section" className={styles.CardContainer}>
			<DashboardCard className={styles.Card} number="127" text="Events" Icon={<EventIcon />} />
			<DashboardCard className={styles.Card} number="50" text="Admins" Icon={<UserIcon />} />
			<DashboardCard className={styles.Card} number="17" text="Cordinators" Icon={<UserIcon />} />
		</Box>
		
	</Layout>
}