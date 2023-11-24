import { Box, Modal, IconButton, Divider } from "@mui/material";
import AddParticipantForm from "../../../components/ParticipantForm/AddParticipantForm";
import Layout from "../../../components/Layout/Layout";
import ModalButton from "../../../components/ModalButton/ModalButton";
import styles from "./Index.module.scss";
import AuthenticationManager from "../../../lib/AuthenticationManager";
import { useRouter } from "next/router";
import { useEffect, useState, useCallback } from "react";
import DataTable from "../../../components/DataTable/DataTable";
import { defaultConfig } from "../../../config/default";
import { GridActionsCellItem } from "@mui/x-data-grid";
import EditIcon from "@mui/icons-material/Edit";
import BlockIcon from "@mui/icons-material/Block";
import CloseIcon from "@mui/icons-material/Close";
import { useAppContext } from "../../../context/AppContext";
import EditParticipantForm from "../../../components/ParticipantForm/EditParticipantForm";
import EditParticipantVIDForm from "../../../components/ParticipantForm/EditParticipantVIDForm";
import NotificationManager from "../../../lib/NotificationManager";

export default function Participants() {
  const router = useRouter();
  const [participantData, setParticipantData] = useState([]);
  const { isLoading, setLoading } = useAppContext();
  const [participant, setParticipant] = useState({});
  const [openModal, setOpenModal] = useState(false);
  const [openVIDModal, setOpenVIDModal] = useState(false);

  const handleModalClose = () => {
    setOpenModal(false);
  };

  const handleVIDModalClose = () => {
    setOpenVIDModal(false);
  };

  const editParticipant = useCallback(
    (row) => () => {
      setParticipant(row);
      setOpenModal(true);
    },
    []
  );

  const editVIDParticipant = useCallback(
    (row) => () => {
      setParticipant(row);
      setOpenVIDModal(true);
    },
    []
  );

  const disableParticipant = useCallback(
    (row) => () => {
      console.log(row);
      setLoading(true);

      fetch(defaultConfig.mainApi + "/links/" + row + "/activate", {
        method: "PATCH",
        mode: "cors",
        cache: "no-cache",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          "auth-token": AuthenticationManager.getUserToken(),
        },
        body: JSON.stringify({
          active: false,
        }),
      })
        .then(async (res) => res.json())
        .then((res) => {
          if (res.success) {
            NotificationManager.notify({
              message: "Participant has been disabled",
              type: "info",
            });
          } else {
            NotificationManager.notify({
              message: "Failed to disable participant",
              type: "warning",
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
    []
  );

  const headCells = [
    { field: "name", headerName: "Name", width: 300 },
    { field: "andrewID", headerName: "andrewID", width: 200 },
    { field: "VID_end", headerName: "VID", width: 100 },
    { field: "createdAt", headerName: "Created At", width: 200 },
    {
      headerName: "Actions",
      field: "actions",
      type: "actions",
      width: 80,
      getActions: (params) => [
        <GridActionsCellItem
          icon={<EditIcon />}
          label="edit user"
          onClick={editParticipant(params.row)}
          key={params.id}
          showInMenu
        />,
        <GridActionsCellItem
          icon={<EditIcon />}
          label="edit vid"
          onClick={editVIDParticipant(params.row)}
          key={params.id}
          showInMenu
        />,
        <GridActionsCellItem
          icon={<BlockIcon />}
          label="disable"
          onClick={disableParticipant(params.id)}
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
    fetch(defaultConfig.mainApi + "/links", {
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
        const participants = res.data;
        setParticipantData(participants);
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
  }, [router]);

  return (
    <Layout user_role="admin">
      <Box component="section" className={styles.TopSection}>
        <ModalButton text={"Add participant"}>
          <AddParticipantForm title={"participants"} />
        </ModalButton>
      </Box>
      <Box component={"section"}>
        <Divider sx={{ mb: 1 }} />
        <DataTable
          title={"Participants"}
          columns={headCells}
          rows={participantData}
          pageSize={10}
        />
      </Box>

      <Modal
        open={openModal}
        onClose={handleModalClose}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description">
        <Box className="Modal">
          <Box className="CloseButton">
            <IconButton onClick={handleModalClose}>
              <CloseIcon />
            </IconButton>
          </Box>
          <Box className="ContentWrapper">
            <EditParticipantForm participant={participant} />
          </Box>
        </Box>
      </Modal>

      <Modal
        open={openVIDModal}
        onClose={handleVIDModalClose}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description">
        <Box className="Modal">
          <Box className="CloseButton">
            <IconButton onClick={handleVIDModalClose}>
              <CloseIcon />
            </IconButton>
          </Box>
          <Box className="ContentWrapper">
            <EditParticipantVIDForm participant={participant} />
          </Box>
        </Box>
      </Modal>
    </Layout>
  );
}
