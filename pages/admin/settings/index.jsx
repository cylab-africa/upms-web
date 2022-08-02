import { Box } from "@mui/material";
import Layout from "../../../components/Layout/Layout";
import AuthenticationManager from '../../../lib/AuthenticationManager';
import { useRouter } from "next/router";
import { useAppContext } from "../../../context/AppContext";
import { useEffect } from 'react';

export default function Admins() {
	const router = useRouter();
	const {setLoading } = useAppContext();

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
		<Box>
			Settings Page
		</Box>
	</Layout>
}