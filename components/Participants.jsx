import { Box, IconButton, Modal, Skeleton } from "@mui/material";
import AddParticipantForm from "./AddParticipantForm/AddParticipantForm";
import ModalButton from "./ModalButton/ModalButton";
import AuthenticationManager from "../lib/AuthenticationManager";
import { useRouter } from "next/router";
import { GridActionsCellItem } from "@mui/x-data-grid";
import { defaultConfig } from "../config/default";
import NotificationManager from "../lib/NotificationManager";
import EditIcon from "@mui/icons-material/Edit";
import { useEffect, useState, useCallback } from "react";
import DataTable from "./DataTable/DataTable";
import { Close } from "@mui/icons-material";
import EditParticipantForm from "./AddParticipantForm/EditParticipantForm";

const styles = {
  CardContainer: {
    display: "flex",
    flexFlow: "row wrap",
    justifyContent: "flex-start",
  },
  TableSection: {
    marginTop: "2em",
    marginBottom: "1em",
  },

  TopSection: {
    marginBottom: "1em",
    display: "flex",
    justifyContent: "flex-end",
  },
  Modal: {
    position: "absolute",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    minWidth: "400px",
    maxHeight: "90vh",
    backgroundColor: "#ffffff",
    border: "1px solid #009647",
    borderRadius: "0.5em",
    boxShadow: "10px 5px 10px #a7a5a5",
    padding: "1em 0em 0.2em 1em",
  },
  ContentWrapper: {
    maxHeight: "80vh",
    overflowY: "auto",
    padding: "0em 1em 1em 1em",
    marginRight: "1px",
  },
  CloseButton: {
    display: "flex",
    background: "#009647",
    position: "absolute",
    right: "0px",
    top: "0px",
    justifyContent: "flex-end",
  },
};

export default function Participants() {
  const router = useRouter();
  const [participantData, setParticipantData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentParticipant, setParticipantRow] = useState({});
  const [openModal, setOpenModal] = useState(false);

  const handleModalClose = () => {
    setOpenModal(false);
  };
  const editParticipant = useCallback(
    (row) => () => {
      setParticipantRow(row);
      setOpenModal(true);
    },
    []
  );

  const headCells = [
    { field: "name", headerName: "Name", width: 250 },
    { field: "andrewID", headerName: "AndrewID", width: 200 },
    { field: "VID_end", headerName: "VID", width: 200 },
    { field: "createdAt", headerName: "Created At", width: 200 },
    {
      headerName: "Actions",
      type: "actions",
      field: "actions",
      width: 80,
      getActions: (params) => [
        <GridActionsCellItem
          icon={<EditIcon />}
          label="edit"
          onClick={editParticipant(params.row)}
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
    fetch(defaultConfig.mainApi + "/citizens", {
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
        setLoading(false);
        if (res.success) {
          setParticipantData(res.data);
        } else {
          NotificationManager.notify({
            message: "Failed to fetch programs from server",
          });
        }
      })
      .catch((err) => {
        setLoading(false);
        console.log(err);
        NotificationManager.notify({
          message: "Failed to fetch programs from server",
        });
      });
  }, []);
  return (
    <>
      <Box
        component="section"
        className={styles.TopSection}
        sx={{ marginBottom: 1, display: "flex", justifyContent: "flex-end" }}
      >
        <ModalButton text={"Add Participant"}>
          <AddParticipantForm title={"Participants"} />
        </ModalButton>
      </Box>
      <Box component={"section"}>
        {loading ? (
          <Skeleton variant="rectangular" height={"60vh"} />
        ) : (
          <DataTable
            title={"Participants"}
            columns={headCells}
            rows={participantData}
            pageSize={10}
          />
        )}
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
            <EditParticipantForm participant={currentParticipant} />
          </Box>
        </Box>
      </Modal>
    </>
  );
}
