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

export default function Admins() {
    const router = useRouter();
    const role = useSelector(selectCurrentRole);
    const { setLoading } = useAppContext();

    const { isLoading: isUsersLoading, isError, error } = useGetUsersQuery();
    const adminUsersData = useSelector((state) => selectUsersByRole(state, "admin"));

    useEffect(() => {
        if (role !== "viewer") {
            router.push("/");
            return;
        }

        if (adminUsersData) {
            setLoading(isUsersLoading);
        }

        if (isError || !adminUsersData) {
            NotificationManager.notify({
                message: error?.data?.message || "Failed to fetch administrators!",
                type: "error",
            });
        }
    }, [role, router, adminUsersData, error, isError, setLoading, isUsersLoading]);

    const headCells = [
        {
            field: "full_name",
            headerName: "Name",
            // width: 300,
            flex: 1,
            align: "left",
            headerAlign: "left",
        },
        {
            field: "email",
            headerName: "Email",
            // width: 300,
            flex: 1,
            align: "center",
            headerAlign: "center",
        },
        {
            field: "createdAt",
            headerName: "Date Created",
            // width: 300,
            flex: 1,
            align: "center",
            headerAlign: "center",
        },
        {
            field: "active",
            headerName: "Status",
            // width: 200,
            flex: 1,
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
        <Layout user_role={role} title="Admins" appBarTitle="Admins">
            <Box component={"section"} mt={3}>
                <DataTable title={"Admins"} columns={headCells} rows={adminUsersData} pageSize={10} />
            </Box>
        </Layout>
    );
}
