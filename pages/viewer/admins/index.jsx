import { Box } from "@mui/material";
import { useRouter } from "next/router";
import { useEffect } from "react";
import { useSelector } from "react-redux";
import DataTable from "../../../components/DataTable/DataTable";
import Layout from "../../../components/Layout/Layout";
import { useAppContext } from "../../../context/AppContext";
import NotificationManager from "../../../lib/NotificationManager";

export default function Admins() {
    const router = useRouter();

    const role = useSelector(selectCurrentRole);
    const { setLoading } = useAppContext();

    const { isLoading: isUsersLoading, isError, error } = useGetUsersQuery();
    const adminUsersData = useSelector((state) =>
        selectUsersByRole(state, "admin")
    );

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
        if (role !== "viewer") {
            router.push("/");
            return;
        }

        if (adminUsersData) {
            setLoading(isUsersLoading);
        }

        if (isError || !adminUsersData) {
            NotificationManager.notify({
                message:
                    error?.data?.message || "Failed to fetch administrators!",
                type: "error",
            });
        }
    }, [
        role,
        router,
        adminUsersData,
        error,
        isError,
        setLoading,
        isUsersLoading,
    ]);

    // useEffect(() => {
    //   const user = AuthenticationManager.getLoggedUser();
    //   if (!user || user.role !== "viewer") {
    //     AuthenticationManager.deleteSavedUser();
    //     router.push("/");
    //   }

    //   setLoading(true);
    //   fetch(defaultConfig.mainApi + "/users", {
    //     cache: "no-cache",
    //     method: "GET",
    //     mode: process.NODE_ENV === "production" ? "no-cors" : "cors",
    //     headers: {
    //       "Content-Type": "application/json",
    //       Accept: "application/json",
    //       "auth-token": AuthenticationManager.getUserToken(),
    //     },
    //   })
    //     .then((res) => res.json())
    //     .then((res) => {
    //       const admins = res.data.filter((row) => row.role === "admin");
    //       setAdminData(admins);
    //       setLoading(false);
    //     })
    //     .catch((err) => {
    //       console.log(err);
    //       setLoading(false);
    //       NotificationManager.notify({
    //         message: "Failed to fetch programs from server",
    //       });
    //     });
    //   return function cleanup() {
    //     setLoading(true);
    //   };
    // }, [router]);

    return (
        <Layout user_role={role} title={"Admins"} appBarTitle="Admins">
            <Box component={"section"} sx={{ mb: 1 }}>
                <DataTable
                    title={"Admins"}
                    columns={headCells}
                    rows={adminUsersData}
                    pageSize={10}
                />
            </Box>
        </Layout>
    );
}
