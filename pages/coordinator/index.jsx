import { Box } from "@mui/material";
import DashboardCard from "../../components/DashboardCard/DashboardCard";
import Layout from "../../components/Layout/Layout";
import EventIcon from '@mui/icons-material/Event';
import styles from "./styles/Index.module.scss"
import SimpleTable from '../../components/Table/SimpleTable';
import UserIcon from '@mui/icons-material/SupervisorAccount';

export default function Dashboard(){

	return <Layout user_role="coordinator">
		<Box component="section" className={styles.CardContainer}>
			<DashboardCard className={styles.Card} number="127" text="Events" Icon={<EventIcon />} link={"/admin/events"} />
		</Box>
		<Box component={"section"} className={styles.TableSection}>
			<SimpleTable headings={["name", "email"]} rows={[{ name: "peter", email: "email@email.com" }, { name: "Jean Doe", email: "email1@email.com" }, { name: "John Doe", email: "email2@email.com" }]}/>
		</Box>
	</Layout>
}