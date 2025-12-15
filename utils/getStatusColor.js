export const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
        case "approved":
            return {
                bg: "#E8F5E9",
                text: "#2E7D32",
                border: "#A5D6A7",
            };
        case "not-approved":
            return {
                bg: "#FFF3E0",
                text: "#E65100",
                border: "#FFB74D",
            };
        case "pending":
            return {
                bg: "#E3F2FD",
                text: "#1565C0",
                border: "#90CAF9",
            };
        case "rejected":
            return {
                bg: "#FFEBEE",
                text: "#C62828",
                border: "#EF9A9A",
            };
        case "active":
            return {
                bg: "#E8F5E9",
                text: "#2E7D32",
                border: "#A5D6A7",
            };
        case "inactive":
            return {
                bg: "#FFEBEE",
                text: "#C62828",
                border: "#EF9A9A",
            };
        default:
            return {
                bg: "#F5F5F5",
                text: "#616161",
                border: "#E0E0E0",
            };
    }
};
