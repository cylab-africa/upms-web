import { Box } from "@mui/material";
import { useRouter } from "next/router";
import { useEffect } from "react";
import { useSelector } from "react-redux";
import DataTable from "../../../components/DataTable/DataTable";
import Layout from "../../../components/Layout/Layout";
import { useAppContext } from "../../../context/AppContext";
import NotificationManager from "../../../lib/NotificationManager";
import { selectCurrentRole } from "../../../lib/features/auth/authSlice";
import {
    selectAllCitizens,
    useGetCitizensQuery,
} from "../../../lib/features/citizen/citizenSlice";

export default function Citizens() {
    const router = useRouter();
    const { setLoading } = useAppContext();
    const role = useSelector(selectCurrentRole);

    const { isLoading, isError, error } = useGetCitizensQuery();
    const data = useSelector(selectAllCitizens) || [];

    useEffect(() => {
        if (role !== "viewer") {
            router.push("/");
            return;
        }

        if (data) {
            setLoading(isLoading);
        }

        if (!data || isError) {
            NotificationManager.notify({
                message: error?.data?.message || "Failed to fetch citizens!",
            });
        }
    }, [role, router, data, error, isError, setLoading, isLoading]);

    const headCells = [
        // { field: "name", headerName: "Name", width: 300 },
        {
            field: "vid",
            headerName: "VID",
            // width: 270,
            flex: 1,
            headerAlign: "center",
            align: "center",
        },
        {
            field: "uin",
            headerName: "UIN",
            headerAlign: "center",
            align: "center",
            // width: 200,
            flex: 1,
            renderCell: (params) => {
                const uinEnd = params.row.uin_end;
                return `*******${uinEnd}`;
            },
        },
        {
            field: "previous_auth_time",
            headerName: "Previous Auth Time",
            // width: 200,
            flex: 1,
            headerAlign: "center",
            align: "center",
        },
    ];

    return (
        <Layout
            user_role={role}
            sx={{ mb: 1 }}
            title={"Citizens"}
            appBarTitle="Citizens"
        >
            <Box component={"section"}>
                <DataTable
                    title={"Citizens"}
                    columns={headCells}
                    rows={data}
                    pageSize={10}
                />
            </Box>
        </Layout>
    );
}
