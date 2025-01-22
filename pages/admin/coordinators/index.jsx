// import { Box, Modal, IconButton, Typography, Divider } from "@mui/material";
// import AddCoordinatorForm from "../../../components/CoordinatorForm/AddCoordinatorForm";
// import Layout from "../../../components/Layout/Layout";
// import ModalButton from "../../../components/ModalButton/ModalButton";
// import styles from "./Index.module.scss";
// import AuthenticationManager from "../../../lib/AuthenticationManager";
// import { useRouter } from "next/router";
// import { useEffect, useState, useCallback } from "react";
// import DataTable from "../../../components/DataTable/DataTable";
// import { defaultConfig } from "../../../config/default";
// import { GridActionsCellItem } from "@mui/x-data-grid";
// import CloseIcon from "@mui/icons-material/Close";
// import { useAppContext } from "../../../context/AppContext";
// import EditCoordinatorForm from "../../../components/CoordinatorForm/EditCoordinatorForm";
// import NotificationManager from "../../../lib/NotificationManager";
// import { BiReset } from "react-icons/bi";
// import { TbReload } from "react-icons/tb";
// import { CiEdit } from "react-icons/ci";
// import { IoMdAdd } from "react-icons/io";

// export default function Coordinators() {
//   const router = useRouter();
//   const [coordinatorData, setCoordinatorData] = useState([]);
//   const { isLoading, setLoading } = useAppContext();
//   const [coordinator, setCoordinator] = useState({});
//   const [openModal, setOpenModal] = useState(false);

//   const handleModalClose = () => {
//     setOpenModal(false);
//   };

//   const editCoordinator = useCallback(
//     (row) => () => {
//       setCoordinator(row);
//       setOpenModal(true);
//     },
//     []
//   );

//   const updateCoordinatorStatus = useCallback(
//     (id, status) => {
//       setLoading(true);
//       fetch(`${defaultConfig.mainApi}/users/activate/${id}`, {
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
//           if (res.success) {
//             setCoordinatorData((prevData) =>
//               prevData.map((coordinator) =>
//                 coordinator._id === id
//                   ? { ...coordinator, active: status }
//                   : coordinator
//               )
//             );
//             NotificationManager.notify({
//               message: `Coordinator has been ${
//                 status ? "enabled" : "disabled"
//               }`,
//               type: status ? "success" : "warning",
//             });
//           } else {
//             NotificationManager.notify({
//               message: `Failed to ${status ? "enable" : "disable"} coordinator`,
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

//   const disableCoordinator = useCallback(
//     (id) => () => updateCoordinatorStatus(id, false),
//     [updateCoordinatorStatus]
//   );
//   const enableCoordinator = useCallback(
//     (id) => () => updateCoordinatorStatus(id, true),
//     [updateCoordinatorStatus]
//   );

//   const headCells = [
//     { field: "full_name", headerName: "Name", width: 250 },
//     {
//       field: "email",
//       headerName: "Email",
//       width: 200,
//       headerAlign: "center",
//       align: "center",
//     },
//     {
//       field: "createdAt",
//       headerName: "Date Created",
//       width: 200,
//       headerAlign: "center",
//       align: "center",
//     },
//     {
//       field: "is_active",
//       headerName: "Status",
//       width: 200,
//       headerAlign: "center",
//       align: "center",
//       renderCell: (params) => (
//         <Typography>{params.row.active ? "Active" : "Inactive"}</Typography>
//       ),
//     },
//     {
//       headerName: "Actions",
//       field: "actions",
//       type: "actions",
//       width: 150,
//       headerAlign: "center",
//       align: "center",
//       getActions: (params) => [
//         <GridActionsCellItem
//           icon={<CiEdit />}
//           label="Edit"
//           onClick={editCoordinator(params.row)}
//           key={params.id}
//           showInMenu
//         />,
//         params.row.active ? (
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
//             onClick={disableCoordinator(params.id)}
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
//             onClick={enableCoordinator(params.id)}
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
//     fetch(defaultConfig.mainApi + "/users", {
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
//         const coordinators = res.data.filter(
//           (row) => row.role === "coordinator"
//         );
//         setCoordinatorData(coordinators);
//         setLoading(false);
//       })
//       .catch((err) => {
//         console.log(err);
//         setLoading(false);
//         NotificationManager.notify({
//           message: "Failed to fetch coordinators",
//         });
//       });
//     return function cleanup() {
//       setLoading(true);
//     };
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [router]);

