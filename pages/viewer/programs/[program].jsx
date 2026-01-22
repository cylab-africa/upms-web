import { InfoOutlined } from "@mui/icons-material";
import { Box, Chip, Skeleton, Tooltip } from "@mui/material";
import { alpha } from "@mui/material/styles";
import { GridActionsCellItem } from "@mui/x-data-grid";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { BsEye } from "react-icons/bs";
import { FaFingerprint } from "react-icons/fa";
import { SiAuthelia } from "react-icons/si";
import { useSelector } from "react-redux";
import DataTable from "../../../components/DataTable/DataTable";
import Layout from "../../../components/Layout/Layout";
import ModalButton from "../../../components/ui/ModalButton";
import AttendeeDrawer from "../../../components/Program/AttendeeDrawer";
import ProgramDetailsModal from "../../../components/Program/ProgramDetailsModal";
import { useAppContext } from "../../../context/AppContext";
import { selectCurrentRole } from "../../../lib/features/auth/authSlice";
import {
    selectProgramById,
    useGetProgramBeneficiariesQuery,
    useGetProgramsQuery,
} from "../../../lib/features/program/programApi";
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
    };

    const handleViewClick = (row) => {
        setSelectedRow(row);
        setIsDrawerOpen(true);
    };

    const headCells = [
        {
            field: "fullName",
            headerName: "Full Name",
            flex: 1.5,
            headerAlign: "left",
            align: "left",
            renderCell: (params) => (params.row.fullName ? params.row.fullName : "-"),
        },
        {
            field: "email",
            headerName: "Email",
            flex: 1.2,
            headerAlign: "center",
            align: "center",
            renderCell: (params) => (params.row.email ? params.row.email : "-"),
        },
        {
            field: "vid",
            headerName: "VID",
            flex: 0.8,
            headerAlign: "center",
            align: "center",
            renderCell: (params) => (params.row.vid ? params.row.vid : "-"),
        },
        {
            field: "uin",
            headerName: "UIN",
            flex: 1,
            align: "center",
            headerAlign: "center",
        },
        {
            field: "auth_type",
            headerName: "Auth-Type",
            flex: 1,
            headerAlign: "center",
            align: "center",
            renderCell: (params) => {
                const authType = params.row.auth_type;
                const isBiometric = authType === "MOSIP";
                const isManual = authType === "MANUAL";
                const label = isBiometric ? "Biometric" : isManual ? "Manual" : "N/A";

                return (
                    <Chip
                        label={label}
                        size="small"
                        sx={{
                            minWidth: 80,
                            fontWeight: 600,
                            fontSize: "0.75rem",
                            height: 28,
                            "& .MuiChip-label": {
                                px: 2,
                            },
                            ...(isBiometric && {
                                backgroundColor: (theme) => alpha(theme.palette.success.main, 0.15),
                                color: "success.dark",
                                border: "1.5px solid",
                                borderColor: "success.main",
                                "&:hover": {
                                    backgroundColor: (theme) => alpha(theme.palette.success.main, 0.25),
                                },
                            }),
                            ...(isManual && {
                                backgroundColor: (theme) => alpha(theme.palette.warning.main, 0.15),
                                color: "warning.dark",
                                border: "1.5px solid",
                                borderColor: "warning.main",
                                "&:hover": {
                                    backgroundColor: (theme) => alpha(theme.palette.warning.main, 0.25),
                                },
                            }),
                            ...(!isBiometric &&
                                !isManual && {
                                    backgroundColor: (theme) => alpha(theme.palette.grey[500], 0.15),
                                    color: "text.secondary",
                                    border: "1.5px solid",
                                    borderColor: "grey.400",
                                }),
                        }}
                    />
                );
            },
        },
        {
            headerName: "Actions",
            field: "actions",
            type: "actions",
            headerAlign: "center",
            align: "center",
            flex: 1.2,
            getActions: (params) => [
                <GridActionsCellItem
                    icon={
                        <Tooltip title="View Details">
                            <BsEye size={18} />
                        </Tooltip>
                    }
                    label="View Details"
                    onClick={() => {
                        handleViewClick(params.row);
                    }}
                    key={`view-${params.id}`}
                    sx={{
                        color: "primary.main",
                        "&:hover": {
                            backgroundColor: "primary.light",
                            color: "white",
                        },
                    }}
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
                    text="Manage Program"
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
                        height={"80vh"}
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
