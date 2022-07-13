import { Box } from "@mui/material";
import ActionTable from "../../components/ActionTable/ActionTable";
import Layout from "../../components/Layout/Layout";

export default function Events() {
	return <Layout>
		<Box component="section">
			<h3>Top Section</h3>
		</Box>
		<Box component={"section"}>
			<ActionTable />
		</Box>
	</Layout>
}