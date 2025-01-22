// import { Box, Divider, Typography, Modal, IconButton } from "@mui/material";
// import { GridActionsCellItem } from "@mui/x-data-grid";
// import {
//   DataGrid,
//   GridToolbarQuickFilter,
//   GridToolbarContainer,
//   GridToolbar,
// } from "@mui/x-data-grid";
// import AddEventForm from "../../../components/AddEventForm/AddEventForm";
// import Layout from "../../../components/Layout/Layout";
// import ModalButton from "../../../components/ModalButton/ModalButton";
// import styles from "./Event.module.scss";
// import AuthenticationManager from "../../../lib/AuthenticationManager";
// import { useEffect, useState, useCallback } from "react";
// import { useRouter } from "next/router";
// import { defaultConfig } from "../../../config/default";
// import NotificationManager from "../../../lib/NotificationManager";
// import DataTable from "../../../components/DataTable/DataTable";
// import SecurityIcon from "@mui/icons-material/Security";
// import EditIcon from "@mui/icons-material/Edit";
// import CloseIcon from "@mui/icons-material/Close";
// import { useAppContext } from "../../../context/AppContext";
// import EditEventForm from "../../../components/AddEventForm/EditEventForm";
// import { CiEdit } from "react-icons/ci";
// import { IoMdAdd } from "react-icons/io";
// import CreateProgram from "../../../components/Program/CreateProgram";

// export default function ProgramsPage() {
//   const router = useRouter();
//   const { isLoading, setLoading } = useAppContext();

//   const [programsData, setProgramsData] = useState([]);
//   const [currentRow, setCurrentRow] = useState({});
//   const [openModal, setOpenModal] = useState(false);

//   const handleModalClose = () => {
//     setOpenModal(false);
//   };

//   const administerEvent = useCallback(
//     (id) => {
//       router.push(`programs/${id}`);
//     },
//     [router]
//   );

//   const EditEvent = useCallback(
//     (row) => () => {
//       setCurrentRow(row);
//       setOpenModal(true);
//     },
//     []
//   );

//   const headCells = [
//     {
//       field: "name",
//       headerName: "Name",
//       // width: 350,
//       flex: 1,
//       headerAlign: "left",
//       align: "left",
//     },
//     // {
//     //   field: "attendees_number",
//     //   headerName: "Attendees",
//     //   width: 150,
//     //   headerAlign: "center",
//     //   align: "center",
//     // },
//     {
//       field: "createdAt",
//       headerName: "Date Created",
//       // width: 250,
//       flex: 1,
//       headerAlign: "left",
//       align: "left",
//     },
//     {
//       field: "startDate",
//       headerName: "Start Date",
//       // width: 200,
//       flex: 1,
//       headerAlign: "left",
//       align: "left",
//     },
//     {
//       field: "endDate",
//       headerName: "End Date",
//       // width: 200,
//       flex: 1,
//       headerAlign: "left",
//       align: "left",
//     },
   
//     {
//       headerName: "Actions",
//       field: "actions",
//       type: "actions",
//       headerAlign: "center",
//       align: "center",
//       // width: 100,
//       flex: 1,
//       getActions: (params) => [
//         <GridActionsCellItem
//           icon={<SecurityIcon />}
//           label="Administer"
//           onClick={() => administerEvent(params.id)}
//           key={params.id}
//           showInMenu
//         />,
//         <GridActionsCellItem
//           icon={<EditIcon />}
//           label="Edit"
//           onClick={EditEvent(params.row)}
//           key={params.id}
//           showInMenu
//         />,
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
//     fetch(defaultConfig.mainApi + "/programs", {
//       method: "GET",
//       mode: process.NODE_ENV === "production" ? "no-cors" : "cors",
//       headers: {
//         "Content-Type": "application/json",
//         Accept: "application/json",
//         "auth-token": AuthenticationManager.getUserToken(),
//       },
//     })
//       .then((res) => res.json())
//       .then((res) => {
//         let events = res.data.map((item) => ({
//           ...item,
//           id: item._id,
//           attendees: item.attendees_number,
//         }));

