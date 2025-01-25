import CloseIcon from "@mui/icons-material/Close";
import EditIcon from "@mui/icons-material/Edit";
import SecurityIcon from "@mui/icons-material/Security";
import { Box, IconButton, Modal } from "@mui/material";
import { GridActionsCellItem } from "@mui/x-data-grid";
import { useRouter } from "next/router";
import { useCallback, useEffect, useState } from "react";
import { IoMdAdd } from "react-icons/io";
import { useSelector } from "react-redux";
import EditEventForm from "../../../components/AddEventForm/EditEventForm";
import DataTable from "../../../components/DataTable/DataTable";
import Layout from "../../../components/Layout/Layout";
import ModalButton from "../../../components/ModalButton/ModalButton";
import CreateProgram from "../../../components/Program/CreateProgram";
import { useAppContext } from "../../../context/AppContext";
import { selectCurrentRole } from "../../../lib/features/auth/authSlice";
import {
	selectAllPrograms,
	useGetProgramsQuery,
} from "../../../lib/features/program/programSlice";
import NotificationManager from "../../../lib/NotificationManager";
import styles from "./Event.module.scss";

export default function ProgramsPage() {
    const router = useRouter();
    const { setLoading } = useAppContext();
    const role = useSelector(selectCurrentRole);
    const [currentRow, setCurrentRow] = useState({});
    const [openModal, setOpenModal] = useState(false);

    const {
        error,
        isError,
        isLoading: isProgramsLoading,
    } = useGetProgramsQuery();

    const programs = useSelector(selectAllPrograms) || [];

    useEffect(() => {
        if (role !== "admin") {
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
                    label="Edit"
                    onClick={EditEvent(params.row)}
                    key={params.id}
                    showInMenu
                />,
            ],
        },
    ];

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
                            <CloseIcon />
                        </IconButton>
                    </Box>

                    <Box className="ContentWrapper">
                        <EditEventForm event={currentRow} />
                    </Box>
                </Box>
            </Modal>
        </Layout>
    );
}
