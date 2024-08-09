import { Box, Divider, Typography, Modal, IconButton } from "@mui/material";
import { GridActionsCellItem } from "@mui/x-data-grid";
import {
  DataGrid,
  GridToolbarQuickFilter,
  GridToolbarContainer,
  GridToolbar,
} from "@mui/x-data-grid";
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
import CloseIcon from "@mui/icons-material/Close";
import { useAppContext } from "../../../context/AppContext";
import EditEventForm from "../../../components/AddEventForm/EditEventForm";
import Button from "../../../components/Button/Button";
import { CiEdit } from "react-icons/ci";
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

  const administerEvent = useCallback(
    (id) => {
      router.push(`/admin/events/${id}`);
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
    // {
    //   field: "attendees_number",
    //   headerName: "Attendees",
    //   width: 150,
    //   headerAlign: "center",
    //   align: "center",
    // },
    {
      field: "createdAt",
      headerName: "Date Created",
      width: 250,
      headerAlign: "center",
      align: "center",
    },
    {
      field: "set_date",
      headerName: "Start Date",
      width: 200,
      headerAlign: "center",
      align: "center",
    },
    {
      field: "expiry_date",
      headerName: "End Date",
      width: 200,
      headerAlign: "center",
      align: "center",
    },
    {
      field: "actions",
      headerName: "Actions",
      type: "actions",
      width: 150,
      headerAlign: "center",
      align: "center",
      getActions: (params) => [
        <Box
          sx={{
            display: "flex",
            gap: 0.5,
            cursor: "pointer",
            justifyItems: "center",
          }}
          onClick={EditEvent(params.row)}
          variant="text"
          color="inherit"
          key={params.id}
        >
          <CiEdit size={16} color="#009647" />
          <Typography sx={{ fontSize: 14 }} color={"primary"} variant="body1">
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
    fetch(defaultConfig.mainApi + "/events", {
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
          id: item._id,
          attendees: item.attendees_number,
        }));

        setEventData(events);
        setLoading(false);
      })
      .catch((err) => {
        console.log(err);
        setLoading(false);
        NotificationManager.notify({
          message: "Failed to fetch events from server",
        });
      });

    return function cleanup() {
      setLoading(true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  return (
    <Layout user_role="admin" title="Events" appBarTitle="Events">
      <Box component="section" className={styles.TopSection}>
        <ModalButton text={"Add Event"} startIcon={<IoMdAdd size={20} />}>
          <AddEventForm title={"Events"} />
        </ModalButton>
      </Box>
      <Box component={"section"}>
        <DataTable
          title={"Events"}
          columns={headCells}
          rows={eventData}
          checkboxSelection={true}
          handleRowClick={administerEvent}
          pageSize={10}
          style={{
            ".MuiDataGrid-cell:focus": {
              outline: "none",
            },
            "& .MuiDataGrid-row:hover": {
              cursor: "pointer",
              color: "#009647",
            },
          }}
          disableColumnMenu={false}
          componentsProps={{
            row: {
              style: { cursor: "pointer" },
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
            <EditEventForm event={currentRow} />
          </Box>
        </Box>
      </Modal>
    </Layout>
  );
}
