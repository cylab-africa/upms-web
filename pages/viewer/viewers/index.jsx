import { Box, Modal, IconButton, Typography, Divider } from "@mui/material";
import Layout from "../../../components/Layout/Layout";
import AuthenticationManager from "../../../lib/AuthenticationManager";
import { useRouter } from "next/router";
import { useEffect, useState, useCallback } from "react";
import DataTable from "../../../components/DataTable/DataTable";
import { defaultConfig } from "../../../config/default";
import { useAppContext } from "../../../context/AppContext";
import NotificationManager from "../../../lib/NotificationManager";

export default function Viewers() {
  const router = useRouter();
  const [viewerData, setViewerData] = useState([]);
  const { isLoading, setLoading } = useAppContext();

  const headCells = [
    { field: "full_name", headerName: "Name", width: 300 },
    {
      field: "email",
      headerName: "Email",
      width: 300,
      headerAlign: "center",
      align: "center",
    },
    {
      field: "createdAt",
      headerName: "Created At",
      width: 250,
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
  ];

  useEffect(() => {
    const user = AuthenticationManager.getLoggedUser();
    if (!user || user.role !== "viewer") {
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
        const viewers = res.data.filter((row) => row.role === "viewer");
        setViewerData(viewers);
        setLoading(false);
      })
      .catch((err) => {
        console.log(err);
        setLoading(false);
        NotificationManager.notify({
          message: "Failed to fetch Programs from server",
        });
      });
    return function cleanup() {
      setLoading(true);
    };
  }, [router]);

  return (
    <Layout user_role="viewer">
      <Box component={"section"}>
        <Divider sx={{ mb: 1 }} />
        <DataTable
          title={"Viewers"}
          columns={headCells}
          rows={viewerData}
          pageSize={10}
        />
      </Box>
    </Layout>
  );
}
