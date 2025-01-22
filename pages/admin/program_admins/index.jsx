// import { Box, Modal, IconButton, Typography, Divider } from "@mui/material";
// import AddEventAdminForm from "../../../components/EventAdminForm/AddEventAdminForm";
// import EditEventAdminForm from "../../../components/EventAdminForm/EditEventAdminForm";
// import Layout from "../../../components/Layout/Layout";
// import ModalButton from "../../../components/ModalButton/ModalButton";
// import styles from "./Index.module.scss";
// import AuthenticationManager from "../../../lib/AuthenticationManager";
// import { useRouter } from "next/router";
// import { useEffect, useState, useCallback } from "react";
// import DataTable from "../../../components/DataTable/DataTable";
// import { defaultConfig } from "../../../config/default";
// import CloseIcon from "@mui/icons-material/Close";
// import { useAppContext } from "../../../context/AppContext";
// import NotificationManager from "../../../lib/NotificationManager";
// import { CiEdit } from "react-icons/ci";
// import { TbReload } from "react-icons/tb";
// import { BiReset } from "react-icons/bi";
// import { IoMdAdd } from "react-icons/io";
// import { GridActionsCellItem } from "@mui/x-data-grid";

// export default function EventAdmins() {
//   const router = useRouter();
//   const [eventAdminData, setEventAdminData] = useState([]);
//   const { isLoading, setLoading } = useAppContext();
//   const [eventAdmin, setEventAdmin] = useState({});
//   const [openModal, setOpenModal] = useState(false);

//   const handleModalClose = () => {
//     setOpenModal(false);
//   };

//   const editEventAdmin = useCallback(
//     (row) => () => {
//       setEventAdmin(row);
//       setOpenModal(true);
//     },
//     []
//   );

//   const updateEventAdminStatus = useCallback(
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
//             setEventAdminData((prevData) =>
//               prevData.map((admin) =>
//                 admin._id === id ? { ...admin, active: status } : admin
//               )
//             );
//             NotificationManager.notify({
//               message: `Event admin has been ${
//                 status ? "enabled" : "disabled"
//               }`,
//               type: status ? "success" : "warning",
//             });
//           } else {
//             NotificationManager.notify({
//               message: `Failed to ${status ? "enable" : "disable"} event admin`,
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

//   const disableEventAdmin = useCallback(
//     (id) => () => updateEventAdminStatus(id, false),
//     [updateEventAdminStatus]
//   );
//   const enableEventAdmin = useCallback(
//     (id) => () => updateEventAdminStatus(id, true),
//     [updateEventAdminStatus]
//   );

//   const headCells = [
//     {
//       field: "full_name",
//       headerName: "Name",
//       width: 250,
//       headerAlign: "left",
//       align: "left",
//     },
//     {
//       field: "email",
//       headerName: "Email",
//       width: 300,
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
//       field: "active",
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
//       width: 100,
//       headerAlign: "center",
//       align: "center",
//       getActions: (params) => [
//         <GridActionsCellItem
//           icon={<CiEdit />}
//           label="Edit"
//           onClick={editEventAdmin(params.row)}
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
//             onClick={disableEventAdmin(params.id)}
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
//             onClick={enableEventAdmin(params.id)}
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
//         const eventAdmins = res.data.filter(
//           (row) => row.role === "event_admin"
//         );
//         setEventAdminData(eventAdmins);
//         setLoading(false);
//       })
//       .catch((err) => {
//         console.log(err);
//         setLoading(false);
//         NotificationManager.notify({
//           message: "Failed to fetch program admins from server",
//         });
//       });
//     return function cleanup() {
//       setLoading(true);
//     };
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [router]);

