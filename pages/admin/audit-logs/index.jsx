import { Box, Button, LinearProgress, Typography } from "@mui/material";
import FilterAltIcon from "@mui/icons-material/FilterAlt";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import AuditLogModal from "../../../components/AuditLog/AuditLogModal";
import DataTable from "../../../components/DataTable/DataTable";
import Layout from "../../../components/Layout/Layout";
import { defaultConfig } from "../../../config/default";
import { useAppContext } from "../../../context/AppContext";
import AuthenticationManager from "../../../lib/AuthenticationManager";
import NotificationManager from "../../../lib/NotificationManager";

function AuditLogPage() {
  const { isLoading, setLoading } = useAppContext();
  const [auditLogsData, setAuditLogsData] = useState([]);
  const [selectedUsername, setSelectedUsername] = useState("");

  const [filters, setFilters] = useState({
    eventName: "",
    username: "",
    activity: "",
    fromDate: null,
    toDate: null,
  });
  const [open, setOpen] = useState(true);

  const handleOpen = () => setOpen(true);

  const router = useRouter();

  const logHeaders = [
    { field: "description", headerName: "Description", width: 510 },
    { field: "actor", headerName: "Username", width: 200 },
    { field: "object", headerName: "Event Name", width: 200 },
    { field: "type", headerName: "Log Type", width: 200 },
    { field: "createdAt", headerName: "Start Date", width: 200 },
    { field: "updatedAt", headerName: "End Date", width: 200 },
  ];
  useEffect(() => {
    const user = AuthenticationManager.getLoggedUser();
    if (!user || user.role !== "admin") {
      AuthenticationManager.deleteSavedUser();
      router.push("/");
    }
    return function cleanup() {
      setLoading(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  const handleSearch = async (filters) => {
    setLoading(true);
    const requestData = {
      actor: selectedUsername,
      // object: filters.eventName,
      // log_type: filters.activity,
      start_date: filters.fromDate,
      end_date: filters.toDate,
      description: "",
    };

    fetch(defaultConfig.mainApi + "/audit-logs/filter/", {
      cache: "no-cache",
      mode: process.NODE_ENV === "production" ? "no-cors" : "cors",
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "auth-token": AuthenticationManager.getUserToken(),
      },
      body: JSON.stringify(requestData),
    })
      .then((res) => {
        return res.json();
      })
      .then((res) => {
        const auditLogsData = res;
        setAuditLogsData(auditLogsData);
        // console.log("Response Data:", auditLogsData);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Fetch Error:", err);
        setLoading(false);
        NotificationManager.notify({
          message: "Failed to fetch Audit logs",
          type: "error",
        });
      });
  };

  return (
    <Layout user_role="admin">
      <Box display={"flex"} justifyContent={"end"} pb={4}>
        <Button
          variant="contained"
          startIcon={<FilterAltIcon />}
          onClick={handleOpen}
        >
          Search Audit Logs
        </Button>
      </Box>

      <AuditLogModal
        filters={filters}
        setSelectedUsername={setSelectedUsername}
        selectedUsername={selectedUsername}
        setFilters={setFilters}
        onSearch={handleSearch}
        open={open}
        setOpen={setOpen}
      />

      <Box component={"section"}>
        {isLoading && <LinearProgress sx={{ width: "145px", height: "5px" }} />}
        {auditLogsData?.length > 0 && !isLoading && (
          <DataTable
            title={"AuditLogs"}
            columns={logHeaders}
            rows={auditLogsData}
            pageSize={10}
          />
        )}
        {(auditLogsData?.length < 1 || auditLogsData == null) && (
          <Box
            display="flex"
            alignItems="center"
            justifyContent="center"
            py={"10rem"}
          >
            <Typography variant="h5" color={"primary"}>
              Data not found
            </Typography>
          </Box>
        )}
      </Box>
    </Layout>
  );
}

export default AuditLogPage;
