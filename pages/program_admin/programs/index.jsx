import CloseIcon from "@mui/icons-material/Close";
import EditIcon from "@mui/icons-material/Edit";
import SecurityIcon from "@mui/icons-material/Security";
import UpdateIcon from "@mui/icons-material/Update";
import {
    Box,
    Button,
    Divider,
    IconButton,
    Modal,
    Stack,
    Typography,
} from "@mui/material";
import { GridActionsCellItem } from "@mui/x-data-grid";
import { useRouter } from "next/router";
import { useCallback, useEffect, useState } from "react";
import { IoMdAdd } from "react-icons/io";
import { useSelector } from "react-redux";
import UpdateProgramForm from "../../../components/AddEventForm/UpdateProgramForm";
import DataTable from "../../../components/DataTable/DataTable";
import Layout from "../../../components/Layout/Layout";
import ModalButton from "../../../components/ModalButton/ModalButton";
import CreateProgram from "../../../components/Program/CreateProgram";
import { useAppContext } from "../../../context/AppContext";
import { selectCurrentRole } from "../../../lib/features/auth/authSlice";
import {
    selectAllPrograms,
    useGetProgramsQuery,
    useUpdateProgramStatusMutation,
} from "../../../lib/features/program/programSlice";
import NotificationManager from "../../../lib/NotificationManager";

import styles from "./Event.module.scss";

