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
  selectAllParticipants,
  useGetParticipantsQuery,
} from "../../../lib/features/participant/participantSlice";

export default function Participants() {
    const router = useRouter();
    const { isLoading, setLoading } = useAppContext();
    const role = useSelector(selectCurrentRole);

    const {
        isLoading: isParticipantsLoading,
        isError,
        error,
    } = useGetParticipantsQuery();
    const participantsData = useSelector(selectAllParticipants) || [];

    useEffect(() => {
        if (role !== "viewer") {
            router.push("/");
            return;
        }

        if (participantsData) {
            setLoading(isParticipantsLoading);
        }

        if (!participantsData || isError) {
            NotificationManager.notify({
                message: error?.data?.message || "Failed to fetch citizens!",
            });
        }
    }, [
        role,
        router,
        participantsData,
        error,
        isError,
        setLoading,
        isParticipantsLoading,
    ]);

    const headCells = [
        { field: "name", headerName: "Name", width: 300 },
        {
            field: "andrewID",
            headerName: "andrewID",
            width: 270,
            headerAlign: "center",
            align: "center",
        },
        {
            field: "VID",
            headerName: "VID",
            headerAlign: "center",
            align: "center",
            width: 200,
            renderCell: (params) => {
                const vidEnd = params.row.VID_end;
                return `*******${vidEnd}`;
            },
        },
        {
            field: "createdAt",
            headerName: "Date Created",
            width: 270,
            headerAlign: "center",
            align: "center",
        },
    ];

    return (
        <Layout
            user_role={role}
            sx={{ mb: 1 }}
            title={"Participants"}
            appBarTitle="Participants"
        >
            <Box component={"section"}>
                <DataTable
                    title={"Participants"}
                    columns={headCells}
                    rows={participantsData}
                    pageSize={10}
                />
            </Box>
        </Layout>
    );
}
