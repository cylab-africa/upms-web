import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/router";
import { useSelector } from "react-redux";
import { Box, Modal, IconButton, Typography, Divider, CircularProgress } from "@mui/material";
import Layout from "../../../components/Layout/Layout";
import ModalButton from "../../../components/ModalButton/ModalButton";
import styles from "./Index.module.scss";
import DataTable from "../../../components/DataTable/DataTable";
import { GridActionsCellItem } from "@mui/x-data-grid";
import CloseIcon from "@mui/icons-material/Close";
import { useAppContext } from "../../../context/AppContext";
import AddUserForm from "../../../components/UserForm/AddUserForm";
import EditUserForm from "../../../components/UserForm/EditUserForm";
import NotificationManager from "../../../lib/NotificationManager";
import { IoMdAdd } from "react-icons/io";
import { TbReload } from "react-icons/tb";
import { BiReset } from "react-icons/bi";
import { CiEdit } from "react-icons/ci";
import { selectUsersByRole, useGetUsersQuery, useUpdateUserStatusMutation } from "../../../lib/features/user/userSlice";
import { selectCurrentRole } from "../../../lib/features/auth/authSlice";
import { CachedOutlined, EditOutlined } from "@mui/icons-material";

export default function Viewers() {
    const router = useRouter();
    const role = useSelector(selectCurrentRole);
    const { setLoading } = useAppContext();

    const { isError, error, isLoading: isUsersLoading } = useGetUsersQuery();
    const viewerUsersData = useSelector((state) => selectUsersByRole(state, "viewer"));

    useEffect(() => {
        if (role !== "viewer") {
            router.push("/");
            return;
        }

        if (viewerUsersData) {
            setLoading(isUsersLoading);
        }

        if (!viewerUsersData || isError) {
            NotificationManager.notify({
                message: error?.data?.message || "Failed to fetch viewers!",
            });
        }
    }, [role, router, viewerUsersData, isError, error, setLoading, isUsersLoading]);

    const headCells = [
        {
            field: "full_name",
            headerName: "Name",
            // width: 250,
            flex: 1,
        },
        {
            field: "email",
            headerName: "Email",
            // width: 250,
            flex: 1,
            headerAlign: "center",
            align: "center",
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
            field: "active",
            headerName: "Status",
            // width: 150,
            flex: 1,
            headerAlign: "center",
            align: "center",
            renderCell: (params) => (
                <Box
                    sx={{
                        display: "inline-flex",
                        alignItems: "center",
                        px: 2,
                        py: 0.5,
                        borderRadius: 1,
                        backgroundColor: params.row.active ? "primary.light" : "error.light",
                        fontWeight: 500,
                        fontSize: "0.875rem",
                        minWidth: 80,
                        justifyContent: "center",
                        color: "primary.contrastText",
                    }}
                >
                    {params.row.active ? "Active" : "Inactive"}
                </Box>
            ),
        },
    ];

    return (
        <Layout user_role={role} title={"Viewers"} appBarTitle="Viewers">
            <Box component={"section"} mt={3}>
                <DataTable title={"Viewers"} columns={headCells} rows={viewerUsersData} pageSize={10} />
            </Box>
        </Layout>
    );
}