export default function ProgramsPage() {
    const router = useRouter();
    const { setLoading } = useAppContext();
    const role = useSelector(selectCurrentRole);
    const [currentRow, setCurrentRow] = useState({});
    const [openModal, setOpenModal] = useState(false);

    const [openStatusModal, setOpenStatusModal] = useState(false);

    const {
        error,
        isError,
        isLoading: isProgramsLoading,
    } = useGetProgramsQuery();

    const programs = useSelector(selectAllPrograms) || [];
    const [updateProgramStatus, { isLoading: isStatusUpdating }] =
        useUpdateProgramStatusMutation();

    useEffect(() => {
        if (role !== "event_admin") {
            router.push("/");
            return;
        }
        setLoading(isProgramsLoading);

        if (isError) {
            NotificationManager.notify({
                message: error?.data?.message || "Failed to fetch programs",
                type: "error",
            });
        }
    }, [role, router, isProgramsLoading, isError, error, setLoading]);

    const handleModalClose = () => {
        setOpenModal(false);
    };

    const administerEvent = useCallback(
        (id) => {
            router.push(`programs/${id}`);
        },
        [router]
    );

    const EditEvent = useCallback(
        (row) => () => {
            setCurrentRow(row);
            setOpenModal(true);
        },
        []
    );

    const handleStatusModalOpen = () => {
        setOpenStatusModal(true);
    };

    const handleStatusModalClose = () => {
        setOpenStatusModal(false);
    };

    const updateEventStatus = useCallback(
        (row) => () => {
            setCurrentRow(row);
            handleStatusModalOpen();
        },
        []
    );

    const handleApproveButtonClick = async (row) => {
        try {
            const result = await updateProgramStatus({
                programId: row.id,
                status: "APPROVED",
            }).unwrap();

            NotificationManager.notify({
                message: result.message,
                type: "success",
            });
            handleStatusModalClose();
        } catch (err) {
            NotificationManager.notify({
                message: err.data?.message || "Failed to update program status",
                type: "error",
            });
        }
    };

    const handleRejectButtonClick = async (row) => {
        try {
            const result = await updateProgramStatus({
                programId: row.id,
                status: "REJECTED",
            }).unwrap();

            NotificationManager.notify({
                message: result.message,
                type: "success",
            });
            handleStatusModalClose();
        } catch (err) {
            NotificationManager.notify({
                message: err.data?.message || "Failed to update program status",
                type: "error",
            });
        }
    };

    const getStatusColor = (status) => {
        switch (status?.toLowerCase()) {
            case "approved":
                return {
                    bg: "#E8F5E9",
                    text: "#2E7D32",
                    border: "#A5D6A7",
                };
            case "not-approved":
                return {
                    bg: "#FFF3E0",
                    text: "#E65100",
                    border: "#FFB74D",
                };
            case "pending":
                return {
                    bg: "#E3F2FD",
                    text: "#1565C0",
                    border: "#90CAF9",
                };
            case "rejected":
                return {
                    bg: "#FFEBEE",
                    text: "#C62828",
                    border: "#EF9A9A",
                };
            default:
                return {
                    bg: "#F5F5F5",
                    text: "#616161",
                    border: "#E0E0E0",
                };
        }
    };

    const headCells = [
        {
            field: "name",
            headerName: "Name",
            width: 350,
            headerAlign: "left",
            align: "left",
        },
        {
            field: "createdAt",
            headerName: "Date Created",
            width: 250,
            headerAlign: "center",
            align: "center",
        },
        {
            field: "startDate",
            headerName: "Start Date",
            width: 200,
            headerAlign: "center",
            align: "center",
        },
        {
            field: "endDate",
            headerName: "End Date",
            width: 200,
            headerAlign: "center",
            align: "center",
        },
        {
            field: "attendeesNumber",
            headerName: "No. of Attendees",
            width: 200,
            headerAlign: "center",
            align: "center",
        },
        {
            field: "status",
            headerName: "Status",
            headerAlign: "center",
            align: "center",
            width: 200,
            renderCell: (params) => (
                <Box
                    sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        px: 2,
                        py: 0.3,
                        borderRadius: "16px",
                        backgroundColor: getStatusColor(params.row.status).bg,
                        border: `1px solid ${
                            getStatusColor(params.row.status).border
                        }`,
                        minWidth: "80px",
                    }}
                >
                    <Typography
                        variant="caption"
                        sx={{
                            color: getStatusColor(params.row.status).text,
                            fontWeight: 600,
                        }}
                    >
                        {params.row.status}
                    </Typography>
                </Box>
            ),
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
                    icon={<SecurityIcon />}
                    label="Administer"
                    onClick={() => administerEvent(params.id)}
                    key={params.id}
                    showInMenu
                />,
                <GridActionsCellItem
                    icon={<EditIcon />}
                    label="Edit Program"
                    onClick={EditEvent(params.row)}
                    key={params.id}
                    showInMenu
                />,
                <GridActionsCellItem
                    icon={<UpdateIcon />}
                    label="Update Status"
                    onClick={updateEventStatus(params.row)}
                    key={params.id}
                    showInMenu
                />,
            ],
        },
    ];

    console.log("currentRow", currentRow);

    return (
        <Layout user_role={role} title="Programs" appBarTitle="Programs">
            <Box component="section" className={styles.TopSection}>
                <ModalButton
                    text={"Add Program"}
                    startIcon={<IoMdAdd size={20} />}
                >
                    <CreateProgram title={"Programs"} />
                </ModalButton>
            </Box>

            <Box component={"section"}>
                <DataTable
                    title={"Programs"}
                    columns={headCells}
                    rows={programs}
                    checkboxSelection={true}
                    handleRowClick={administerEvent}
                    pageSize={10}
                    disableColumnMenu={false}
                />
            </Box>

            <Modal
                open={openModal}
                onClose={handleModalClose}
                aria-labelledby="modal-modal-title"
                aria-describedby="modal-modal-description"
            >
                <Box className="Modal">
                    <Box className="CloseButton">
                        <IconButton onClick={handleModalClose}>
                            <CloseIcon sx={{ color: "white" }} />
                        </IconButton>
                    </Box>

                    <Box className="ContentWrapper">
                        <UpdateProgramForm event={currentRow} />
                    </Box>
                </Box>
            </Modal>

            <UpdateStatusModal
                open={openStatusModal}
                onClose={handleStatusModalClose}
                currentRow={currentRow}
                isProgramsLoading={isProgramsLoading}
                onApprove={handleApproveButtonClick}
                onReject={handleRejectButtonClick}
            />
        </Layout>
    );
}

import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import EventIcon from "@mui/icons-material/Event";
import GroupIcon from "@mui/icons-material/Group";
import PersonIcon from "@mui/icons-material/Person";

