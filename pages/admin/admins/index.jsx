import { EditOutlined } from "@mui/icons-material";
import CloseIcon from "@mui/icons-material/Close";
import { Box, IconButton, Modal, Typography } from "@mui/material";
import { GridActionsCellItem } from "@mui/x-data-grid";
import { useRouter } from "next/router";
import { useCallback, useEffect, useState } from "react";
import { IoMdAdd } from "react-icons/io";
import { useSelector } from "react-redux";
import DataTable from "../../../components/DataTable/DataTable";
import Layout from "../../../components/Layout/Layout";
import ModalButton from "../../../components/ModalButton/ModalButton";
import AddUserForm from "../../../components/UserForm/AddUserForm";
import EditUserForm from "../../../components/UserForm/EditUserForm";
import { useAppContext } from "../../../context/AppContext";
import { selectCurrentRole } from "../../../lib/features/auth/authSlice";
import {
    selectUsersByRole,
    useGetUsersQuery,
} from "../../../lib/features/user/userSlice";
import NotificationManager from "../../../lib/NotificationManager";
import styles from "./Admin.module.scss";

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
            align: "center",
            headerAlign: "center",
        },
        {
            field: "createdAt",
            headerName: "Date Created",
            // width: 300,
            flex: 1,
            align: "center",
            headerAlign: "center",
        },
        {
            field: "active",
            headerName: "Status",
            // width: 200,
            flex: 1,
            headerAlign: "center",
            align: "center",
            renderCell: (params) => (
                <Typography>
                    {params.row.active ? "Active" : "Inactive"}
                </Typography>
            ),
        },
        {
            headerName: "Actions",
            type: "actions",
            field: "actions",
            align: "center",
            headerAlign: "center",
            // width: 150,
            flex: 1,
            getActions: (params) => [
                <GridActionsCellItem
                    icon={<EditOutlined color="primary" fontSize="small" />}
                    label="Update Admin"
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
                    <AddUserForm
                        role={"admin"}
                        onClose={handleModalClose}
                        label={"Admin"}
                    />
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
                        <EditUserForm
                            onClose={handleModalClose}
                            user={admin}
                            label={"Admin"}
                        />
                    </Box>
                </Box>
            </Modal>
        </Layout>
    );
}
