import { Box, Typography, Divider } from "@mui/material";
import Layout from "../../../components/Layout/Layout";
import AuthenticationManager from "../../../lib/AuthenticationManager";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import DataTable from "../../../components/DataTable/DataTable";
import { defaultConfig } from "../../../config/default";
import { useAppContext } from "../../../context/AppContext";
import NotificationManager from "../../../lib/NotificationManager";

export default function Participants() {
  const router = useRouter();
  const [participantsData, setParticipantsData] = useState([]);
  const { isLoading, setLoading } = useAppContext();

  const headCells = [
    { field: "name", headerName: "Name", width: 300 },
    {
      field: "andrewID",
      headerName: "andrewID",
      width: 270,
      headerAlign: "center",
      align: "center",
    },
    {
      field: "VID",
      headerName: "VID",
      headerAlign: "center",
      align: "center",
      width: 200,
      renderCell: (params) => {
        const vidEnd = params.row.VID_end;
        return `*******${vidEnd}`;
      },
    },
    {
      field: "createdAt",
      headerName: "Date Created",
      width: 270,
      headerAlign: "center",
      align: "center",
    },
  ];

  useEffect(() => {
    const user = AuthenticationManager.getLoggedUser();
    if (!user || user.role !== "viewer") {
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
        setParticipantsData(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.log(err);
        setLoading(false);
        NotificationManager.notify({
          message: "Failed to fetch programs from server",
        });
      });
    return function cleanup() {
      setLoading(true);
    };
  }, [router]);

  return (
    <Layout
      user_role="viewer"
      sx={{ mb: 1 }}
      title={"Participants"}
      appBarTitle="Participants"
    >
      <Box component={"section"}>
        <DataTable
          title={"Participants"}
          columns={headCells}
          rows={participantsData}
          pageSize={10}
        />
      </Box>
    </Layout>
  );
}
