import { Box, Modal, IconButton, Typography, Divider } from "@mui/material";
import AddEventAdminForm from "../../../components/EventAdminForm/AddEventAdminForm";
import EditEventAdminForm from "../../../components/EventAdminForm/EditEventAdminForm";
import Layout from "../../../components/Layout/Layout";
import ModalButton from "../../../components/ModalButton/ModalButton";
import styles from "./Index.module.scss";
import AuthenticationManager from "../../../lib/AuthenticationManager";
import { useRouter } from "next/router";
import { useEffect, useState, useCallback } from "react";
import DataTable from "../../../components/DataTable/DataTable";
import { defaultConfig } from "../../../config/default";
import CloseIcon from "@mui/icons-material/Close";
import { useAppContext } from "../../../context/AppContext";
import NotificationManager from "../../../lib/NotificationManager";
import { CiEdit } from "react-icons/ci";
import { TbReload } from "react-icons/tb";
import { BiReset } from "react-icons/bi";
import { IoMdAdd } from "react-icons/io";

export default function EventAdmins() {
  const router = useRouter();
  const [eventAdminData, setEventAdminData] = useState([]);
  const { isLoading, setLoading } = useAppContext();
  const [eventAdmin, setEventAdmin] = useState({});
  const [openModal, setOpenModal] = useState(false);

  const handleModalClose = () => {
    setOpenModal(false);
  };

  const editEventAdmin = useCallback(
    (row) => () => {
      setEventAdmin(row);
      setOpenModal(true);
    },
    []
  );

  const updateEventAdminStatus = useCallback(
    (id, status) => {
      setLoading(true);
      fetch(`${defaultConfig.mainApi}/users/activate/${id}`, {
        method: "PATCH",
        mode: "cors",
        cache: "no-cache",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          "auth-token": AuthenticationManager.getUserToken(),
        },
        body: JSON.stringify({ active: status }),
      })
        .then(async (res) => res.json())
        .then((res) => {
          if (res.success) {
            setEventAdminData((prevData) =>
              prevData.map((admin) =>
                admin._id === id ? { ...admin, active: status } : admin
              )
            );
            router.reload();
            NotificationManager.notify({
              message: `Event admin has been ${
                status ? "enabled" : "disabled"
              }`,
              type: status ? "warning" : "warning",
            });
          } else {
            NotificationManager.notify({
              message: `Failed to ${status ? "enable" : "disable"} event admin`,
              type: "error",
            });
          }
          setLoading(false);
        })
        .catch((err) => {
          console.log(err);
          setLoading(false);
          NotificationManager.notify({
            message: "Internal Server Error",
            type: "error",
          });
        });
    },
    [setLoading, router]
  );

  const disableEventAdmin = useCallback(
    (id) => () => updateEventAdminStatus(id, false),
    [updateEventAdminStatus]
  );
  const enableEventAdmin = useCallback(
    (id) => () => updateEventAdminStatus(id, true),
    [updateEventAdminStatus]
  );

  const headCells = [
    {
      field: "full_name",
      headerName: "Name",
      width: 250,
      headerAlign: "left",
      align: "left",
    },
    {
      field: "email",
      headerName: "Email",
      width: 300,
      headerAlign: "center",
      align: "center",
    },
    {
      field: "createdAt",
      headerName: "Date Created",
      width: 200,
      headerAlign: "center",
      align: "center",
    },
    {
      headerName: "Status",
      field: "disable_actions",
      type: "actions",
      width: 120,
      headerAlign: "center",
      align: "center",
      getActions: (params) => [
        params.row.active ? (
          <Box
            sx={{ display: "flex", gap: 1, cursor: "pointer" }}
            onClick={disableEventAdmin(params.id)}
            variant="text"
            color="inherit"
            key={params.id}
          >
            <BiReset size={20} color="#ef5350" />
            <Typography sx={{ fontSize: 14 }} color={"error"} variant="body2">
              Disable
            </Typography>
          </Box>
        ) : (
          <Box
            sx={{ display: "flex", gap: 1, cursor: "pointer" }}
            onClick={enableEventAdmin(params.id)}
            variant="text"
            color="inherit"
            key={params.id}
          >
            <TbReload size={20} color="#4caf50" />
            <Typography sx={{ fontSize: 14 }} color={"success"} variant="body2">
              Enable
            </Typography>
          </Box>
        ),
      ],
    },
    {
      headerName: "",
      field: "edit_actions",
      type: "actions",
      width: 120,
      headerAlign: "center",
      align: "center",
      getActions: (params) => [
        <Box
          sx={{ display: "flex", gap: 1, cursor: "pointer" }}
          onClick={editEventAdmin(params.row)}
          variant="text"
          color="inherit"
          key={params.id}
        >
          <CiEdit size={20} color="#009647" />
          <Typography sx={{ fontSize: 14 }} color={"primary"} variant="body2">
            Edit
          </Typography>
        </Box>,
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
      mode: process.NODE_ENV === "production" ? "no-cors" : "cors",
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "auth-token": AuthenticationManager.getUserToken(),
      },
    })
      .then((res) => res.json())
      .then((res) => {
        const eventAdmins = res.data.filter(
          (row) => row.role === "event_admin"
        );
        setEventAdminData(eventAdmins);
        setLoading(false);
      })
      .catch((err) => {
        console.log(err);
        setLoading(false);
        NotificationManager.notify({
          message: "Failed to fetch event admins from server",
        });
      });
    return function cleanup() {
      setLoading(true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  return (
    <Layout user_role="admin" title="Event Admins" appBarTitle="Event Admins">
      <Box component="section" className={styles.TopSection}>
        <ModalButton text={"Add Event Admin"} startIcon={<IoMdAdd size={20} />}>
          <AddEventAdminForm title={"Event Admin"} />
        </ModalButton>
      </Box>
      {/* <pre>{JSON.stringify(eventAdminData, null, 4)}</pre> */}
      <Box component={"section"}>
        <DataTable
          title={"Event Admin"}
          columns={headCells}
          rows={eventAdminData}
          pageSize={10}
          getRowClassName={(params) =>
            params.row.active ? "" : "disabled-row"
          }
          sx={{
            ".disabled-row": {
              backgroundColor: "rgba(0, 0, 0, 0.1)",
              color: "rgba(0, 0, 0, 0.05)",
            },
          }}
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
            <EditEventAdminForm user={eventAdmin} />
          </Box>
        </Box>
      </Modal>
    </Layout>
  );
}
