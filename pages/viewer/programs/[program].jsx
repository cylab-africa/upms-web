// import {
//   Box,
//   Typography,
//   Grid,
//   Skeleton,
//   Modal,
//   IconButton,
//   Button,
// } from "@mui/material";
// import Layout from "../../../components/Layout/Layout";
// import AuthenticationManager from "../../../lib/AuthenticationManager";
// import { useEffect, useState } from "react";
// import { useRouter } from "next/router";
// import { defaultConfig } from "../../../config/default";
// import NotificationManager from "../../../lib/NotificationManager";
// import DataTable from "../../../components/DataTable/DataTable";
// import { useAppContext } from "../../../context/AppContext";

// export default function EventDetails() {
//   const router = useRouter();
//   const [event, setEvent] = useState([]);
//   const { isLoading, setLoading } = useAppContext();
//   const event_id = router.query.program;

//   const headCells = [
//     { field: "name", headerName: "Name", width: 320 },
//     { field: "andrewID", headerName: "AndrewID", width: 270 },
//     { field: "createdAt", headerName: "Created At", width: 270 },
//   ];

//   useEffect(() => {
//     const user = AuthenticationManager.getLoggedUser();
//     if (!user || user.role !== "viewer") {
//       AuthenticationManager.deleteSavedUser();
//       router.push("/");
//     }

//     if (event_id) setLoading(true);

//     fetch(defaultConfig.mainApi + "/programs/" + event_id + "/attends", {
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
//         setEvent(res.data);
//         setLoading(false);
//       })
//       .catch((err) => {
//         console.log(err);
//         setLoading(false);
//         NotificationManager.notify({
//           message: "Failed to fetch event from server",
//         });
//       });
//   }, [event_id, router]);

//   return (
//     <Layout user_role="viewer" appBarTitle={event.name} title={event?.name}>
//       <Grid container spacing={2}>
//         <Grid item xs={12} sm={6} lg={4} sx={{ display: "flex", gap: 0.6 }}>
//           <Typography variant="subtitle2">Description:</Typography>
//           <Typography variant="body1">
//             {event?.description && event?.description}
//           </Typography>
//         </Grid>
//         <Grid item xs={12} sm={6} lg={4} sx={{ display: "flex", gap: 0.6 }}>
//           <Typography variant="subtitle2">No. of Attendees:</Typography>
//           <Typography variant="body1">
//             {event?.attends && event?.attends?.length}
//           </Typography>
//         </Grid>
//         <Grid item xs={12} sm={6} lg={4} sx={{ display: "flex", gap: 0.6 }}>
//           <Typography variant="subtitle2">Allow Duplicates:</Typography>
//           <Typography variant="body1">
//             {event?.duplicate ? "Yes" : "No"}
//           </Typography>
//         </Grid>
//         <Grid item xs={12} sm={6} lg={4} sx={{ display: "flex", gap: 0.6 }}>
//           <Typography variant="subtitle2">Created Date:</Typography>
//           <Typography variant="body1">
//             {event?.createdAt && event?.createdAt}
//           </Typography>
//         </Grid>
//         <Grid item xs={12} sm={6} lg={4} sx={{ display: "flex", gap: 0.6 }}>
//           <Typography variant="subtitle2">Start Date:</Typography>
//           <Typography variant="body1">
//             {event?.set_date && event?.set_date}
//           </Typography>
//         </Grid>
//         <Grid item xs={12} sm={6} lg={4} sx={{ display: "flex", gap: 0.6 }}>
//           <Typography variant="subtitle2">End Date:</Typography>
//           <Typography variant="body1">
//             {event?.expiry_date && event?.expiry_date}
//           </Typography>
//         </Grid>
//       </Grid>

//       <Box>
//         {event.attends ? (
//           <DataTable
//             title={"Event Attendees"}
//             columns={headCells}
//             rows={event.attends}
//             pageSize={10}
//             height={"60vh"}
//           />
//         ) : (
//           <Skeleton
//             animation="wave"
//             variant="rectangular"
//             width={"100%"}
//             height={"40vh"}
//           />
//         )}
//       </Box>
//     </Layout>
//   );
// }

