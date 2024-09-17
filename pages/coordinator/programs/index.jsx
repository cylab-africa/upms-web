import { Box, IconButton, Modal, Typography, Divider } from "@mui/material";
import { GridActionsCellItem } from "@mui/x-data-grid";
import AddEventForm from "../../../components/AddEventForm/AddEventForm";
import Layout from "../../../components/Layout/Layout";
import ModalButton from "../../../components/ModalButton/ModalButton";
import styles from "./Event.module.scss";
import AuthenticationManager from "../../../lib/AuthenticationManager";
import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/router";
import { defaultConfig } from "../../../config/default";
import NotificationManager from "../../../lib/NotificationManager";
import DataTable from "../../../components/DataTable/DataTable";
import SecurityIcon from "@mui/icons-material/Security";
import EditIcon from "@mui/icons-material/Edit";
import { useAppContext } from "../../../context/AppContext";
import { Close } from "@mui/icons-material";
import EditEventForm from "../../../components/AddEventForm/EditEventForm";
import Chip from "@mui/material/Chip";
import { IoMdAdd } from "react-icons/io";

export default function Events() {
  const router = useRouter();
  const { isLoading, setLoading } = useAppContext();
  const [eventData, setEventData] = useState([]);
  const [currentRow, setCurrentRow] = useState({});
  const [openModal, setOpenModal] = useState(false);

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


  const headCells = [
    { field: "name", headerName: "Name", width: 250 },
    // { field: 'attendees_number', headerName: 'Max Attendees', width: 150 },
    {
      field: "set_date",
      headerName: "Start Date",
      width: 250,
      headerAlign: "center",
      align: "center",
    },
    {
      field: "expiry_date",
      headerName: "End Date",
      width: 250,
      headerAlign: "center",
      align: "center",
    },
    {
      field: "createdAt",
      headerName: "Date Created",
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
            params.row.status === "PENDING" || params.row.status === "REJECTED"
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

  useEffect(() => {
    const user = AuthenticationManager.getLoggedUser();
    if (!user || user.role !== "coordinator") {
      AuthenticationManager.deleteSavedUser();
      router.push("/");
    }
    setLoading(true);
    fetch(defaultConfig.mainApi + "/programs", {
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
        let events = res.data.map((item) => ({
          ...item,
          attendees: item.attendees_number,
        }));
        setEventData(events);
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
    <Layout user_role="coordinator" appBarTitle="Programs" title={"Programs"}>
      <Box component="section" className={styles.TopSection}>
        <ModalButton text={"Add Program"} startIcon={<IoMdAdd size={20} />}>
          <AddEventForm title={"Events"} />
        </ModalButton>
      </Box>
      <Box component={"section"} sx={{ mb: 1 }}>
        <DataTable
          title={"Events"}
          columns={headCells}
          rows={eventData}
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
            <EditEventForm event={currentRow} />
          </Box>
        </Box>
      </Modal>
    </Layout>
  );
}
