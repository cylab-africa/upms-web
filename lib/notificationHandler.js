import NotificationManager from "./NotificationManager";

export const createNotificationHandler = (options={}) => {
    return async (arg, { queryFulfilled }) => {
        try {
            const { data } = await queryFulfilled;
            console.log("data", data);
            if (data.success) {
                NotificationManager.notify({
                    message: data.message,
                    type: "success",
                });
            } else {
                NotificationManager.notify({
                    message: data.message,
                    type: "error",
                });
            }
        } catch (err) {
            NotificationManager.notify({
                message: err.error?.data?.message || "Something went wrong",
                type: "error",
            });
        }
    };
};

