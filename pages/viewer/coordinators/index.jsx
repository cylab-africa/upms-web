import { Box, Typography } from "@mui/material";
import { useRouter } from "next/router";
import { useEffect } from "react";
import { useSelector } from "react-redux";
import DataTable from "../../../components/DataTable/DataTable";
import Layout from "../../../components/Layout/Layout";
import { useAppContext } from "../../../context/AppContext";
import NotificationManager from "../../../lib/NotificationManager";
import { selectCurrentRole } from "../../../lib/features/auth/authSlice";
import {
  selectUsersByRole,
  useGetUsersQuery,
} from "../../../lib/features/user/userSlice";

export default function Coordinators() {
    const router = useRouter();
    const { setLoading } = useAppContext();
    const role = useSelector(selectCurrentRole);

    const { isError, error, isLoading: isUsersLoading } = useGetUsersQuery();
    const coordinatorUsersData = useSelector((state) =>
        selectUsersByRole(state, "coordinator")
    );

    const headCells = [
        { field: "full_name", headerName: "Name", width: 300 },
        {
            field: "email",
            headerName: "Email",
            width: 300,
            headerAlign: "center",
            align: "center",
        },
        {
            field: "createdAt",
            headerName: "Date Created",
            width: 300,
            headerAlign: "center",
            align: "center",
        },
        {
            field: "is_active",
            headerName: "Status",
            width: 200,
            headerAlign: "center",
            align: "center",
            renderCell: (params) => (
                <Typography>
                    {params.row.active ? "Active" : "Inactive"}
                </Typography>
            ),
        },
    ];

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

    return (
        <Layout
            user_role={role}
            title={"Coordinators"}
            appBarTitle="Coordinators"
        >
            <Box component={"section"} sx={{ mb: 1 }}>
                <DataTable
                    title={"Coordinators"}
                    columns={headCells}
                    rows={coordinatorUsersData}
                    pageSize={10}
                />
            </Box>
        </Layout>
    );
}
