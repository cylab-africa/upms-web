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
import { selectProgramById, useGetProgramsQuery } from "../../../lib/features/program/programSlice";

export default function ProgramDetails() {
    const router = useRouter();
    const { isLoading, setLoading } = useAppContext();
    const role = useSelector(selectCurrentRole);

    const programId = router.query.program;

    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [selectedRow, setSelectedRow] = useState();

    const { isLoading: isProgramLoading } = useGetProgramsQuery();
    const program = useSelector((state) => selectProgramById(state, programId));

    const { data: programAttendeesData, isLoading: isProgramAttendeesDataLoading } = useGetProgramBeneficiariesQuery({
        id: programId,
    });
    const programAttendees = programAttendeesData?.entities ? Object.values(programAttendeesData.entities) : [];

    useEffect(() => {
        if (!role) return;
        if (role !== "viewer") router.push("/");
    }, [role, router]);

    useEffect(() => {
        if (programId && !program?.length) setLoading(isProgramLoading);
    }, [programId, program, isProgramLoading, setLoading]);

    const handleDrawerClose = () => {
        setSelectedRow(null);
        setIsDrawerOpen(false);
    };

    const handleViewClick = (row) => {
        setSelectedRow(row);
        setIsDrawerOpen(true);
    };

    const headCells = [
        {
            field: "name",
            headerName: "Name",
            width: 250,
            headerAlign: "left",
            align: "left",
            renderCell: (params) => params.row.metadata?.beneficiaryName,
        },
        {
            field: "vid",
            headerName: "VID",
            width: 300,
            headerAlign: "center",
            align: "center",
        },
        {
            field: "uin",
            headerName: "UIN",
            width: 250,
            align: "center",
            headerAlign: "center",
        },
        {
            headerName: "Actions",
            field: "actions",
            type: "actions",
            headerAlign: "center",
            align: "center",
            width: 100,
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
            <Box display={"flex"} mb={2} justifyContent={"flex-end"}>
                <ModalButton
                    variant={"outlined"}
                    text="View Details"
                    width={"720px"}
                    startIcon={<InfoOutlined size={20} />}
                >
                    <ProgramDetailsModal eventDetails={program} attendees={programAttendees} />
                </ModalButton>
            </Box>

            {/* <pre>{JSON.stringify(activeUser, null, 4)}</pre> */}

            <Box>
                {programAttendees ? (
                    <DataTable
                        title={"Program Attendees"}
                        columns={headCells}
                        rows={programAttendees || []}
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
                // handleEditSubsidy={handleEditSubsidy}
                isLoading={isProgramAttendeesDataLoading}
            />
        </Layout>
    );
}
