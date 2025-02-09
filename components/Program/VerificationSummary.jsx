import React from "react";
import { FingerprintOutlined } from "@mui/icons-material";
import { Box, Paper, Typography } from "@mui/material";
import { PieChart } from "@mui/x-charts/PieChart";

const VerificationSummary = ({ verifications }) => {
    const totalVerifications = verifications.numberOfAll || 0;
    const manualVerifications = verifications.numberOfManual || 0;
    const biometricVerifications = verifications.numberOfBiometric || 0;
    const unverified = verifications.numberOfUnverified || 0;
    const verified = verifications.numberOfVerified || 0;

    const data1 = [
        { label: "Verified", value: verified, color: "#4CAF50" },
        { value: unverified, color: "#FFC107" },
    ];

    const data2 = [
        {
            label: "Manual",
            value: manualVerifications,
            color: "#8884d8",
        },
        {
            label: "Biometric",
            value: biometricVerifications,
            color: "brown",
        },
        { label: "Unverified", value: unverified, color: "#FFC107" },
    ];

    return (
        <Paper elevation={1} sx={{ height: "100%" }}>
            <Box display={"flex"} justifyContent={"space-between"} p={3}>
                <Box display="flex" alignItems="center" gap={1} mb={3}>
                    <FingerprintOutlined color="primary" />
                    <Typography variant="h6">Citizen Verification</Typography>
                    <Typography
                        variant="caption"
                        sx={{
                            display: "inline-block",
                            padding: "2px 10px",
                            mt: 1,
                            backgroundColor: "grey.300",
                            color: "text.secondary",
                            borderRadius: "20px",
                        }}
                    >
                        Total: {totalVerifications}
                    </Typography>
                </Box>

                {/* <pre>{JSON.stringify(verifications,null,4)}</pre> */}
            </Box>
            {totalVerifications > 0 ? (
                <Box display="flex" justifyContent="center" alignItems="center">
                    <PieChart
                        series={[
                            {
                                startAngle: -90,
                                endAngle: 90,
                                innerRadius: 0,
                                outerRadius: 90,
                                data: data1,
                                cx: 100,
                                cy: 200,
                                label: ({ data }) =>
                                    `${data.label}: ${data.value}`,
                                //   highlightScope: { fade: 'global', highlight: 'item' },
                                //   faded: { innerRadius: 30, additionalRadius: -30, color: 'gray' },
                            },
                            {
                                startAngle: -90,
                                endAngle: 90,
                                innerRadius: 100,
                                outerRadius: 120,
                                data: data2,
                                cx: 100,
                                cy: 200,
                                //   highlightScope: { fade: 'global', highlight: 'item' },
                                //   faded: { innerRadius: 30, additionalRadius: -30, color: 'gray' },
                            },
                        ]}
                        tooltip={{ trigger: "item" }}
                        width={400}
                        height={300}
                        slotProps={{
                            legend: {
                                hidden: false,
                            },
                        }}
                    />
                </Box>
            ) : (
                <Typography align="left" px={3} color="text.secondary">
                    No verifications found
                </Typography>
            )}
        </Paper>
    );
};

export default VerificationSummary;
