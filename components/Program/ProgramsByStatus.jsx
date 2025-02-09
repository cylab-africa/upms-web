import { FeedOutlined } from "@mui/icons-material";
import { Box, Divider, Paper, Typography } from "@mui/material";
import Link from "next/link";

const ProgramsByStatus = ({ programs }) => {
    const today = new Date();

    const ongoingPrograms = programs
        .filter((program) => {
            if (program.status === "APPROVED") {
                const startDate = new Date(program.startDate);
                const endDate = new Date(program.endDate);

                // Ongoing if not closed and current date is within start and end dates
                return (
                    !program.isClosed && startDate <= today && endDate >= today
                );
            }
        })
        .sort((a, b) => new Date(a.startDate) - new Date(b.startDate));

    const closedPrograms = programs
        .filter((program) => {
            if (program.status === "APPROVED") {
                const endDate = new Date(program.endDate);

                // Closed if marked as closed or end date is before today
                return program.isClosed || endDate < today;
            }
        })
        .sort((a, b) => new Date(b.startDate) - new Date(a.startDate));

    // Combine and slice if you need only a few
    const combinedPrograms = [...ongoingPrograms, ...closedPrograms].slice(
        0,
        10
    );

    const formatTime = (dateStr) => {
        return new Date(dateStr).toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
        });
    };

    return (
        <Paper className="card" elevation={1} sx={{ p: 3, height: "100%" }}>
            <Box display="flex" alignItems="center" gap={1} mb={3}>
                <FeedOutlined color="primary" />
                <Typography variant="h6">Administered Programs</Typography>
            </Box>
            {/* <pre>{JSON.stringify(combinedPrograms,null,4)}</pre> */}

            <Box
                sx={{
                    height: "360px",
                    overflowY: "auto",
                    "&::-webkit-scrollbar": {
                        width: "6px",
                    },
                    "&::-webkit-scrollbar-track": {
                        background: "#f1f1f1",
                        borderRadius: "10px",
                    },
                    "&::-webkit-scrollbar-thumb": {
                        background: "#888",
                        borderRadius: "10px",
                    },
                    "&::-webkit-scrollbar-thumb:hover": {
                        background: "#555",
                    },
                }}
            >
                {/* <pre>{JSON.stringify(filteredPrograms, null, 4)}</pre> */}
                {combinedPrograms.length > 0 ? (
                    combinedPrograms.map((program, index) => {
                        const status = program.isClosed ? "Closed" : "Ongoing";

                        return (
                            <Box key={program._id} backgroundColor="k">
                                <Link
                                    href={`/admin/programs/${program._id}`}
                                    passHref
                                    style={{
                                        textDecoration: "none",
                                        color: "inherit",
                                    }}
                                >
                                    <Box
                                        sx={{
                                            cursor: "pointer",
                                            transition: "all 0.2s ease-in-out",
                                            "&:hover": {
                                                backgroundColor:
                                                    "rgba(0, 0, 0, 0.04)",
                                                borderRadius: 1,
                                            },
                                            pt: 2,
                                        }}
                                    >
                                        <Box
                                            display="flex"
                                            alignItems="center"
                                            gap={2}
                                        >
                                            <Box
                                                sx={{
                                                    minWidth: "70px",
                                                    textAlign: "center",
                                                    backgroundColor: "grey.300",
                                                    // backgroundColor:
                                                    //     status === "Closed" ? "grey.500" : "primary.light",
                                                    // color: "white",
                                                    color: "text.secondary",

                                                    borderRadius: 1,
                                                    p: 1,
                                                    display: {
                                                        xs: "none",
                                                        lg: "block",
                                                    },
                                                }}
                                            >
                                                <Typography variant="caption">
                                                    {formatTime(
                                                        program.startDate
                                                    )}
                                                </Typography>
                                            </Box>
                                            <Box flex={1}>
                                                <Typography
                                                    variant="body1"
                                                    fontWeight={500}
                                                    sx={{
                                                        color: "text.secondary",
                                                        transition:
                                                            "color 0.2s ease-in-out",
                                                        "&:hover": {
                                                            color: "primary.main",
                                                        },
                                                    }}
                                                >
                                                    {program.name}
                                                </Typography>
                                                <Box
                                                    display={"flex"}
                                                    alignItems={"center"}
                                                    gap={1}
                                                >
                                                    <Typography
                                                        variant="caption"
                                                        py={1}
                                                        color="text.secondary"
                                                    >
                                                        {new Date(
                                                            program.startDate
                                                        ).toLocaleDateString(
                                                            "en-US",
                                                            {
                                                                weekday:
                                                                    "short",
                                                                year: "numeric",
                                                                month: "long",
                                                                day: "numeric",
                                                            }
                                                        )}
                                                    </Typography>
                                                    <Typography
                                                        variant="caption"
                                                        sx={{
                                                            display:
                                                                "inline-block",
                                                            padding: "2px 10px",
                                                            backgroundColor:
                                                                status ===
                                                                "Closed"
                                                                    ? "grey.300"
                                                                    : "primary.light",
                                                            color:
                                                                status ===
                                                                "Closed"
                                                                    ? "text.secondary"
                                                                    : "white",
                                                            borderRadius:
                                                                "20px",
                                                        }}
                                                    >
                                                        {status}
                                                    </Typography>
                                                    {(program.startDate ===
                                                        today ||
                                                        program.endDate ===
                                                            today) && (
                                                        <Typography
                                                            variant="caption"
                                                            sx={{
                                                                display:
                                                                    "inline-block",
                                                                padding:
                                                                    "2px 10px",
                                                                backgroundColor:
                                                                    "yellow.300",
                                                                borderRadius:
                                                                    "20px",
                                                            }}
                                                        >
                                                            {program.startDate ===
                                                            today
                                                                ? "Starts today"
                                                                : "Ends today"}
                                                        </Typography>
                                                    )}
                                                </Box>
                                            </Box>
                                        </Box>
                                        <Divider sx={{ mt: 2 }} />
                                    </Box>
                                </Link>
                            </Box>
                        );
                    })
                ) : (
                    <Typography color="text.secondary">
                        No programs found with the selected criteria
                    </Typography>
                )}
            </Box>
        </Paper>
    );
};

export default ProgramsByStatus;
