// import {
//   Box,
//   Modal,
//   IconButton,
//   Divider,
//   Button,
//   LinearProgress,
//   Typography,
// } from "@mui/material";
// import AddParticipantForm from "../../../components/ParticipantForm/AddParticipantForm";
// import Layout from "../../../components/Layout/Layout";
// import ModalButton from "../../../components/ModalButton/ModalButton";
// import styles from "./Index.module.scss";
// import AuthenticationManager from "../../../lib/AuthenticationManager";
// import { useRouter } from "next/router";
// import { useEffect, useState, useCallback } from "react";
// import DataTable from "../../../components/DataTable/DataTable";
// import { defaultConfig } from "../../../config/default";
// import { GridActionsCellItem } from "@mui/x-data-grid";
// import EditIcon from "@mui/icons-material/Edit";
// import BlockIcon from "@mui/icons-material/Block";
// import CloseIcon from "@mui/icons-material/Close";
// import { useAppContext } from "../../../context/AppContext";
// import EditParticipantForm from "../../../components/ParticipantForm/EditParticipantForm";
// import EditParticipantVIDForm from "../../../components/ParticipantForm/EditParticipantVIDForm";
// import NotificationManager from "../../../lib/NotificationManager";
// import { MdOutlineFileUpload } from "react-icons/md";
// import { IoMdAdd } from "react-icons/io";
// import CSVUploadComponent from "../../../components/ParticipantForm/CSVUploadComponent";
// import { TbReload } from "react-icons/tb";
// import { BiReset } from "react-icons/bi";

// export default function Participants() {
//   const router = useRouter();
//   const [participantData, setParticipantData] = useState([]);
//   const { isLoading, setLoading } = useAppContext();
//   const [participant, setParticipant] = useState({});
//   const [openModal, setOpenModal] = useState(false);
//   const [openVIDModal, setOpenVIDModal] = useState(false);

//   const handleModalClose = () => {
//     setOpenModal(false);
//   };

//   const handleVIDModalClose = () => {
//     setOpenVIDModal(false);
//   };

//   const editParticipant = useCallback(
//     (row) => () => {
//       setParticipant(row);
//       setOpenModal(true);
//     },
//     []
//   );

//   const editVIDParticipant = useCallback(
//     (row) => () => {
//       setParticipant(row);
//       setOpenVIDModal(true);
//     },
//     []
//   );

//   const updateParticipantStatus = useCallback(
//     (id, status) => {
//       console.log(`participant with id: ${id} and  ${status}`);
//       setLoading(true);
//       fetch(defaultConfig.mainApi + "/links/" + id + "/activate", {
//         method: "PATCH",
//         mode: "cors",
//         cache: "no-cache",
//         headers: {
//           "Content-Type": "application/json",
//           Accept: "application/json",
//           "auth-token": AuthenticationManager.getUserToken(),
//         },
//         body: JSON.stringify({ active: status }),
//       })
//         .then(async (res) => res.json())
//         .then((res) => {
//           if (res.statusCode== 200) {
//             setParticipantData((prevData) =>
//               prevData.map((participant) =>
//                 participant._id === id
//                   ? { ...participant, is_active: status }
//                   : participant
//               )
//             );
//             NotificationManager.notify({
//               message: `Participant has been ${
//                 status ? "enabled" : "disabled"
//               }`,
//               type: status ? "success" : "warning",
//             });
//           } else {
//             NotificationManager.notify({
//               message: `Failed to ${status ? "enable" : "disable"} participant`,
//               type: "error",
//             });
//           }
//           setLoading(false);
//         })
//         .catch((err) => {
//           console.log(err);
//           setLoading(false);
//           NotificationManager.notify({
//             message: "Internal Server Error",
//             type: "error",
//           });
//         });
//     },
//     [setLoading]
//   );

//   const disableParticipant = useCallback(
//     (id) => () => updateParticipantStatus(id, false),
//     [updateParticipantStatus]
//   );
//   const enableParticipant = useCallback(
//     (id) => () => updateParticipantStatus(id, true),
//     [updateParticipantStatus]
//   );