//   return (
//     <Layout user_role="admin" title="Program Admins" appBarTitle="Program Admins">
//       <Box component="section" className={styles.TopSection}>
//         <ModalButton
//           text={"Add Program Admin"}
//           startIcon={<IoMdAdd size={20} />}
//         >
//           <AddEventAdminForm title={"Event Admin"} />
//         </ModalButton>
//       </Box>
//       {/* <pre>{JSON.stringify(eventAdminData, null, 4)}</pre> */}
//       <Box component={"section"}>
//         <DataTable
//           title={"Event Admin"}
//           columns={headCells}
//           rows={eventAdminData}
//           pageSize={10}
//           getRowClassName={(params) =>
//             params.row.active ? "" : "disabled-row"
//           }
//           sx={{
//             ".disabled-row": {
//               backgroundColor: "rgba(0, 0, 0, 0.1)",
//               color: "rgba(0, 0, 0, 0.05)",
//             },
//           }}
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
//             <EditEventAdminForm user={eventAdmin} />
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
import AddUserForm from "../../../components/UserForm/AddUserForm";
import EditUserForm from "../../../components/UserForm/EditUserForm";
import Layout from "../../../components/Layout/Layout";
import ModalButton from "../../../components/ModalButton/ModalButton";
import styles from "./Index.module.scss";
import DataTable from "../../../components/DataTable/DataTable";
import CloseIcon from "@mui/icons-material/Close";
import { useAppContext } from "../../../context/AppContext";
import NotificationManager from "../../../lib/NotificationManager";
import { CiEdit } from "react-icons/ci";
import { TbReload } from "react-icons/tb";
import { BiReset } from "react-icons/bi";
import { IoMdAdd } from "react-icons/io";
import { GridActionsCellItem } from "@mui/x-data-grid";
import { selectUsersByRole, useGetUsersQuery, useUpdateUserStatusMutation } from "../../../lib/features/user/userSlice";
import { selectCurrentRole } from "../../../lib/features/auth/authSlice";


export default function EventAdmins() {
	const router = useRouter();
	const role = useSelector(selectCurrentRole);
	const { setLoading } = useAppContext();
	const [openModal, setOpenModal] = useState(false);
	const [eventAdmin, setEventAdmin] = useState({});

	const { isLoading: isUsersLoading } = useGetUsersQuery()
	const programAdminUsersData = useSelector(state => selectUsersByRole(state, 'event_admin'));
	const [updateUserStatus, { isLoading: isUserStatusUpdated }] = useUpdateUserStatusMutation();

	useEffect(() => {
		if (role !== "admin") {
			router.push("/");
			return;
		};

		if (programAdminUsersData) {
			setLoading(isUsersLoading);
		};

		if (!programAdminUsersData) {
			NotificationManager.notify({
				message: "Failed to fetch program administrators!",
			});
		}
	}, [role, router, programAdminUsersData]);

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

	const enableEventAdmin = useCallback(
		(id) => {
			updateUserStatus({ userId: id, status: true });
		},
		[updateUserStatus]
	);

	const disableEventAdmin = useCallback(
		(id) => {
			updateUserStatus({ userId: id, status: false });
		},
		[updateUserStatus]
	);


	const headCells = [
		{ field: "full_name", headerName: "Name", width: 250, headerAlign: "left", align: "left" },
		{ field: "email", headerName: "Email", width: 300, headerAlign: "center", align: "center" },
		{ field: "createdAt", headerName: "Date Created", width: 200, headerAlign: "center", align: "center" },
		{
			field: "active", headerName: "Status", width: 200, headerAlign: "center", align: "center",
			renderCell: (params) => (
				<Typography>{params.row.active ? "Active" : "Inactive"}</Typography>
			)
		},
		{
			headerName: "Actions", field: "actions", type: "actions", width: 100, headerAlign: "center", align: "center",
			getActions: (params) => [
				<GridActionsCellItem
					icon={<CiEdit />}
					label="Edit"
					onClick={editEventAdmin(params.row)}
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
						onClick={() => disableEventAdmin(params.id)}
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
						onClick={() => enableEventAdmin(params.id)}
						key={params.id}
						showInMenu
					/>
				),
			],
		},
	];


	return (
		<Layout user_role={role} title="Program Admins" appBarTitle="Program Admins">
			<Box component="section" className={styles.TopSection}>
				<ModalButton
					text={"Add Program Admin"}
					startIcon={<IoMdAdd size={20} />}
				>
					<AddUserForm role={"event_admin"} label={"Program Admin"} />
				</ModalButton>
			</Box>
			{/* <pre>{JSON.stringify(eventAdminData, null, 4)}</pre> */}
			<Box component={"section"}>
				<DataTable
					title={"Event Admin"}
					columns={headCells}
					rows={programAdminUsersData}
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
						<EditUserForm user={eventAdmin} label={"Program Admin"} />
					</Box>
				</Box>
			</Modal>
		</Layout>
	);
}
