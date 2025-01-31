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

    const headCells = [
        { field: "name", headerName: "Name", width: 250 },
        // { field: 'attendees_number', headerName: 'Max Attendees', width: 150 },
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
            width: 250,
            headerAlign: "center",
            align: "center",
        },
        {
            field: "endDate",
            headerName: "End Date",
            width: 250,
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
                <Typography>{params.value}</Typography>
                // <Chip
                // 	label={params.value}
                // 	color={params.value === 'PENDING' ? 'default' : params.value === 'APPROVED' ? 'success' : 'secondary'}
                // />
            ),
        },
        {
            field: "actions",
            headerAlign: "center",
            align: "center",
            headerName: "Actions",
            type: "actions",
            width: 120,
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
                    startIcon={<IoMdAdd size={20} />}
                >
                    <AddEventForm title={"Events"} />
                </ModalButton>
            </Box>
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
                            <Close />
                        </IconButton>
                    </Box>
                    <Box className="ContentWrapper">
                        <UpdateProgramForm event={currentRow} />
                    </Box>
                </Box>
            </Modal>
        </Layout>
    );
}
