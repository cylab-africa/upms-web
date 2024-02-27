import { useEffect, useState } from "react";
import AuditLogModal from "../../components/AuditLog/AuditLogModal";
import Layout from "../../components/Layout/Layout";
import { Box, Button, Typography } from "@mui/material";
import SimpleTable from "../../components/Table/SimpleTable";
import AuthenticationManager from "../../lib/AuthenticationManager";
import { defaultConfig } from "../../config/default";
import { useRouter } from "next/router";
import { useAppContext } from "../../context/AppContext";
import NotificationManager from "../../lib/NotificationManager";
import DataTable from "../../components/DataTable/DataTable";

function AuditLogPage() {
  const { isLoading, setLoading } = useAppContext();
  const [auditLogsData, setauditLogsData] = useState([]);

  const [filters, setFilters] = useState({
    eventType: "",
    username: "",
    activity: "",
    fromDate: null,
    toDate: null,
  });
  const [results, setResults] = useState([]);
  const [open, setOpen] = useState(true);

  const handleOpen = () => setOpen(true);

  const router = useRouter();

  const logHeaders = [
		{ field: 'description', headerName: 'Description', width: 510 },
		{ field: 'idla', headerName: 'User', width: 310 },
		{ field: 'type', headerName: 'Event Type', width: 280 },
    { field: 'createdAt', headerName: 'Date Created', width: 280 },
	];
  useEffect(() => {
    const user = AuthenticationManager.getLoggedUser();
    if (!user || user.role !== "admin") {
      AuthenticationManager.deleteSavedUser();
      router.push("/");
    }

    setLoading(true);
    fetch(defaultConfig.mainApi + "/audit-logs", {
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
        const eventAdmins = res.data.filter(
          (row) => row.role === "event_admin"
        );
        setEventAdminData(eventAdmins);
        setLoading(false);
      })
      .catch((err) => {
        console.log(err);
        setLoading(false);
        NotificationManager.notify({
          message: "Failed to fetch Audit logs",
          type: "error",
        });
      });
    return function cleanup() {
      setLoading(true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  const handleSearch = async (filters) => {
    try {
      const res = await fetch(defaultConfig.mainApi + "/audit-logs", {
        params: filters,
      });
      let values = res.json();
      setResults(values);
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <Layout user_role="admin">
      <Button variant="contained" color="primary" onClick={handleOpen}>
        Search Audit Logs
      </Button>
      <DataTable title={"AuditLogs"} columns={logHeaders} rows={auditLogsData} pageSize={10} />

      <AuditLogModal
        filters={filters}
        setFilters={setFilters}
        onSearch={handleSearch}
        open={open}
        setOpen={setOpen}
      />

      {results.length > 0 ? (
        <SimpleTable data={results} />
      ) : (
        <Box
          display="flex"
          alignItems="center"
          justifyContent="center"
          py={"10rem"}
        >
          <Typography variant="h5" color={"primary"}>
            No results found
          </Typography>

          {NotificationManager.notify({
            message: "Try broadening your search parameters",
            type: "warning",
          })}
        </Box>
      )}
    </Layout>
  );
}

export default AuditLogPage;
