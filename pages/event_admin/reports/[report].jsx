import {
	Box,
	Typography,
	Grid,
	Skeleton,
	Modal,
	IconButton,
	Button,
	Divider,
	LinearProgress,
} from "@mui/material";
import { GridActionsCellItem } from "@mui/x-data-grid";
import Layout from "../../../components/Layout/Layout";
import styles from "./Report.module.scss";
import AuthenticationManager from "../../../lib/AuthenticationManager";
import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { defaultConfig } from "../../../config/default";
import NotificationManager from "../../../lib/NotificationManager";
import DataTable from "../../../components/DataTable/DataTable";
import { Security as SecurityIcon, Close as CloseIcon, ManageAccounts as ManageAccountsIcon,
} from "@mui/icons-material";
import { useAppContext } from "../../../context/AppContext";
import ModalButton from "../../../components/ModalButton/ModalButton";
import AddAttendeeForm from "../../../components/AddAttendeeForm/AddAttendeeForm";


export default function EventDetails() {
	// const router = useRouter();
	// const [event, setEvent] = useState([]);
	// const [mosip_secrets, setMosipSecrets] = useState([]);
	// const [MIDDLEWARE_ROUTE, setMIDDLEWARE_ROUTE] = useState("https://example.com/");
	// const [openModal, setOpenModal] = useState(false);
	// const [openManualModal, setOpenManualModal] = useState(false);
	// const [activeUser, setActiveUser] = useState({});
	// const { isLoading, setLoading } = useAppContext();
	// const event_id = router.query.event;
	// const callback = "https://example.com/events/mosip/callback";

	
	

	return (
		<Typography
				gutterBottom
				variant="h1"
				component="h1"
			>
				Weather
			</Typography>
	);
};