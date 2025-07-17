import { InfoOutlined } from "@mui/icons-material";
import { Box, Skeleton } from "@mui/material";
import { GridActionsCellItem } from "@mui/x-data-grid";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { BsEye } from "react-icons/bs";
import { useSelector } from "react-redux";
import DataTable from "../../../components/DataTable/DataTable";
import Layout from "../../../components/Layout/Layout";
import ModalButton from "../../../components/ModalButton/ModalButton";
import AttendeeDrawer from "../../../components/Program/AttendeeDrawer";
import ProgramDetailsModal from "../../../components/Program/ProgramDetailsModal";
import { useAppContext } from "../../../context/AppContext";
import { selectCurrentRole } from "../../../lib/features/auth/authSlice";
import {
    selectProgramById,
    useGetProgramBeneficiariesQuery,
    useGetProgramsQuery,
} from "../../../lib/features/program/programSlice";
import NotificationManager from "../../../lib/NotificationManager";

export default function ProgramDetails() {
    const router = useRouter();
    const { isLoading, setLoading } = useAppContext();
    const role = useSelector(selectCurrentRole);

    const programId = router.query.program;

    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [selectedRow, setSelectedRow] = useState();

    const { isLoading: isProgramLoading } = useGetProgramsQuery();

    const program = useSelector((state) => selectProgramById(state, programId));

    const {
        data: beneficiariesData,
        isError,
        error,
    } = useGetProgramBeneficiariesQuery({ id: programId }, { skip: !programId });
    const beneficiaries = beneficiariesData?.entities ? Object.values(beneficiariesData.entities) : [];

    useEffect(() => {
        if (role !== "viewer") {
            router.push("/");
            return;
        }

        // if (programId && !program) {
        //     setLoading(isProgramLoading);
        // }
        if (isError) {
            NotificationManager.notify({
                message: error?.data?.message || "Failed to fetch Attendees!",
                type: "error",
            });
        }
    }, [role, router, program, isError, error, programId, setLoading, isProgramLoading]);

    const handleDrawerClose = () => {
        setSelectedRow(null);
        setIsDrawerOpen(false);

        setSelectedRow(null);
    };

    const handleViewClick = (row) => {
        setSelectedRow(row);
        setIsDrawerOpen(true);
    };

    const headCells = [
        {
            field: "vid",
            headerName: "VID",
            // width: 200,
            flex: 1,
            headerAlign: "left",
            align: "left",
            renderCell: (params) => (params.row.vid ? params.row.vid : "-"),
        },
        {
            field: "uin",
            headerName: "UIN",
            // width: 250,
            flex: 1,
            align: "center",
            headerAlign: "center",
        },
        {
            headerName: "Actions",
            field: "actions",
            type: "actions",
            headerAlign: "center",
            align: "center",
            // width: 100,
            flex: 1,
            getActions: (params) => [
                <GridActionsCellItem
                    icon={<BsEye />}
                    label="View More"
                    onClick={() => {
                        handleViewClick(params.row);
                    }}
                    key={params.id}
                    showInMenu
                />,
            ],
        },
    ];

    return (
        <Layout
            user_role={role}
            appBarTitle={
                (program?.name?.length > 40 ? `${program?.name.slice(0, 40) + "..."}` : program?.name) ||
                "Program Details"
            }
            title={program?.name}
        >
            <Box display={"flex"} alignItems={"center"} mb={2} justifyContent={"space-between"}>
                <ModalButton
                    variant={"outlined"}
                    text="View Details"
                    width={"720px"}
                    startIcon={<InfoOutlined size={20} />}
                >
                    <ProgramDetailsModal eventDetails={program} attendees={beneficiaries} />
                </ModalButton>
            </Box>
            <Box>
                {beneficiaries ? (
                    <DataTable
                        title={"Program Attendees"}
                        columns={headCells}
                        rows={beneficiaries || []}
                        pageSize={10}
                        height={"70vh"}
                    />
                ) : (
                    <Skeleton animation="pulse" variant="rectangular" width={"100%"} height={"40vh"} />
                )}
            </Box>
            <AttendeeDrawer
                isDrawerOpen={isDrawerOpen}
                handleDrawerClose={handleDrawerClose}
                selectedRow={selectedRow}
                program={program}
            />
        </Layout>
    );
}