//   const headCells = [
//     { field: "name", headerName: "Name", width: 200 },
//     {
//       field: "andrewID",
//       headerName: "andrewID",
//       // width: 200,
//       flex: 1,
//       headerAlign: "center",
//       align: "center",
//     },
//     {
//       field: "VID",
//       headerName: "VID",
//       headerAlign: "center",
//       align: "center",
//       // width: 200,
//       flex: 1,
//       renderCell: (params) => {
//         const vidEnd = params.row.VID_end; 
//         return `*******${vidEnd}`;
//       },
//     },
//     {
//       field: "createdAt",
//       headerName: "Date Created",
//       // width: 200,
//       flex: 1,
//       headerAlign: "center",
//       align: "center",
//     },
//     {
//       field: "is_active",
//       headerName: "Status",
//       // width: 200,
//       flex: 1,
//       headerAlign: "center",
//       align: "center",
//       renderCell: (params) => (
//         <Typography>{params.row.is_active ? "Active" : "Inactive"}</Typography>
//       ),
//     },
//     {
//       headerName: "Actions",
//       field: "actions",
//       type: "actions",
//       width: 80,
//       headerAlign: "center",
//       align: "center",
//       getActions: (params) => [
//         <GridActionsCellItem
//           icon={<EditIcon />}
//           label="Edit user"
//           onClick={editParticipant(params.row)}
//           key={params.id}
//           showInMenu
//         />,
//         <GridActionsCellItem
//           icon={<EditIcon />}
//           label="Edit VID"
//           onClick={editVIDParticipant(params.row)}
//           key={params.id}
//           showInMenu
//         />,
//         params.row.is_active ? (
//           <GridActionsCellItem
//             icon={
//               <Box
//                 sx={{
//                   display: "flex",
//                   gap: 0.5,
//                   alignItems: "center",
//                   cursor: "pointer",
//                 }}
//                 variant="text"
//                 color="inherit"
//                 key={params.id}
//               >
//                 <BiReset size={16} />
//               </Box>
//             }
//             onClick={disableParticipant(params.id)}
//             label="Disable"
//             key={params.id}
//             showInMenu
//           />
//         ) : (
//           <GridActionsCellItem
//             icon={
//               <Box
//                 sx={{
//                   display: "flex",
//                   gap: 0.5,
//                   alignItems: "center",
//                   cursor: "pointer",
//                 }}
//                 variant="text"
//                 color="inherit"
//                 key={params.id}
//               >
//                 <TbReload size={16} />
//               </Box>
//             }
//             label="Enable"
//             onClick={enableParticipant(params.id)}
//             key={params.id}
//             showInMenu
//           />
//         ),
//       ],
//     },
//   ];

//   useEffect(() => {
//     const user = AuthenticationManager.getLoggedUser();
//     if (!user || user.role !== "admin") {
//       AuthenticationManager.deleteSavedUser();
//       router.push("/");
//     }
//     setLoading(true);
//     fetch(defaultConfig.mainApi + "/links", {
//       cache: "no-cache",
//       mode: process.NODE_ENV === "production" ? "no-cors" : "cors",
//       method: "GET",
//       headers: {
//         "Content-Type": "application/json",
//         Accept: "application/json",
//         "auth-token": AuthenticationManager.getUserToken(),
//       },
//     })
//       .then((res) => res.json())
//       .then((res) => {
//         const participants = res.data;
//         setParticipantData(participants);
//         setLoading(false);
//       })
//       .catch((err) => {
//         console.log(err);
//         setLoading(false);
//         NotificationManager.notify({
//           message: "Failed to fetch participants",
//         });
//       });
//     return function cleanup() {
//       setLoading(true);
//     };
//   }, [router]);

//   return (
//     <Layout user_role="admin" title={"Participants"} appBarTitle="Participants">
//       <Box component="section" className={styles.TopSection} sx={{ gap: 2 }}>
//         {/* <ModalButton
//           text={"Upload Participants"}
//           variant="outlined"
//           startIcon={<MdOutlineFileUpload size={20}/>}
//         >
//           <CSVUploadComponent />
//         </ModalButton> */}
//         <ModalButton text={"Add participant"} startIcon={<IoMdAdd size={20} />}>
//           <AddParticipantForm title={"participants"} />
//         </ModalButton>
//       </Box>
//       <Box component={"section"}>
//         <DataTable
//           title={"Participants"}
//           columns={headCells}
//           rows={participantData}
//           pageSize={10}
//           allowRowSelection
//         />
//       </Box>
//       <Modal
//         open={openModal}
//         onClose={handleModalClose}
//         aria-labelledby="modal-modal-title"
//         aria-describedby="modal-modal-description"
//       >
//         <Box className="Modal">
//           <Box className="CloseButton">
//             <IconButton onClick={handleModalClose}>
//               <CloseIcon />
//             </IconButton>
//           </Box>
//           <Box className="ContentWrapper">
//             <EditParticipantForm participant={participant} />
//           </Box>
//         </Box>
//       </Modal>

//       <Modal
//         open={openVIDModal}
//         onClose={handleVIDModalClose}
//         aria-labelledby="modal-modal-title"
//         aria-describedby="modal-modal-description"
//       >
//         <Box className="Modal">
//           <Box className="CloseButton">
//             <IconButton onClick={handleVIDModalClose}>
//               <CloseIcon />
//             </IconButton>
//           </Box>
//           <Box className="ContentWrapper">
//             <EditParticipantVIDForm participant={participant} />
//           </Box>
//         </Box>
//       </Modal>
//     </Layout>
//   );
// }



