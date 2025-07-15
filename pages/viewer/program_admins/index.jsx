import { Box } from "@mui/material";
import { useRouter } from "next/router";
import { useEffect } from "react";
import { useSelector } from "react-redux";
import DataTable from "../../../components/DataTable/DataTable";
import Layout from "../../../components/Layout/Layout";
import { useAppContext } from "../../../context/AppContext";
import { selectCurrentRole } from "../../../lib/features/auth/authSlice";
import { selectUsersByRole, useGetUsersQuery } from "../../../lib/features/user/userSlice";
import NotificationManager from "../../../lib/NotificationManager";

export default function ProgramAdmins() {
    const router = useRouter();
    const role = useSelector(selectCurrentRole);
    const { setLoading } = useAppContext();

    const { isLoading: isUsersLoading } = useGetUsersQuery();
    const programAdminUsersData = useSelector((state) => selectUsersByRole(state, "event_admin"));

    useEffect(() => {
        if (role !== "viewer") {
            router.push("/");
            return;
        }

        setLoading(isUsersLoading);

        if (!programAdminUsersData) {
            NotificationManager.notify({
                message: "Failed to fetch program administrators!",
            });
        }
    }, [role, router, programAdminUsersData, isUsersLoading, setLoading]);

    const headCells = [
        {
            field: "full_name",
            headerName: "Name",
            // width: 300,
            flex: 1,
            headerAlign: "left",
            align: "left",
        },
        {
            field: "email",
            headerName: "Email",
            // width: 300,
            flex: 1,
            headerAlign: "center",
            align: "center",
        },
        {
            field: "createdAt",
            headerName: "Date Created",
            // width: 300,
            flex: 1,
            headerAlign: "center",
            align: "center",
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
                        px: 2,
                        py: 0.5,
                        borderRadius: 1,
                        backgroundColor: params.row.active ? "primary.light" : "error.light",
                        fontWeight: 500,
                        fontSize: "0.875rem",
                        minWidth: 80,
                        justifyContent: "center",
                        color: "primary.contrastText",
                    }}
                >
                    {params.row.active ? "Active" : "Inactive"}
                </Box>
            ),
        },
    ];

    return (
        <Layout user_role={role} title="Program Admins" appBarTitle="Program Admins">
            <Box component={"section"} mt={3}>
                <DataTable
                    title={"Event Admin"}
                    columns={headCells}
                    rows={programAdminUsersData}
                    pageSize={10}
                    getRowClassName={(params) => (params.row.active ? "" : "disabled-row")}
                    sx={{
                        ".disabled-row": {
                            backgroundColor: "rgba(0, 0, 0, 0.1)",
                            color: "rgba(0, 0, 0, 0.05)",
                        },
                    }}
                />
            </Box>
        </Layout>
    );
}
