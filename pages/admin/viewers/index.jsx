import { Box, Modal, IconButton, Typography, Divider } from "@mui/material";
import AddViewerForm from "../../../components/ViewerForm/AddViewerForm";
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
import EditViewerForm from "../../../components/ViewerForm/EditViewerForm";
import NotificationManager from "../../../lib/NotificationManager";
import { IoMdAdd } from "react-icons/io";
import { TbReload } from "react-icons/tb";
import { BiReset } from "react-icons/bi";
import { CiEdit } from "react-icons/ci";

export default function Viewers() {
  const router = useRouter();
  const [viewerData, setViewerData] = useState([]);
  const { isLoading, setLoading } = useAppContext();
  const [viewer, setViewer] = useState({});
  const [openModal, setOpenModal] = useState(false);

  const handleModalClose = () => {
    setOpenModal(false);
  };

  const editViewer = useCallback(
    (row) => () => {
      setViewer(row);
      setOpenModal(true);
    },
    []
  );

  // const disableViewer = useCallback(
  // 	(row) => () => {
  // 		console.log(row)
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
  // 					NotificationManager.notify({ message: "Viewer has been disabled", type: "info" })
  // 				} else {
  // 					NotificationManager.notify({ message: "Failed to disable viewer", type: "warning" })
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

  const updateViewerStatus = useCallback(
    (id, status) => {
      setLoading(true);
      fetch(defaultConfig.mainApi + "/users/activate/" + id, {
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
            setViewerData((prevData) =>
              prevData.map((viewer) =>
                viewer._id === id ? { ...viewer, active: status } : viewer
              )
            );
            NotificationManager.notify({
              message: `Viewer has been ${status ? "enabled" : "disabled"}`,
              type: status ? "success" : "warning",
            });
          } else {
            NotificationManager.notify({
              message: `Failed to ${status ? "enable" : "disable"} viewer`,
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

  const disableViewer = useCallback(
    (id) => () => updateViewerStatus(id, false),
    [updateViewerStatus]
  );
  const enableViewer = useCallback(
    (id) => () => updateViewerStatus(id, true),
    [updateViewerStatus]
  );

  const headCells = [
    { field: "full_name", headerName: "Name", width: 300 },
    {
      field: "email",
      headerName: "Email",
      width: 300,
      headerAlign: "center",
      align: "center",
    },
    // { field: 'role', headerName: 'Role', width: 100 },
    // { field: "active", headerName: "Status", width: 100 },
    {
      field: "createdAt",
      headerName: "Date Created",
      width: 200,
      headerAlign: "center",
      align: "center",
    },
    // {
    //   headerName: "Status",
    //   field: "disable_actions",
    //   type: "actions",
    //   width: 120,
    //   headerAlign: "center",
    //   align: "center",
    //   getActions: (params) => [
    //     params.row.active ? (
    //       <Box
    //         sx={{ display: "flex", gap: 0.5, alignItems:'center', cursor: "pointer" }}
    //         onClick={disableViewer(params.id)}
    //         variant="text"
    //         color="inherit"
    //         key={params.id}
    //       >
    //         <BiReset size={16} color="#ef5350" />
    //         <Typography sx={{ fontSize: 14 }} color={"error"}>
    //           Disable
    //         </Typography>
    //       </Box>
    //     ) : (
    //       <Box
    //         sx={{ display: "flex", gap: 0.5,  alignItems:'center', cursor: "pointer" }}
    //         onClick={enableViewer(params.id)}
    //         variant="text"
    //         color="inherit"
    //         key={params.id}
    //       >
    //         <TbReload size={16} color="#4caf50" />
    //         <Typography sx={{ fontSize: 14 }} color={"primary"}>
    //           Enable
    //         </Typography>
    //       </Box>
    //     ),
    //   ],
    // },
    // {
    //   headerName: "",
    //   field: "edit_actions",
    //   type: "actions",
    //   width: 120,
    //   headerAlign: "center",
    //   align: "center",
    //   getActions: (params) => [
    //     <Box
    //       sx={{ display: "flex", gap: 1, alignItems:'center', cursor: "pointer" }}
    //       onClick={editViewer(params.row)}
    //       variant="text"
    //       color="inherit"
    //       key={params.id}
    //     >
    //       <CiEdit size={16} color="#009647" />
    //       <Typography sx={{ fontSize: 14 }} color={"primary"} variant="body1">
    //         Edit
    //       </Typography>
    //     </Box>,
    //   ],
    // },
    {
      field: "active",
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
      width: 100,
      headerAlign: "center",
      align: "center",
      getActions: (params) => [
        <GridActionsCellItem
          icon={<CiEdit />}
          label="Edit"
          onClick={editViewer(params.row)}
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
            onClick={disableViewer(params.id)}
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
            onClick={enableViewer(params.id)}
            key={params.id}
            showInMenu
          />
        ),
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
        const admins = res.data.filter((row) => row.role === "viewer");
        setViewerData(admins);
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
    <Layout user_role="admin" title={"Viewers"} appBarTitle="Viewers">
      <Box component="section" className={styles.TopSection}>
        <ModalButton text={"Add viewer"} startIcon={<IoMdAdd size={20} />}>
          <AddViewerForm title={"Viewers"} />
        </ModalButton>
      </Box>
      <Box component={"section"}>
        {/* <Typography variant="h4">Viewers</Typography> */}
        <Divider sx={{ mb: 1 }} />
        <DataTable
          title={"Viewers"}
          columns={headCells}
          rows={viewerData}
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
            <EditViewerForm user={viewer} />
          </Box>
        </Box>
      </Modal>
    </Layout>
  );
}
