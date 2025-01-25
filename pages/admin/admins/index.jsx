import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/router";
import { useSelector } from "react-redux";
import { Box, Modal, IconButton } from "@mui/material";
import Layout from "../../../components/Layout/Layout";
import ModalButton from "../../../components/ModalButton/ModalButton";
import { GridActionsCellItem } from "@mui/x-data-grid";
import NotificationManager from "../../../lib/NotificationManager";
import { CiEdit } from "react-icons/ci";
import CloseIcon from "@mui/icons-material/Close";
import DataTable from "../../../components/DataTable/DataTable";
import styles from "./Admin.module.scss";
import { useAppContext } from "../../../context/AppContext";
import AddUserForm from "../../../components/UserForm/AddUserForm";
import EditUserForm from "../../../components/UserForm/EditUserForm";
import { IoMdAdd } from "react-icons/io";
import {
    selectUsersByRole,
    useGetUsersQuery,
} from "../../../lib/features/user/userSlice";
import { selectCurrentRole } from "../../../lib/features/auth/authSlice";

export default function Admins() {
    const router = useRouter();
    const role = useSelector(selectCurrentRole);
    const { setLoading } = useAppContext();
    const [admin, setAdmin] = useState({});
    const [openModal, setOpenModal] = useState(false);

    const { isLoading: isUsersLoading, isError, error } = useGetUsersQuery();
    const adminUsersData = useSelector((state) =>
        selectUsersByRole(state, "admin")
    );

    useEffect(() => {
        if (role !== "admin") {
            router.push("/");
            return;
        }

        if (adminUsersData) {
            setLoading(isUsersLoading);
        }

        if (isError || !adminUsersData) {
            NotificationManager.notify({
                message:
                    error?.data?.message || "Failed to fetch administrators!",
                type: "error",
            });
        }
    }, [
        role,
        router,
        adminUsersData,
        error,
        isError,
        setLoading,
        isUsersLoading,
    ]);

    const handleModalClose = () => {
        setOpenModal(false);
    };

    const editAdmin = useCallback(
        (params) => () => {
            setAdmin(params);
            setOpenModal(true);
        },
        []
    );

    const headCells = [
        {
            field: "full_name",
            headerName: "Name",
            // width: 300,
            flex: 1,
            align: "left",
            headerAlign: "left",
        },
        {
            field: "email",
            headerName: "Email",
            // width: 300,
            flex: 1,
            align: "left",
            headerAlign: "left",
        },
        {
            field: "createdAt",
            headerName: "Date Created",
            // width: 300,
            flex: 1,
            align: "left",
            headerAlign: "left",
        },
        {
            headerName: "Actions",
            type: "actions",
            field: "actions",
            align: "left",
            headerAlign: "left",
            // width: 150,
            flex: 1,
            getActions: (params) => [
                <GridActionsCellItem
                    icon={<CiEdit />}
                    label="Edit"
                    onClick={editAdmin(params.row)}
                    key={params.id}
                    showInMenu
                />,
            ],
        },
    ];

    return (
        <Layout user_role={role} title="Admins" appBarTitle="Admins">
            <Box component="section" className={styles.TopSection}>
                <ModalButton
                    text={"Add Admin"}
                    startIcon={<IoMdAdd size={20} />}
                >
                    <AddUserForm role={"admin"} label={"Admin"} />
                </ModalButton>
            </Box>
            <Box component={"section"}>
                <DataTable
                    title={"Admins"}
                    columns={headCells}
                    rows={adminUsersData}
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
                            <CloseIcon sx={{ color: "#fff" }} />
                        </IconButton>
                    </Box>
                    <Box className="ContentWrapper">
                        <EditUserForm user={admin} label={"Admin"} />
                    </Box>
                </Box>
            </Modal>
        </Layout>
    );
}