function UpdateStatusModal({
    open,
    onClose,
    currentRow,
    isProgramsLoading,
    onApprove,
    onReject,
}) {
    const isStartDatePassed = new Date(currentRow?.startDate) < new Date();

    const programInfo = [
        {
            label: "Program Name",
            value: currentRow?.name,
            icon: <EventIcon color="primary" />,
        },
        {
            label: "Number of Attendees",
            value: currentRow?.attendeesNumber,
            icon: <GroupIcon color="primary" />,
        },
        {
            label: "Created By",
            value: currentRow?.creatorName,
            icon: <PersonIcon color="primary" />,
        },
        // {
        //     label: "Date Created",
        //     value: new Date(currentRow?.createdAt).toDateString(),
        //     icon: <CalendarTodayIcon color="primary" />,
        // },
        {
            label: "Start Date",
            value: new Date(currentRow?.startDate).toDateString(),
            icon: <CalendarTodayIcon color="primary" />,
        },
        {
            label: "End Date",
            value: new Date(currentRow?.endDate).toDateString(),
            icon: <CalendarTodayIcon color="primary" />,
        },
        {
            label: "Program Status",
            value: currentRow?.status,
            icon: <UpdateIcon color="primary" />,
        },
    ];

    const renderActionButtons = () => {
        const isDisabled = isProgramsLoading || isStartDatePassed;

        switch (currentRow?.status?.toLowerCase()) {
            case "pending":
            case "not-approved":
                return (
                    <Stack direction="row" spacing={2} sx={{ mt: 3 }}>
                        <Button
                            variant="contained"
                            color="success"
                            disabled={isDisabled}
                            onClick={() => onApprove(currentRow)}
                            sx={{ minWidth: 120 }}
                        >
                            Approve
                        </Button>
                        <Button
                            variant="contained"
                            color="error"
                            disabled={isDisabled}
                            onClick={() => onReject(currentRow)}
                            sx={{ minWidth: 120 }}
                        >
                            Reject
                        </Button>
                    </Stack>
                );

            case "approved":
                return (
                    <Stack direction="row" spacing={2} sx={{ mt: 3 }}>
                        <Button
                            variant="contained"
                            color="error"
                            disabled={isDisabled}
                            onClick={() => onReject(currentRow)}
                            sx={{ minWidth: 120 }}
                        >
                            Reject
                        </Button>
                    </Stack>
                );

            case "rejected":
                return (
                    <Stack direction="row" spacing={2} sx={{ mt: 3 }}>
                        <Button
                            variant="contained"
                            color="success"
                            disabled={isDisabled}
                            onClick={() => onApprove(currentRow)}
                            sx={{ minWidth: 120 }}
                        >
                            Approve
                        </Button>
                    </Stack>
                );

            default:
                return null;
        }
    };

    return (
        <Modal open={open} onClose={onClose}>
            <Box className="Modal" sx={{ width: "35%", p: 3 }}>
                <Box
                    sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        mb: 3,
                    }}
                >
                    <Typography variant="h5" component="h2">
                        Update Program Status
                    </Typography>
                    <Box className="CloseButton">
                        <IconButton onClick={onClose}>
                            <CloseIcon sx={{ color: "white" }} />
                        </IconButton>
                    </Box>
                </Box>
                <Divider />

                <Box
                    sx={{
                        px: 2,
                        // backgroundColor: "grey.100",
                        borderRadius: 2,
                    }}
                >
                    {programInfo.map((info, index) => (
                        <Box
                            key={info.label + index}
                            sx={{
                                display: "flex",
                                gap: 1.5,
                                px: 1,
                                py: 1.5,
                                borderBottom: "1px solid #ddd",
                                alignItems: "flex-start",
                            }}
                        >
                            {info.icon}
                            <Box>
                                <Typography
                                    sx={{ mt: -0.5 }}
                                    variant="subtitle1"
                                    color="text.secondary"
                                >
                                    {info.label}
                                </Typography>
                                <Typography variant="caption">
                                    {info.value}
                                </Typography>
                            </Box>
                        </Box>
                    ))}
                </Box>

                <Box
                    sx={{ display: "flex", justifyContent: "flex-end", mt: 2 }}
                >
                    {renderActionButtons()}
                </Box>

                {isStartDatePassed &&
                    (currentRow?.status === "PENDING" ||
                        currentRow?.status === "NOT-APPROVED") && (
                        <Typography
                            color="error"
                            sx={{ mt: 2, textAlign: "center" }}
                        >
                            Cannot modify status: Program start date has passed
                        </Typography>
                    )}
            </Box>
        </Modal>
    );
}
