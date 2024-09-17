import {
  Box,
  IconButton,
  Modal,
  Typography,
  Divider,
  Button,
  LinearProgress,
} from "@mui/material";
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
import Stack from "@mui/material/Stack";
import { Close as CloseIcon } from "@mui/icons-material";
import UpdateIcon from "@mui/icons-material/Update";
import PendingRoundedIcon from "@mui/icons-material/PendingRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import CancelRoundedIcon from "@mui/icons-material/CancelRounded";
import { IoMdAdd } from "react-icons/io";

export default function Events() {
  const router = useRouter();
  const { isLoading, setLoading } = useAppContext();
  const [eventData, setEventData] = useState([]);
  const [currentRow, setCurrentRow] = useState({});
  const [openModal, setOpenModal] = useState(false);
  const [openStatusModal, setOpenStatusModal] = useState(false);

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

  const handleStatusModalOpen = () => {
    setOpenStatusModal(true);
  };

  const handleStatusModalClose = () => {
    setOpenStatusModal(false);
  };

  const updateEventStatus = useCallback(
    (row) => () => {
      setCurrentRow(row);
      handleStatusModalOpen();
    },
    []
  );

  const fetchEvents = () => {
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
  };

  const handleApproveButtonClick = (row) => {
    fetch(defaultConfig.mainApi + "/programs/" + row.id + "/updates", {
      cache: "no-cache",
      mode: process.NODE_ENV === "production" ? "no-cors" : "cors",
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "auth-token": AuthenticationManager.getUserToken(),
      },
      body: JSON.stringify({
        status: "APPROVED",
      }),
    })
      .then((res) => res.json())
      .then((res) => {
        if (res.success === true) {
          setLoading(false);
          NotificationManager.notify({
            message: "Event status update successful",
          });
          handleStatusModalClose();
          fetchEvents();
        } else {
          NotificationManager.notify({
            message: "Event status update unsuccessful",
          });
        }
      })
      .catch((err) => {
        console.log(err);
        setLoading(false);
        NotificationManager.notify({
          message: "Failed to fetch event from server",
        });
        fetchEvents();
      });
  };

  const handleRejectButtonClick = (row) => {
    fetch(defaultConfig.mainApi + "/programs/" + row.id + "/updates", {
      cache: "no-cache",
      mode: process.NODE_ENV === "production" ? "no-cors" : "cors",
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "auth-token": AuthenticationManager.getUserToken(),
      },
      body: JSON.stringify({
        status: "REJECTED",
      }),
    })
      .then((res) => res.json())
      .then((res) => {
        if (res.success === true) {
          setLoading(false);
          NotificationManager.notify({
            message: "Event status update successful",
          });
          handleStatusModalClose();
          fetchEvents();
        } else {
          NotificationManager.notify({
            message: "Event status update unsuccessful",
          });
        }
      })
      .catch((err) => {
        console.log(err);
        setLoading(false);
        NotificationManager.notify({
          message: "Failed to fetch event from server",
        });
        fetchEvents();
      });
  };

  const headCells = [
    {
      field: "name",
      headerName: "Name",
      width: 230,
      align: "left",
      headerAlign: "left",
    },
    {
      field: "createdAt",
      headerName: "Date Created",
      width: 220,
      headerAlign: "center",
      align: "center",
    },
    {
      field: "set_date",
      headerName: "Start Date",
      width: 180,
      headerAlign: "center",
      align: "center",
    },
    {
      field: "expiry_date",
      headerName: "End Date",
      width: 180,
      headerAlign: "center",
      align: "center",
    },

    {
      field: "status",
      headerName: "Status",
      headerAlign: "center",
      align: "center",
      width: 150,
      // renderCell: (params) => {
      // 	let icon;
      // 	switch(params.value) {
      // 		case 'PENDING':
      // 			icon = <PendingRoundedIcon color="action" />;
      // 			// icon = <PendingRoundedIcon />;
      // 			break;
      // 		case 'APPROVED':
      // 			icon = <CheckCircleRoundedIcon color="success" />;
      // 			// icon = <CheckCircleRoundedIcon />;
      // 			break;
      // 		default:
      // 			icon = <CancelRoundedIcon sx={{ color: "red" }} />;
      // 			// icon = <CancelRoundedIcon />;
      // 			break;
      // 	}
      // 	return icon;
      // }
      renderCell: (params) => <Typography>{params.value}</Typography>,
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
        <GridActionsCellItem
          icon={<UpdateIcon />}
          label="Update Status"
          onClick={updateEventStatus(params.row)}
          key={params.id}
          showInMenu
        />,
      ],
    },
  ];

  useEffect(() => {
    const user = AuthenticationManager.getLoggedUser();
    if (!user || user.role !== "event_admin") {
      AuthenticationManager.deleteSavedUser();
      router.push("/");
    }

    setLoading(true);
    fetchEvents();

    return function cleanup() {
      setLoading(true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  return (
    <Layout user_role="event_admin" title={"Programs"} appBarTitle="Programs">
      <Box component="section" className={styles.TopSection}>
        <ModalButton text={"Add Program"} startIcon={<IoMdAdd size={20} />}>
          <AddEventForm title={"Events"} />
        </ModalButton>
      </Box>

      <Box component={"section"}>
        <Divider sx={{ mb: 1 }} />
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

      <Modal
        open={openStatusModal}
        onClose={handleStatusModalClose}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box className={styles.Modal}>
          <Box className={styles.CloseButton}>
            <IconButton onClick={handleStatusModalClose}>
              <CloseIcon />
            </IconButton>
          </Box>

          <Box className={styles.ContentWrapper}>
            <Box component="form">
              <Typography variant="h5">Update Event Status</Typography>
              <Typography gutterBottom>
                <Divider style={{ margin: "16px 0" }} />
                <p>Event Name: {currentRow.name}</p>
                <p>Number of Attendees: {currentRow.attendees}</p>
                <p>Coordinator Name: {currentRow.creator_name}</p>
                <p>Date Created: {currentRow.created_date}</p>
                <p>Start Date: {currentRow.createdAt}</p>
                <p>End Date: {currentRow.expiry_date}</p>
                <p>Event Status: {currentRow.status}</p>
                <Divider style={{ margin: "16px 0" }} />
              </Typography>

              <Stack
                direction="row"
                spacing={2}
                sx={{ justifyContent: "center" }}
              >
                <Button
                  variant="contained"
                  color="success"
                  disabled={isLoading}
                  onClick={() => handleApproveButtonClick(currentRow)}
                >
                  Approve
                </Button>

                <Button
                  variant="contained"
                  color="error"
                  disabled={isLoading}
                  onClick={() => handleRejectButtonClick(currentRow)}
                >
                  Reject
                </Button>
              </Stack>
            </Box>
          </Box>
        </Box>
      </Modal>
    </Layout>
  );
}