//         setProgramsData(events);
//         setLoading(false);
//       })
//       .catch((err) => {
//         console.log(err);
//         setLoading(false);
//         NotificationManager.notify({
//           message: "Failed to fetch programs from server",
//         });
//       });

//     return function cleanup() {
//       setLoading(true);
//     };
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [router]);

//   return (
//     <Layout user_role="admin" title="Programs" appBarTitle="Programs">
//       <Box component="section" className={styles.TopSection}>
//         <ModalButton text={"Add Program"} startIcon={<IoMdAdd size={20} />}>
//           {/* <AddEventForm title={"Programs"} /> */}
//           <CreateProgram title={"Programs"}  />
//         </ModalButton>
//       </Box>
//       <Box component={"section"}>
//         <DataTable
//           title={"Programs"}
//           columns={headCells}
//           rows={programsData}
//           checkboxSelection={true}
//           // handleRowClick={administerEvent}
//           pageSize={10}
//           disableColumnMenu={false}
//         />
//       </Box>
//       {/* <EventTest/> */}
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
//             <EditEventForm event={currentRow} />
//           </Box>
//         </Box>
//       </Modal>
//     </Layout>
//   );
// }




import { useEffect, useMemo, useState, useCallback } from "react";
import { useSelector } from 'react-redux';
import { useRouter } from "next/router";
import { Box, Modal, IconButton } from "@mui/material";
import { GridActionsCellItem } from "@mui/x-data-grid";
import AddEventForm from "../../../components/AddEventForm/AddEventForm";
import Layout from "../../../components/Layout/Layout";
import ModalButton from "../../../components/ModalButton/ModalButton";
import styles from "./Event.module.scss";
import NotificationManager from "../../../lib/NotificationManager";
import DataTable from "../../../components/DataTable/DataTable";
import SecurityIcon from "@mui/icons-material/Security";
import EditIcon from "@mui/icons-material/Edit";
import CloseIcon from "@mui/icons-material/Close";
import { useAppContext } from "../../../context/AppContext";
import EditEventForm from "../../../components/AddEventForm/EditEventForm";
import { IoMdAdd } from "react-icons/io";
import { useGetProgramsQuery, selectAllPrograms } from "../../../lib/features/program/programSlice";
import { selectCurrentRole } from "../../../lib/features/auth/authSlice";


export default function ProgramsPage() {
	const router = useRouter();
	const { setLoading } = useAppContext();
	const role = useSelector(selectCurrentRole);
	const [currentRow, setCurrentRow] = useState({});
	const [openModal, setOpenModal] = useState(false);

	const { data: programsData, isLoading: isProgramsLoading } = useGetProgramsQuery();
	const programs = useSelector(selectAllPrograms) || [];

	useEffect(() => {
		if (role !== "admin") {
			router.push("/");
			return;
		}

		if (programs) {
			setLoading(isProgramsLoading);
		}
		else {
			setLoading(false);

			if (!programs) {
				NotificationManager.notify({
					message: "Failed to fetch programs from server!",
				});
			}
		}
	}, [role, router, programs]);

	const handleModalClose = () => {
		setOpenModal(false);
	};

	const administerEvent = useCallback(
		(id) => {
			router.push(`programs/${id}`);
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
		{
			field: "createdAt",
			headerName: "Date Created",
			width: 250,
			headerAlign: "center",
			align: "center",
		},
		{
			field: "startDate",
			headerName: "Start Date",
			width: 200,
			headerAlign: "center",
			align: "center",
		},
		{
			field: "endDate",
			headerName: "End Date",
			width: 200,
			headerAlign: "center",
			align: "center",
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

	return (
		<Layout user_role={role} title="Programs" appBarTitle="Programs">
			<Box component="section" className={styles.TopSection}>
				<ModalButton text={"Add Program"} startIcon={<IoMdAdd size={20} />}>
					<AddEventForm title={"Programs"} />
				</ModalButton>
			</Box>

			<Box component={"section"}>
				<DataTable
					title={"Programs"}
					columns={headCells}
					rows={programs}
					checkboxSelection={true}
					handleRowClick={administerEvent}
					pageSize={10}
					disableColumnMenu={false}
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