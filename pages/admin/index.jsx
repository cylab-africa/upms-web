import { Box } from "@mui/material";
import DashboardCard from "../../components/DashboardCard/DashboardCard";
import Layout from "../../components/Layout/Layout";
import EventIcon from '@mui/icons-material/Event';
import styles from "./styles/Index.module.scss"
import SimpleTable from '../../components/Table/SimpleTable';
import UserIcon from '@mui/icons-material/SupervisorAccount';
import { useRouter } from "next/router"
import AuthenticationManager from '../../lib/AuthenticationManager';
import { useEffect } from 'react';
import { useAppContext } from "../../context/AppContext";

export default function Dashboard() {
	const router = useRouter();
	const { isLoading, setLoading } = useAppContext();
	useEffect(() => {
		const user = AuthenticationManager.getLoggedUser();
		if (!user || user.role !== "admin") {
			AuthenticationManager.deleteSavedUser();
			router.push("/")
		}
		setLoading(false);
		return function cleanup() {
			setLoading(true);
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [router]);
	return <Layout user_role="admin">
		<Box component="section" className={styles.CardContainer}>
			<DashboardCard className={styles.Card} number="127" text="Events" Icon={<EventIcon />} link={"/admin/events"} />
			<DashboardCard className={styles.Card} number="50" text="Admins" Icon={<UserIcon />} link={"/admin/admins"} />
			<DashboardCard className={styles.Card} number="17" text="Cordinators" Icon={<UserIcon />} link={"/admin/coordinators"} />
		</Box>
		<Box component={"section"} className={styles.TableSection}>
			<SimpleTable headings={["name", "email"]} rows={[{ name: "peter", email: "email@email.com" }, { name: "Jean Doe", email: "email1@email.com" }, { name: "John Doe", email: "email2@email.com" }]} />
		</Box>
	</Layout>
}