import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/router";
import { useSelector } from 'react-redux';
import { Box, Modal, IconButton, Divider, Button, LinearProgress, Typography } from "@mui/material";
import AddParticipantForm from "../../../components/ParticipantForm/AddParticipantForm";
import Layout from "../../../components/Layout/Layout";
import ModalButton from "../../../components/ModalButton/ModalButton";
import styles from "./Index.module.scss";
import AuthenticationManager from "../../../lib/AuthenticationManager";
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
import { MdOutlineFileUpload } from "react-icons/md";
import { IoMdAdd } from "react-icons/io";
import CSVUploadComponent from "../../../components/ParticipantForm/CSVUploadComponent";
import { TbReload } from "react-icons/tb";
import { BiReset } from "react-icons/bi";
import { 
	useGetParticipantsQuery, 
	selectAllParticipants, 
	useUpdateParticipantStatusMutation 
} from "../../../lib/features/participant/participantSlice";
import { selectCurrentRole } from "../../../lib/features/auth/authSlice";


export default function Participants() {
	const router = useRouter();
	const { setLoading } = useAppContext();
	const role = useSelector(selectCurrentRole);
	const [participant, setParticipant] = useState({});
	const [openModal, setOpenModal] = useState(false);
	const [openVIDModal, setOpenVIDModal] = useState(false);

	const { isLoading: isParticipantsLoading } = useGetParticipantsQuery();
	const participantsData = useSelector(selectAllParticipants) || [];
	const [updateParticipantStatus, { isLoading: isParticipantStatusUpdated }] = useUpdateParticipantStatusMutation();

	useEffect(() => {
		if (role !== "admin") {
			router.push("/");
			return;
		};

		if (participantsData) {
			setLoading(isParticipantsLoading);
		};

		if (!participantsData) {
			NotificationManager.notify({
				message: "Failed to fetch citizens!",
			});
		}
	}, [role, router, participantsData]);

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

	const enableParticipant = useCallback(
        (id) => {
            updateParticipantStatus({ participantId: id, status: true });
        },
        [updateParticipantStatus]
    );

	const disableParticipant = useCallback(
        (id) => {
            updateParticipantStatus({ participantId: id, status: false });
        },
        [updateParticipantStatus]
    );


	const headCells = [
		{ field: "name", headerName: "Name", width: 200 },
		{ field: "andrewID", headerName: "andrewID", width: 200, headerAlign: "center", align: "center" },
		{ field: "VID", headerName: "VID", headerAlign: "center", align: "center", width: 200,
			renderCell: (params) => {
				const vidEnd = params.row.VID_end;
				return `*******${vidEnd}`;
			}
		},
		{ field: "createdAt", headerName: "Date Created", width: 200, headerAlign: "center", align: "center" },
		{ field: "is_active", headerName: "Status", width: 200, headerAlign: "center", align: "center",
			renderCell: (params) => (
				<Typography>{params.row.is_active ? "Active" : "Inactive"}</Typography>
			)
		},
		{ headerName: "Actions", field: "actions", type: "actions", width: 80, headerAlign: "center", align: "center",
			getActions: (params) => [
				<GridActionsCellItem
					icon={<EditIcon />}
					label="Edit user"
					onClick={editParticipant(params.row)}
					key={params.id}
					showInMenu
				/>,
				<GridActionsCellItem
					icon={<EditIcon />}
					label="Edit VID"
					onClick={editVIDParticipant(params.row)}
					key={params.id}
					showInMenu
				/>,
				params.row.is_active ? (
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
						label="Disable"
						onClick={() => disableParticipant(params.id)}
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
						onClick={() => enableParticipant(params.id)}
						key={params.id}
						showInMenu
					/>
				),
			],
		},
	];


	return (
		<Layout user_role={role} title={"Participants"} appBarTitle="Participants">
			<Box component="section" className={styles.TopSection} sx={{ gap: 2 }}>
				{/* <ModalButton
          text={"Upload Participants"}
          variant="outlined"
          startIcon={<MdOutlineFileUpload size={20}/>}
        >
          <CSVUploadComponent />
        </ModalButton> */}
				<ModalButton text={"Add participant"} startIcon={<IoMdAdd size={20} />}>
					<AddParticipantForm title={"participants"} />
				</ModalButton>
			</Box>
			<Box component={"section"}>
				<DataTable
					title={"Participants"}
					columns={headCells}
					rows={participantsData}
					pageSize={10}
					allowRowSelection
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
						<EditParticipantForm participant={participant} />
					</Box>
				</Box>
			</Modal>

			<Modal
				open={openVIDModal}
				onClose={handleVIDModalClose}
				aria-labelledby="modal-modal-title"
				aria-describedby="modal-modal-description"
			>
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