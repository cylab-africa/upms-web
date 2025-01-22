import { Box, Modal, Typography, IconButton, Divider } from "@mui/material";
import AddAdminForm from "../../../components/AdminForm/AddAdminForm";
import Layout from "../../../components/Layout/Layout";
import ModalButton from "../../../components/ModalButton/ModalButton";
import AuthenticationManager from "../../../lib/AuthenticationManager";
import { useRouter } from "next/router";
import { GridActionsCellItem } from "@mui/x-data-grid";
import { defaultConfig } from "../../../config/default";
import NotificationManager from "../../../lib/NotificationManager";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import CloseIcon from "@mui/icons-material/Close";
import { useEffect, useState, useCallback } from "react";
import DataTable from "../../../components/DataTable/DataTable";
import styles from "./Admin.module.scss";
import { useAppContext } from "../../../context/AppContext";
import EditAdminForm from "../../../components/AdminForm/EditAdminForm";
import { CiEdit } from "react-icons/ci";
import { IoMdAdd } from "react-icons/io";

export default function Admins() {
  const router = useRouter();
  const { isLoading, setLoading } = useAppContext();
  const [adminData, setAdminData] = useState([]);
  const [admin, setAdmin] = useState({});
  const [openModal, setOpenModal] = useState(false);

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

  const deleteAdmin = useCallback(
    (id) => () => {
      NotificationManager.notify({
        message: "feature unavailable",
        type: "info",
      });
    },
    []
  );

  const headCells = [
    { field: "full_name", headerName: "Name", 
      // width: 300 '
      flex:1,
    },
    {
      field: "email",
      headerName: "Email",
      // width: 300,'
      flex:1,
      align: "left",
      headerAlign: "left",
    },
    {
      field: "createdAt",
      headerName: "Date Created",
      // width: 300,'
      flex:1,
      align: "left",
      headerAlign: "left",
    },
    {
      headerName: "Actions",
      type: "actions",
      field: "actions",
      align: "left",
      headerAlign: "left",
      // width: 150,'
      flex:1,
      getActions: (params) => [
        <GridActionsCellItem
          icon={<EditIcon />}
          label="Edit user"
          onClick={editAdmin(params.row)}
          key={params.id}
          showInMenu
        />,
      ],
    },
  ];

  useEffect(() => {
    const user = AuthenticationManager.getLoggedUser();
    if (!user || user.role !== "admin") {
      AuthenticationManager.deleteSavedUser();
      router.push("/");
    }
    setLoading(true);
    fetch(defaultConfig.mainApi + "/users", {
      cache: "no-cache",
      method: "GET",
      mode: process.NODE_ENV === "production" ? "no-cors" : "cors",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "auth-token": AuthenticationManager.getUserToken(),
      },
    })
      .then((res) => res.json())
      .then((res) => {
        const admins = res.data.filter((row) => row.role === "admin");
        setAdminData(admins);
        setLoading(false);
      })
      .catch((err) => {
        console.log(err);
        setLoading(false);
        NotificationManager.notify({
          message: "Failed to fetch programs from server",
        });
      });
    return function cleanup() {
      setLoading(true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  return (
    <Layout user_role="admin" title="Admins" appBarTitle="Admins">
      <Box component="section" className={styles.TopSection}>
        <ModalButton text={"Add Admin"} startIcon={<IoMdAdd size={20} />}>
          <AddAdminForm title={"Admins"} />
        </ModalButton>
      </Box>
      <Box component={"section"}>
        <DataTable
          title={"Admins"}
          columns={headCells}
          rows={adminData}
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
              <CloseIcon />
            </IconButton>
          </Box>
          <Box className="ContentWrapper">
            <EditAdminForm user={admin} />
          </Box>
        </Box>
      </Modal>
    </Layout>
  );
}
