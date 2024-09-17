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
import Drawer from "@mui/material/Drawer";
import { GridActionsCellItem } from "@mui/x-data-grid";
import RemoveRedEyeIcon from "@mui/icons-material/RemoveRedEye";
import Divider from "@mui/material/Divider";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemText from "@mui/material/ListItemText";
import IconButton from "@mui/material/IconButton";
import CloseIcon from "@mui/icons-material/Close";
import ModalButton from "../../../components/ModalButton/ModalButton";
import { IoFilter } from "react-icons/io5";
import { CgPlayListSearch } from "react-icons/cg";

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

  const router = useRouter();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const [selectedRow, setSelectedRow] = useState();

  const handleDrawerClose = () => {
    setSelectedRow(null);
    setIsDrawerOpen(false);
  };

  const handleViewClick = (row) => {
    setSelectedRow(row);
    setIsDrawerOpen(true);
  };

  const logHeaders = [
    { field: "description", headerName: "Activity", width: 400 },
    {
      field: "actor",
      headerName: "Created By",
      width: 200,
      headerAlign: "center",
      align: "center",
    },
    {
      field: "type",
      headerName: "Log Type",
      width: 200,
      headerAlign: "center",
      align: "center",
    },
    {
      field: "createdAt",
      headerName: "Start Date",
      width: 200,
      headerAlign: "center",
      align: "center",
    },
    {
      field: "updatedAt",
      headerName: "End Date",
      width: 200,
      headerAlign: "center",
      align: "center",
    },
    {
      field: "actions",
      headerName: "Actions",
      type: "actions",
      width: 200,
      headerAlign: "center",
      align: "center",
      getActions: (params) => [
        <Button
          key={params.id}
          variant="text"
          color="inherit"
          startIcon={<RemoveRedEyeIcon size={22} />}
          onClick={() => handleViewClick(params.row)}
        >
          View
        </Button>,
      ],
    },
  ];
  useEffect(() => {
    const user = AuthenticationManager.getLoggedUser();
    if (!user || user.role !== "event_admin") {
      AuthenticationManager.deleteSavedUser();
      router.push("/");
    }
    handleSearch();

    return function cleanup() {
      setLoading(true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  const handleSearch = async (filters) => {
    setLoading(true);

    const requestData = {
      actor: selectedUsername,
      start_date: filters?.fromDate,
      end_date: filters?.toDate,
      limit: 20,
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

  useEffect(() => {
    handleSearch();
  }, []);

  return (
    <Layout
      user_role="event_admin"
      title={"Audit Logs"}
      appBarTitle="Audit Logs"
    >
      <Box
        component="section"
        display={"flex"}
        justifyContent={"flex-end"}
        mb={"1rem"}
      >
        <ModalButton
          text={"Search Logs"}
          startIcon={<CgPlayListSearch size={24} />}
        >
          <AuditLogModal
            filters={filters}
            setSelectedUsername={setSelectedUsername}
            selectedUsername={selectedUsername}
            setFilters={setFilters}
            onSearch={handleSearch}
          />
        </ModalButton>
      </Box>

      <Box component={"section"}>
        {isLoading && <LinearProgress sx={{ width: "145px", height: "5px" }} />}

        <Drawer
          open={isDrawerOpen}
          onClose={handleDrawerClose}
          anchor="right"
          variant="temporary"
        >
          {selectedRow && (
            <Box sx={{ p: 3, width: 400 }}>
              <Box display="flex" gap={4} alignItems="center">
                <IconButton onClick={handleDrawerClose}>
                  <CloseIcon />
                </IconButton>
                <Typography variant="h6">Activity Log Details</Typography>
              </Box>
              <Divider />
              <List>
                <ListItem>
                  <ListItemText
                    primary="Description"
                    secondary={selectedRow.description}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="Username"
                    secondary={selectedRow.actor}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="Log Type"
                    secondary={selectedRow.type}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="Start Date"
                    secondary={selectedRow.createdAt}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="End Date"
                    secondary={selectedRow.updatedAt}
                  />
                </ListItem>
              </List>
            </Box>
          )}
        </Drawer>

        {auditLogsData?.length < 1 || auditLogsData == null ? (
          <Box
            display="flex"
            alignItems="center"
            justifyContent="center"
            py={"10rem"}
          >
            <Typography variant="h5" color={"primary"}>
              Activity Logs not found
            </Typography>
          </Box>
        ) : (
          <DataTable
            title={"AuditLogs"}
            columns={logHeaders}
            rows={auditLogsData}
            pageSize={10}
          />
        )}
      </Box>
    </Layout>
  );
}

export default AuditLogPage;
