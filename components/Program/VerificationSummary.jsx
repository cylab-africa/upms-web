import { FingerprintOutlined, PendingOutlined, PersonOutlined, VerifiedUserOutlined } from "@mui/icons-material";
import { Box, Chip, Grid, Paper, Stack, Typography } from "@mui/material";
import { styled } from "@mui/material/styles";

const MetricCard = styled(Box)(({ theme, bgcolor }) => ({
    background: bgcolor || theme.palette.background.paper,
    borderRadius: theme.spacing(1.5),
    padding: theme.spacing(2),
    textAlign: "center",
    border: `1px solid ${theme.palette.divider}`,
    transition: "all 0.3s ease-in-out",
    "&:hover": {
        transform: "translateY(-1px)",
        boxShadow: theme.shadows[3],
    },
}));

const StatsRow = styled(Box)(({ theme }) => ({
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: theme.spacing(1.5, 0),
    borderBottom: `1px solid ${theme.palette.divider}`,
    "&:last-child": {
        borderBottom: "none",
    },
}));

const VerificationSummary = ({ verifications }) => {
    const totalVerifications = verifications?.numberOfAll || 0;
    const verified = verifications?.numberOfVerified || 0;
    const unverified = verifications?.numberOfUnverified || 0;
    const biometric = verifications?.numberOfBiometric || 0;
    const manual = verifications?.numberOfManual || 0;

    // Calculate percentages
    const verifiedPercentage = totalVerifications > 0 ? (verified / totalVerifications) * 100 : 0;
    const unverifiedPercentage = totalVerifications > 0 ? (unverified / totalVerifications) * 100 : 0;
    const biometricPercentage = totalVerifications > 0 ? (biometric / totalVerifications) * 100 : 0;

    const metrics = [
        {
            icon: <VerifiedUserOutlined />,
            label: "Verified",
            value: verified,
            percentage: verifiedPercentage,
            color: "#2E7D32",
            bgcolor: "linear-gradient(135deg, #4CAF50 0%, #2E7D32 100%)",
        },
        {
            icon: <PendingOutlined />,
            label: "Pending",
            value: unverified,
            percentage: unverifiedPercentage,
            color: "#FF9800",
            bgcolor: "linear-gradient(135deg, #FFC107 0%, #FF9800 100%)",
        },
        {
            icon: <FingerprintOutlined />,
            label: "Biometric",
            value: biometric,
            percentage: biometricPercentage,
            color: "#1976D2",
            bgcolor: "linear-gradient(135deg, #2196F3 0%, #1976D2 100%)",
        },
        {
            icon: <PersonOutlined />,
            label: "Manual",
            value: manual,
            percentage: totalVerifications > 0 ? (manual / totalVerifications) * 100 : 0,
            color: "#5E35B1",
            bgcolor: "linear-gradient(135deg, #9C27B0 0%, #5E35B1 100%)",
        },
    ];

    return (
        <Paper elevation={1} sx={{ height: "100%" }}>
            {/* Header */}
            <Box display="flex" justifyContent="space-between" alignItems="center" p={3} pb={2}>
                <Box display="flex" alignItems="center" gap={1}>
                    <FingerprintOutlined color="primary" />
                    <Typography variant="h6" fontWeight={600}>
                        Verification Status
                    </Typography>
                </Box>
                <Chip
                    label={`Total: ${totalVerifications}`}
                    color="primary"
                    variant="filled"
                    sx={{ fontWeight: 600 }}
                />
            </Box>

            {totalVerifications === 0 ? (
                <Box
                    display="flex"
                    justifyContent="center"
                    alignItems="center"
                    minHeight={200}
                    flexDirection="column"
                    px={3}
                >
                    <FingerprintOutlined sx={{ fontSize: 48, color: "text.secondary", mb: 2 }} />
                    <Typography variant="h6" color="text.secondary" gutterBottom>
                        No Verifications Yet
                    </Typography>
                    <Typography variant="body2" color="text.secondary" textAlign="center">
                        Start verifying citizens to see analytics here
                    </Typography>
                </Box>
            ) : (
                <Box px={3} pb={3}>
                    <Grid container spacing={1.5} mb={2}>
                        {metrics.slice(0, 2).map((metric) => (
                            <Grid item xs={6} key={metric.label}>
                                <MetricCard bgcolor={metric.bgcolor}>
                                    <Stack alignItems="center" spacing={0.5}>
                                        {/* <Box sx={{ color: "white", fontSize: "1.2rem" }}>{metric.icon}</Box> */}
                                        <Typography variant="h5" fontWeight={700} color="white">
                                            {metric.value}
                                        </Typography>
                                        <Typography
                                            variant="body2"
                                            fontWeight={600}
                                            color="white"
                                            sx={{ opacity: 0.9 }}
                                        >
                                            {metric.label} ({metric.percentage.toFixed(1)}%)
                                        </Typography>
                                        {/* <Typography variant="caption" color="white" sx={{ opacity: 0.8 }}>
                                            {metric.percentage.toFixed(1)}%
                                        </Typography> */}
                                    </Stack>
                                </MetricCard>
                            </Grid>
                        ))}
                    </Grid>

                    {/* Detailed Breakdown */}
                    <Box>
                        <Typography variant="subtitle2" gutterBottom fontWeight={600}>
                            Method Breakdown
                        </Typography>
                        <Box sx={{ backgroundColor: "grey.50", mt:2, borderRadius: 1, px: 2 }}>
                            <StatsRow>
                                <Box display="flex" alignItems="center" gap={1}>
                                    <FingerprintOutlined sx={{ color: "#1976D2", fontSize: 20 }} />
                                    <Typography variant="body2">Biometric Verification</Typography>
                                </Box>
                                <Box textAlign="right">
                                    <Typography variant="body2" fontWeight={600}>
                                        {biometric}
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary">
                                        {biometricPercentage.toFixed(1)}%
                                    </Typography>
                                </Box>
                            </StatsRow>

                            <StatsRow>
                                <Box display="flex" alignItems="center" gap={1}>
                                    <PersonOutlined sx={{ color: "#5E35B1", fontSize: 20 }} />
                                    <Typography variant="body2">Manual Verification</Typography>
                                </Box>
                                <Box textAlign="right">
                                    <Typography variant="body2" fontWeight={600}>
                                        {manual}
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary">
                                        {totalVerifications > 0 ? ((manual / totalVerifications) * 100).toFixed(1) : 0}%
                                    </Typography>
                                </Box>
                            </StatsRow>

                            <StatsRow>
                                <Box display="flex" alignItems="center" gap={1}>
                                    <PendingOutlined sx={{ color: "#FF9800", fontSize: 20 }} />
                                    <Typography variant="body2">Pending Review</Typography>
                                </Box>
                                <Box textAlign="right">
                                    <Typography variant="body2" fontWeight={600}>
                                        {unverified}
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary">
                                        {unverifiedPercentage.toFixed(1)}%
                                    </Typography>
                                </Box>
                            </StatsRow>
                        </Box>
                    </Box>
                </Box>
            )}
        </Paper>
    );
};

export default VerificationSummary;
