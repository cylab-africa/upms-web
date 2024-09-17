import { useEffect, useState, useCallback } from "react";
import { Box } from "@mui/material";
import { GridActionsCellItem } from "@mui/x-data-grid";
import Layout from "../../../components/Layout/Layout";
import AuthenticationManager from "../../../lib/AuthenticationManager";
import { useRouter } from "next/router";
import { defaultConfig } from "../../../config/default";
import NotificationManager from "../../../lib/NotificationManager";
import DataTable from "../../../components/DataTable/DataTable";
import SecurityIcon from "@mui/icons-material/Security";
import { useAppContext } from "../../../context/AppContext";

export default function Programs() {
  const router = useRouter();
  const { isLoading, setLoading } = useAppContext();
  const [eventData, setEventData] = useState([]);

  
  const administerEvent = useCallback(
    (id) => {
      router.push(`programs/${id}`);
    },
    [router]
  );


  const headCells = [
    { field: "name", headerName: "Name", width: 300 },
    {
      field: "createdAt",
      headerName: "Date Created",
      width: 200,
      headerAlign: "center",
      align: "center",
    },
    {
      field: "set_date",
      headerName: "Start Date",
      width: 200,
      headerAlign: "center",
      align: "center",
    },
    {
      field: "expiry_date",
      headerName: "End Date",
      width: 200,
      headerAlign: "center",
      align: "center",
    },
    // { field: 'attendees', headerName: 'Max Attendees', width: 200 },
    {
      field: "actions",
      headerAlign: "center",
      align: "center",
      headerName: "Actions",
      type: "actions",
      width: 120,
      getActions: (params) => [
        <GridActionsCellItem
          icon={<SecurityIcon />}
          label="Administer"
          onClick={() => administerEvent(params.id)}
          key={params.id}
          showInMenu
        />,
      ],
    },
  ];

  useEffect(() => {
    const user = AuthenticationManager.getLoggedUser();
    if (!user || user.role !== "viewer") {
      AuthenticationManager.deleteSavedUser();
      router.push("/");
    }
    setLoading(true);
    fetch(defaultConfig.mainApi + "/programs", {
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
        let events = res.data.map((item) => ({
          ...item,
          attendees: item.attendees_number,
        }));

        setEventData(events);
        setLoading(false);
      })
      .catch((err) => {
        console.log(err);
        setLoading(false);
        NotificationManager.notify({ message: "Failed to fetch Programs" });
      });

    return function cleanup() {
      setLoading(true);
    };
  }, [router]);

  return (
    <Layout user_role="viewer" title={"Programs"} appBarTitle="Programs">
      <Box component={"section"} sx={{ my: 1 }}>
        <DataTable
          title={"Programs"}
          columns={headCells}
          rows={eventData}
          pageSize={10}
        />
      </Box>
    </Layout>
  );
}
