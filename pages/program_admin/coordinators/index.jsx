import { Box, Modal, IconButton, Typography, Divider } from "@mui/material";
import AddCoordinatorForm from "../../../components/CoordinatorForm/AddCoordinatorForm";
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
import EditCoordinatorForm from "../../../components/CoordinatorForm/EditCoordinatorForm";
import NotificationManager from "../../../lib/NotificationManager";
import { IoMdAdd } from "react-icons/io";
import { BiReset } from "react-icons/bi";
import { TbReload } from "react-icons/tb";
import { CiEdit } from "react-icons/ci";

export default function Coordinators() {
  const router = useRouter();
  const [coordinatorData, setCoordinatorData] = useState([]);
  const { isLoading, setLoading } = useAppContext();
  const [coordinator, setCoordinator] = useState({});
  const [openModal, setOpenModal] = useState(false);

  const handleModalClose = () => {
    setOpenModal(false);
  };

  const editCoordinator = useCallback(
    (row) => () => {
      setCoordinator(row);
      setOpenModal(true);
    },
    []
  );

  // const disableCoordinator = useCallback(
  // 	(row) => () => {
  // 		setLoading(true);
  // 		fetch(defaultConfig.mainApi + "/users/activate/" + row, {
  // 			method: "PATCH",
  // 			mode: "cors",
  // 			cache: "no-cache",
  // 			headers: {
  // 				"Content-Type": "application/json",
  // 				"Accept": "application/json",
  // 				"auth-token": AuthenticationManager.getUserToken()
  // 			},
  // 			body: JSON.stringify({
  // 				active: false
  // 			})
  // 		})
  // 			.then(async res => res.json())
  // 			.then(res => {
  // 				if (res.success) {
  // 					NotificationManager.notify({ message: "Coordinator has been disabled", type: "info" })
  // 				} else {
  // 					NotificationManager.notify({ message: "Failed to disable coordinator", type: "warning" })
  // 				}
  // 				setLoading(false);
  // 			}).catch(err => {
  // 				console.log(err);
  // 				setLoading(false);
  // 				NotificationManager.notify({ message: "Internal Server Error", type: "error" })
  // 			})
  // 	},
  // 	[],
  // );

  const updateCoordinatorStatus = useCallback(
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
            setCoordinatorData((prevData) =>
              prevData.map((eventAdmin) =>
                eventAdmin._id === id
                  ? { ...eventAdmin, active: status }
                  : eventAdmin
              )
            );
            NotificationManager.notify({
              message: `Coordinator has been ${
                status ? "enabled" : "disabled"
              }`,
              type: status ? "success" : "warning",
            });
          } else {
            NotificationManager.notify({
              message: `Failed to ${status ? "enable" : "disable"} coordinator`,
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
    [setLoading]
  );

  const disableCoordinator = useCallback(
    (id) => () => updateCoordinatorStatus(id, false),
    [updateCoordinatorStatus]
  );
  const enableCoordinator = useCallback(
    (id) => () => updateCoordinatorStatus(id, true),
    [updateCoordinatorStatus]
  );
  // const headCells = [
  //   { field: "full_name", headerName: "Name", width: 300 },
  //   { field: "email", headerName: "Email", width: 300, headerAlign: "center", align: "center", },
  //   { field: "createdAt", headerName: "Date Created", width: 200, headerAlign: "center", align: "center"},
  //   {
  //     headerName: "Status",
  //     field: "disable_actions",
  //     type: "actions",
  //     width: 120,
  //     headerAlign: "center",
  //     align: "center",
  //     getActions: (params) => [
  //       params.row.active ? (
  //         <Box
  //           sx={{
  //             display: "flex",
  //             gap: 0.5,
  //             alignItems: "center",
  //             cursor: "pointer",
  //           }}
  //           onClick={disableCoordinator(params.id)}
  //           variant="text"
  //           color="inherit"
  //           key={params.id}
  //         >
  //           <BiReset size={20} color="#ef5350" />
  //           <Typography sx={{ fontSize: 14 }} color={"error"} variant="body1">
  //             Disable
  //           </Typography>
  //         </Box>
  //       ) : (
  //         <Box
  //           sx={{
  //             display: "flex",
  //             gap: 0.5,
  //             alignItems: "center",
  //             cursor: "pointer",
  //           }}
  //           onClick={enableCoordinator(params.id)}
  //           variant="text"
  //           color="inherit"
  //           key={params.id}
  //         >
  //           <TbReload size={20} color="#4caf50" />
  //           <Typography sx={{ fontSize: 14 }} color={"primary"} variant="body1">
  //             Enable
  //           </Typography>
  //         </Box>
  //       ),
  //     ],
  //   },
  //   {
  //     headerName: "",
  //     field: "edit_actions",
  //     type: "actions",
  //     width: 120,
  //     headerAlign: "center",
  //     align: "center",
  //     getActions: (params) => [
  //       <Box
  //         sx={{ display: "flex", gap: 1, cursor: "pointer" }}
  //         onClick={editCoordinator(params.row)}
  //         variant="text"
  //         color="inherit"
  //         key={params.id}
  //       >
  //         <CiEdit size={20} color="#009647" />
  //         <Typography sx={{ fontSize: 14 }} color={"primary"} variant="body1">
  //           Edit
  //         </Typography>
  //       </Box>,
  //     ],
  //   },
  // ];

  const headCells = [
    { field: "full_name", headerName: "Name", width: 250 },
    {
      field: "email",
      headerName: "Email",
      width: 200,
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
      field: "is_active",
      headerName: "Status",
      width: 200,
      headerAlign: "center",
      align: "center",
      renderCell: (params) => (
        <Typography>{params.row.active ? "Active" : "Inactive"}</Typography>
      ),
    },
    {
      headerName: "Actions",
      field: "actions",
      type: "actions",
      width: 150,
      headerAlign: "center",
      align: "center",
      getActions: (params) => [
        <GridActionsCellItem
          icon={<CiEdit />}
          label="Edit"
          onClick={editCoordinator(params.row)}
          key={params.id}
          showInMenu
        />,
        params.row.active ? (
          <GridActionsCellItem
            icon={
              <Box
                sx={{
                  display: "flex",
                  gap: 0.5,
                  alignItems: "center",
                  cursor: "pointer",
                }}
                variant="text"
                color="inherit"
                key={params.id}
              >
                <BiReset size={16} />
              </Box>
            }
            onClick={disableCoordinator(params.id)}
            label="Disable"
            key={params.id}
            showInMenu
          />
        ) : (
          <GridActionsCellItem
            icon={
              <Box
                sx={{
                  display: "flex",
                  gap: 0.5,
                  alignItems: "center",
                  cursor: "pointer",
                }}
                variant="text"
                color="inherit"
                key={params.id}
              >
                <TbReload size={16} />
              </Box>
            }
            label="Enable"
            onClick={enableCoordinator(params.id)}
            key={params.id}
            showInMenu
          />
        ),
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
        const coordinator = res.data.filter(
          (row) => row.role === "coordinator"
        );
        setCoordinatorData(coordinator);
        setLoading(false);
      })
      .catch((err) => {
        console.log(err);
        setLoading(false);
        NotificationManager.notify({ message: "Failed to fetch coordinators" });
      });
    return function cleanup() {
      setLoading(true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  return (
    <Layout
      user_role="event_admin"
      title={"Coordinators"}
      appBarTitle="Coordinators"
    >
      <Box component="section" className={styles.TopSection}>
        <ModalButton text={"Add Coordinator"} startIcon={<IoMdAdd size={20} />}>
          <AddCoordinatorForm title={"Coordinators"} />
        </ModalButton>
      </Box>
      <Box component={"section"}>
        {/* <Divider sx={{ mb: 1 }} /> */}
        <DataTable
          title={"Coordinators"}
          columns={headCells}
          rows={coordinatorData}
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
            <EditCoordinatorForm user={coordinator} />
          </Box>
        </Box>
      </Modal>
    </Layout>
  );
}
