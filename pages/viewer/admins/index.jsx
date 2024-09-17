import { Box, Modal, Typography, IconButton, Divider } from "@mui/material";
import Layout from "../../../components/Layout/Layout";
import AuthenticationManager from "../../../lib/AuthenticationManager";
import { useRouter } from "next/router";
import { defaultConfig } from "../../../config/default";
import NotificationManager from "../../../lib/NotificationManager";
import { useEffect, useState } from "react";
import DataTable from "../../../components/DataTable/DataTable";
import { useAppContext } from "../../../context/AppContext";

export default function Admins() {
  const router = useRouter();
  const { isLoading, setLoading } = useAppContext();
  const [adminData, setAdminData] = useState([]);

  const headCells = [
    { field: "full_name", headerName: "Name", width: 310 },
    {
      field: "email",
      headerName: "Email",
      width: 310,
      headerAlign: "center",
      align: "center",
    },
    {
      field: "createdAt",
      headerName: "Date Created",
      width: 280,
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
    fetch(defaultConfig.mainApi + "/users", {
      cache: "no-cache",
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
        const admins = res.data.filter((row) => row.role === "admin");
        setAdminData(admins);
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
    <Layout user_role="viewer" title={"Admins"} appBarTitle="Admins">
      <Box component={"section"} sx={{ mb: 1 }}>
        <DataTable
          title={"Admins"}
          columns={headCells}
          rows={adminData}
          pageSize={10}
        />
      </Box>
    </Layout>
  );
}
