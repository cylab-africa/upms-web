import { Close } from "@mui/icons-material";
import EditIcon from "@mui/icons-material/Edit";
import SecurityIcon from "@mui/icons-material/Security";
import { Box, IconButton, Modal, Typography } from "@mui/material";
import { GridActionsCellItem } from "@mui/x-data-grid";
import { useRouter } from "next/router";
import { useCallback, useEffect, useState } from "react";
import { IoMdAdd } from "react-icons/io";
import AddEventForm from "../../../components/AddEventForm/AddEventForm";
import UpdateProgramForm from "../../../components/AddEventForm/UpdateProgramForm";
import DataTable from "../../../components/DataTable/DataTable";
import Layout from "../../../components/Layout/Layout";
import ModalButton from "../../../components/ModalButton/ModalButton";
import { useAppContext } from "../../../context/AppContext";
import { selectCurrentRole } from "../../../lib/features/auth/authSlice";
import {
    selectAllPrograms,
    useGetProgramsQuery,
} from "../../../lib/features/program/programSlice";
import styles from "./Event.module.scss";
import { useSelector } from "react-redux";
import CreateProgram from "../../../components/Program/CreateProgram";

export default function Events() {
    const router = useRouter();
    const { setLoading } = useAppContext();
    const [currentRow, setCurrentRow] = useState({});
    const [openModal, setOpenModal] = useState(false);

    const role = useSelector(selectCurrentRole);

    const {
        error,
        isError,
        isLoading: isProgramsLoading,
    } = useGetProgramsQuery();

    const programs = useSelector(selectAllPrograms) || [];

    const handleModalClose = () => {
        setOpenModal(false);
    };

    const EditEvent = useCallback(
        (row) => () => {
            setCurrentRow(row);
            setOpenModal(true);
        },
        []
    );

    const administerEvent = useCallback(
        (id) => {
            router.push(`programs/${id}`);
        },
        [router]
    );

    useEffect(() => {
        if (role !== "coordinator") {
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
            // width: 250,
            flex: 1,
        },
        {
            field: "createdAt",
            headerName: "Date Created",
            // width: 250,
            flex: 1,
            headerAlign: "center",
            align: "center",
        },
        {
            field: "startDate",
            headerName: "Start Date",
            // width: 250,
            flex: 1,
            headerAlign: "center",
            align: "center",
        },
        {
            field: "endDate",
            headerName: "End Date",
            // width: 250,
            flex: 1,
            headerAlign: "center",
            align: "center",
        },

        {
            field: "status",
            headerName: "Status",
            headerAlign: "center",
            align: "center",
            // width: 200,
            flex: 1,
            renderCell: (params) => (
                <Box
                    sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        px: 1.5,
                        py: 0.2,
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
                        {params.row.status === "NOT-APPROVED"
                            ? "Elapsed"
                            : params.row.status.charAt(0) +
                              params.row.status.slice(1).toLowerCase()}
                    </Typography>
                </Box>
            ),
        },
        {
            field: "actions",
            headerAlign: "center",
            align: "center",
            headerName: "Actions",
            type: "actions",
            // width: 120,
            flex: 1,
            getActions: (params) => [
                <GridActionsCellItem
                    icon={<SecurityIcon />}
                    label="Administer"
                    onClick={() => administerEvent(params.id)}
                    key={params.id}
                    disabled={
                        params.row.status === "PENDING" ||
                        params.row.status === "REJECTED"
                    }
                    showInMenu
                />,
                <GridActionsCellItem
                    icon={<EditIcon />}
                    label="Edit"
                    onClick={EditEvent(params.row)}
                    key={params.id}
                    showInMenu
                />,
            ],
        },
    ];

    return (
        <Layout user_role={role} appBarTitle="Programs" title={"Programs"}>
            <Box component="section" className={styles.TopSection}>
                <ModalButton
                    text={"Add Program"}
                    width={"650px"}
                    startIcon={<IoMdAdd size={20} />}
                >
                    <CreateProgram
                        onClose={handleModalClose}
                        title={"Program"}
                    />
                </ModalButton>
            </Box>
            {/* <pre>{JSON.stringify(programs)}</pre> */}
            <Box component={"section"} sx={{ mb: 1 }}>
                <DataTable
                    title={"Events"}
                    columns={headCells}
                    rows={programs}
                    pageSize={10}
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
                            <Close sx={{ color: "white" }} />
                        </IconButton>
                    </Box>
                    <Box className="ContentWrapper">
                        <UpdateProgramForm
                            onClose={handleModalClose}
                            event={currentRow}
                        />
                    </Box>
                </Box>
            </Modal>
        </Layout>
    );
}
