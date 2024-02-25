import { useEffect } from "react";
import AuditLogModal from "../../components/AuditLogModal";
import Layout from "../../components/Layout/Layout";
import { Button } from "@mui/material";
import SimpleTable from "../../components/Table/SimpleTable";
import AuthenticationManager from "../../lib/AuthenticationManager";
import { defaultConfig } from "../../config/default";
import { useRouter } from "next/router";
import { useAppContext } from "../../context/AppContext";
import NotificationManager from "../../lib/NotificationManager";

function AuditLog() {
  const { isLoading, setLoading } = useAppContext();

  const router = useRouter();

  useEffect(() => {
    const user = AuthenticationManager.getLoggedUser();
    if (!user || user.role !== "admin") {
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
          message: "Failed to fetch event admins from server",
        });
      });
    return function cleanup() {
      setLoading(true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  return (
    <Layout user_role="admin">
      <Button>Filter</Button>
      <SimpleTable />
      <AuditLogModal />
    </Layout>
  );
}

export default AuditLog;