//   return (
//     <Layout user_role="admin" title={"Coordinators"} appBarTitle="Coordinators">
//       <Box component="section" className={styles.TopSection}>
//         <ModalButton text={"Add Coordinator"} startIcon={<IoMdAdd size={20} />}>
//           <AddCoordinatorForm title={"Coordinators"} />
//         </ModalButton>
//       </Box>
//       <Box component={"section"}>
//         {/* <Divider sx={{ mb: 1 }} /> */}
//         <DataTable
//           title={"Coordinators"}
//           columns={headCells}
//           rows={coordinatorData}
//           pageSize={10}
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
//             <EditCoordinatorForm user={coordinator} />
//           </Box>
//         </Box>
//       </Modal>
//     </Layout>
//   );
// }



import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/router";
import { useSelector } from 'react-redux';
import { Box, Modal, IconButton, Typography } from "@mui/material";
import Layout from "../../../components/Layout/Layout";
import ModalButton from "../../../components/ModalButton/ModalButton";
import styles from "./Index.module.scss";
import DataTable from "../../../components/DataTable/DataTable";
import { GridActionsCellItem } from "@mui/x-data-grid";
import CloseIcon from "@mui/icons-material/Close";
import { useAppContext } from "../../../context/AppContext";
import AddUserForm from "../../../components/UserForm/AddUserForm";
import EditUserForm from "../../../components/UserForm/EditUserForm";
import NotificationManager from "../../../lib/NotificationManager";
import { BiReset } from "react-icons/bi";
import { TbReload } from "react-icons/tb";
import { CiEdit } from "react-icons/ci";
import { IoMdAdd } from "react-icons/io";
import { selectUsersByRole, useGetUsersQuery, useUpdateUserStatusMutation } from "../../../lib/features/user/userSlice";
import { selectCurrentRole } from "../../../lib/features/auth/authSlice";


export default function Coordinators() {
	const router = useRouter();
	const role = useSelector(selectCurrentRole);
	const { setLoading } = useAppContext();
	const [coordinator, setCoordinator] = useState({});
	const [openModal, setOpenModal] = useState(false);


	const { isLoading: isUsersLoading } = useGetUsersQuery()
	const coordinatorUsersData = useSelector(state => selectUsersByRole(state, 'coordinator'));
	const [updateUserStatus, { isLoading: isUserStatusUpdated }] = useUpdateUserStatusMutation();

	useEffect(() => {
		if (role !== "admin") {
			router.push("/");
			return;
		};

		if (coordinatorUsersData) {
			setLoading(isUsersLoading);
		};

		if (!coordinatorUsersData) {
			NotificationManager.notify({
				message: "Failed to fetch coordinators!",
			});
		}
	}, [role, router, coordinatorUsersData]);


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

	const enableCoordinator = useCallback(
        (id) => {
            updateUserStatus({ userId: id, status: true });
        },
        [updateUserStatus]
    );

	const disableCoordinator = useCallback(
        (id) => {
            updateUserStatus({ userId: id, status: false });
        },
        [updateUserStatus]
    );


	const headCells = [
		{ field: "full_name", headerName: "Name", width: 250 },
		{ field: "email", headerName: "Email", width: 200, headerAlign: "center", align: "center" },
		{ field: "createdAt", headerName: "Date Created", width: 200, headerAlign: "center", align: "center" },
		{ field: "is_active", headerName: "Status", width: 200, headerAlign: "center", align: "center",
			renderCell: (params) => (
				<Typography>{params.row.active ? "Active" : "Inactive"}</Typography>
			),
		},
		{ headerName: "Actions", field: "actions", type: "actions", width: 150, headerAlign: "center", align: "center",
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
						onClick={() => disableCoordinator(params.id)}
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
						onClick={() => enableCoordinator(params.id)}
						label="Enable"
						key={params.id}
						showInMenu
					/>
				),
			],
		},
	];

	
	return (
		<Layout user_role={role} title={"Coordinators"} appBarTitle="Coordinators">
			<Box component="section" className={styles.TopSection}>
				<ModalButton text={"Add Coordinator"} startIcon={<IoMdAdd size={20} />}>
					<AddUserForm role={"coordinator"} label={"Coordinator"} />
				</ModalButton>
			</Box>
			<Box component={"section"}>
				<DataTable
					title={"Coordinators"}
					columns={headCells}
					rows={coordinatorUsersData}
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
						<EditUserForm user={coordinator} label={"Coordinator"} />
					</Box>
				</Box>
			</Modal>
		</Layout>
	);
};