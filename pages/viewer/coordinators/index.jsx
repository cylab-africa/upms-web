import { Box, Typography } from "@mui/material";
import { useRouter } from "next/router";
import { useEffect } from "react";
import { useSelector } from "react-redux";
import DataTable from "../../../components/DataTable/DataTable";
import Layout from "../../../components/Layout/Layout";
import { useAppContext } from "../../../context/AppContext";
import { selectCurrentRole } from "../../../lib/features/auth/authSlice";
import { selectUsersByRole, useGetUsersQuery } from "../../../lib/features/user/userApi";
import NotificationManager from "../../../lib/NotificationManager";
import { getStatusColor } from "../../../utils/getStatusColor";

export default function Coordinators() {
    const router = useRouter();
    const role = useSelector(selectCurrentRole);
    const { setLoading } = useAppContext();

    const { isError, error, isLoading: isUsersLoading } = useGetUsersQuery();
    const coordinatorUsersData = useSelector((state) => selectUsersByRole(state, "coordinator"));

    useEffect(() => {
        if (role !== "viewer") {
            router.push("/");
            return;
        }
        if (isError) {
            NotificationManager.notify({
                message: error?.data?.message || "Failed to fetch coordinators",
                type: "error",
            });
        }
        setLoading(isUsersLoading);
    }, [role, router, isUsersLoading, setLoading, error, isError]);

    const headCells = [
        {
            field: "full_name",
            headerName: "Name",
            // width: 250,
            flex: 1,
        },
        {
            field: "email",
            headerName: "Email",
            flex: 1,
            // width: 250,
            headerAlign: "center",
            align: "center",
        },
        {
            field: "createdAt",
            headerName: "Date Created",
            flex: 1,
            // width: 200,
            headerAlign: "center",
            align: "center",
        },
        {
            field: "active",
            headerName: "Status",
            flex: 1,
            // width: 200,
            headerAlign: "center",
            align: "center",
            renderCell: (params) => (
                <Box
                    sx={{
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        px: 1.5,
                        py: 0.2,
                        borderRadius: "16px",
                        backgroundColor: getStatusColor(params.row.active ? "active" : "inactive").bg,
                        border: `1px solid ${getStatusColor(params.row.active ? "active" : "inactive").border}`,
                    }}
                >
                    <Typography
                        variant="caption"
                        sx={{
                            color: getStatusColor(params.row.active ? "active" : "inactive").text,
                            fontWeight: 600,
                        }}
                    >
                        {params.row.active ? "Active" : "Inactive"}
                    </Typography>
                </Box>
            ),
        },
    ];

    return (
        <Layout user_role={role} title={"Coordinators"} appBarTitle="Coordinators">
            <Box component={"section"} mt={3}>
                <DataTable title={"Coordinators"} columns={headCells} rows={coordinatorUsersData} pageSize={10} />
            </Box>
        </Layout>
    );
}
