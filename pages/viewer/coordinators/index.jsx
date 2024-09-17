import { Box, Modal, IconButton, Typography, Divider } from "@mui/material";
import Layout from "../../../components/Layout/Layout";
import AuthenticationManager from "../../../lib/AuthenticationManager";
import { useRouter } from "next/router";
import { useEffect, useState, useCallback } from "react";
import DataTable from "../../../components/DataTable/DataTable";
import { defaultConfig } from "../../../config/default";
import { useAppContext } from "../../../context/AppContext";
import NotificationManager from "../../../lib/NotificationManager";

export default function Coordinators() {
  const router = useRouter();
  const [coordinatorData, setCoordinatorData] = useState([]);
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
      headerName: "Date Created",
      width: 300,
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
        const coordinators = res.data.filter(
          (row) => row.role === "coordinator"
        );
        setCoordinatorData(coordinators);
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
      title={"Coordinators"}
      appBarTitle="Coordinators"
    >
      <Box component={"section"} sx={{ mb: 1 }}>
        <DataTable
          title={"Coordinators"}
          columns={headCells}
          rows={coordinatorData}
          pageSize={10}
        />
      </Box>
    </Layout>
  );
}