import {
    Close as CloseIcon,
    FileUpload,
    InfoOutlined,
} from "@mui/icons-material";
import {
    Box,
    Button,
    Divider,
    IconButton,
    LinearProgress,
    Modal,
    Skeleton,
    Tooltip,
    Typography,
} from "@mui/material";
import { GridActionsCellItem } from "@mui/x-data-grid";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { BsEye } from "react-icons/bs";
import { FaFingerprint } from "react-icons/fa";
import { IoMdAdd } from "react-icons/io";
import { SiAuthelia } from "react-icons/si";
import { useSelector } from "react-redux";
import AddAttendeeForm from "../../../components/AddAttendeeForm/AddAttendeeForm";
import DataTable from "../../../components/DataTable/DataTable";
import Layout from "../../../components/Layout/Layout";
import ModalButton from "../../../components/ModalButton/ModalButton";
import AttendeeDrawer from "../../../components/Program/AttendeeDrawer";
import ProgramDetailsModal from "../../../components/Program/ProgramDetailsModal";
import UploadMissingFilesModal from "../../../components/Program/UploadMissingFilesModal";
import { defaultConfig } from "../../../config/default";
import { useAppContext } from "../../../context/AppContext";
import { selectCurrentRole } from "../../../lib/features/auth/authSlice";
import {
    selectProgramById,
    useGetProgramAttendeesQuery,
    useGetProgramsQuery,
    useManuallyAuthenticateAttendeeMutation,
} from "../../../lib/features/program/programSlice";
import NotificationManager from "../../../lib/NotificationManager";
import styles from "./Event.module.scss";

export default function ProgramDetails() {
    const router = useRouter();
    const { isLoading, setLoading } = useAppContext();
    const role = useSelector(selectCurrentRole);

    const programId = router.query.program;
    const [mosip_secrets, setMosipSecrets] = useState([]);
    const [openModal, setOpenModal] = useState(false);
    const [openManualModal, setOpenManualModal] = useState(false);
    const [activeUser, setActiveUser] = useState({});

    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [selectedRow, setSelectedRow] = useState();

    const { isLoading: isProgramLoading } = useGetProgramsQuery();
    const program = useSelector((state) => selectProgramById(state, programId));

    const {
        data: programAttendeesData,
        isLoading: isProgramAttendeesDataLoading,
    } = useGetProgramAttendeesQuery({ id: programId });
    const programAttendees = programAttendeesData?.entities
        ? Object.values(programAttendeesData.entities)
        : [];

    useEffect(() => {
        if (!role) return;
        if (role !== "viewer") router.push("/");
    }, [role, router]);

    useEffect(() => {
        if (programId && !program?.length) setLoading(isProgramLoading);
    }, [programId, program, isProgramLoading, setLoading]);

    const handleDrawerClose = () => {
        setSelectedRow(null);
        setIsDrawerOpen(false);
    };

    const handleViewClick = (row) => {
        setSelectedRow(row);
        setIsDrawerOpen(true);
    };

    const headCells = [
        {
            field: "name",
            headerName: "Name",
            width: 250,
            headerAlign: "left",
            align: "left",
        },
        {
            field: "andrewID",
            headerName: "Andrew ID",
            width: 200,
            headerAlign: "center",
            align: "center",
        },
        {
            field: "VID_end",
            headerName: "VID",
            width: 250,
            align: "center",
            headerAlign: "center",
            valueGetter: (params) => "********" + params.row.VID_end,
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
                    icon={<BsEye />}
                    label="View More"
                    onClick={() => {
                        handleViewClick(params.row);
                    }}
                    key={params.id}
                    showInMenu
                />,
            ],
        },
    ];

    return (
        <Layout
            user_role={role}
            appBarTitle={
                (program?.name?.length > 40
                    ? `${program?.name.slice(0, 40) + "..."}`
                    : program?.name) || "Program Details"
            }
            title={program?.name}
        >
            <Box display={"flex"} mb={2} justifyContent={"flex-end"}>
                <ModalButton
                    variant={"outlined"}
                    text="View Details"
                    startIcon={<InfoOutlined size={20} />}
                >
                    <ProgramDetailsModal
                        eventDetails={program}
                        attendees={programAttendees}
                    />
                </ModalButton>
            </Box>

            {/* <pre>{JSON.stringify(activeUser, null, 4)}</pre> */}

            <Box>
                {programAttendees ? (
                    <DataTable
                        title={"Program Attendees"}
                        columns={headCells}
                        rows={programAttendees || []}
                        pageSize={10}
                        height={"70vh"}
                    />
                ) : (
                    <Skeleton
                        animation="pulse"
                        variant="rectangular"
                        width={"100%"}
                        height={"40vh"}
                    />
                )}
            </Box>

            <AttendeeDrawer
                isDrawerOpen={isDrawerOpen}
                handleDrawerClose={handleDrawerClose}
                selectedRow={selectedRow}
                program={program}
                // handleEditSubsidy={handleEditSubsidy}
                isLoading={isProgramAttendeesDataLoading}
            />
        </Layout>
    );
}
