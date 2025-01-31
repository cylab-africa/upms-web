import React from "react";
import {
    Drawer,
    Box,
    Typography,
    IconButton,
    Divider,
    Button,
    CircularProgress,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";

const DetailRow = ({ label, value }) => (
    <Box
        sx={{
            display: "flex",
            alignItems: "center",
            py: 1,
            gap: 2,
        }}
    >
        <Typography
            variant="body2"
            color="text.secondary"
            sx={{
                minWidth: "120px",
                flexShrink: 0,
            }}
        >
            {label}
        </Typography>
        <Typography variant="body2" sx={{ flex: 1 }}>
            {value}
        </Typography>
    </Box>
);

const SubsidyCard = ({ subsidy, handleEditSubsidy }) => (
    <Box
        sx={{
            backgroundColor: "grey.50",
            borderRadius: 1,
            p: 2,
            mb: 1.5,
        }}
    >
        <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 1.5 }}>
            <Typography variant="subtitle2" sx={{ flex: 1 }}>
                {subsidy.item.name}
            </Typography>
            <Typography variant="caption" color="text.secondary">
                Code: {subsidy.item.code}
            </Typography>
        </Box>

        <Box sx={{ display: "flex", gap: 2 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Typography variant="body2" color="text.secondary">
                    Percentage
                </Typography>
                <input
                    type="number"
                    defaultValue={subsidy.percentage}
                    onChange={(e) =>
                        handleEditSubsidy(
                            subsidy._id,
                            "percentage",
                            e.target.value
                        )
                    }
                    style={{
                        width: "60px",
                        padding: "4px 8px",
                        border: "1px solid #e0e0e0",
                        borderRadius: "4px",
                        fontSize: "14px",
                    }}
                />
                <Typography variant="body2" color="text.secondary">
                    %
                </Typography>
            </Box>

            <Box
                sx={{ display: "flex", alignItems: "center", gap: 1, flex: 1 }}
            >
                <Typography variant="body2" color="text.secondary">
                    Name
                </Typography>
                <input
                    type="text"
                    defaultValue={subsidy.item.name}
                    onChange={(e) =>
                        handleEditSubsidy(
                            subsidy._id,
                            "itemName",
                            e.target.value
                        )
                    }
                    style={{
                        flex: 1,
                        padding: "4px 8px",
                        border: "1px solid #e0e0e0",
                        borderRadius: "4px",
                        fontSize: "14px",
                    }}
                />
            </Box>
        </Box>
    </Box>
);

const AttendeeDrawer = ({
    isDrawerOpen,
    handleDrawerClose,
    selectedRow,
    program,
    handleEditSubsidy,
    isLoading,
}) => {
    return (
        <Drawer
            open={isDrawerOpen}
            onClose={handleDrawerClose}
            anchor="right"
            variant="temporary"
        >
            {selectedRow && (
                <Box sx={{ width: 400 }}>
                    {/* Header */}
                    <Box
                        sx={{
                            p: 2,
                            backgroundColor: "primary.main",
                            color: "primary.contrastText",
                            display: "flex",
                            alignItems: "center",
                            gap: 1,
                        }}
                    >
                        <IconButton
                            onClick={handleDrawerClose}
                            sx={{ color: "inherit" }}
                        >
                            <CloseIcon />
                        </IconButton>
                        <Typography variant="h6">Attendee Details</Typography>
                    </Box>

                    <Box
                        sx={{
                            p: 2.5,
                            height: "calc(100vh - 64px)",
                            overflowY: "auto",
                        }}
                    >
                        {/* User Information */}
                        <Typography variant="subtitle1" sx={{ mb: 1.5, fontWeight: 600 }}>
                            User Information
                        </Typography>
                        <DetailRow label="Full Name" value={selectedRow.name} />
                        <DetailRow label="Email" value={selectedRow?.email} />
                        <DetailRow label="VID" value={selectedRow.VID_end} />
                        
                        <Divider sx={{ my: 2.5 }} />

                        {/* Program Information */}
                        {/* <Typography variant="subtitle1" sx={{ mb: 1.5, fontWeight: 600 }}>
                            Program Information
                        </Typography>
                        <DetailRow label="Program Name" value={program.name} />
                        <DetailRow label="Description" value={program.description} />
                        <DetailRow 
                            label="Start Date" 
                            value={new Date(program.startDate).toDateString()} 
                        />
                        <DetailRow 
                            label="End Date" 
                            value={new Date(program.endDate).toDateString()} 
                        />
                        <DetailRow label="Status" value={program.status} />

                        <Divider sx={{ my: 2.5 }} /> */}

                        {/* Subsidy Information */}
                        <Typography
                            variant="subtitle1"
                            sx={{ mb: 1.5, fontWeight: 600 }}
                        >
                            Subsidy Information
                        </Typography>
                        {selectedRow.subsidies ? (
                            <Box>
                                {selectedRow.subsidies?.map((subsidy) => (
                                    <SubsidyCard
                                        key={subsidy._id}
                                        subsidy={subsidy}
                                        handleEditSubsidy={handleEditSubsidy}
                                    />
                                ))}

                                {/* Save Button */}
                                <Box
                                    sx={{
                                        position: "sticky",
                                        bottom: 0,
                                        pt: 2,
                                        pb: 1,
                                        backgroundColor: "background.paper",
                                        borderTop: "1px solid",
                                        borderColor: "divider",
                                        display: "flex",
                                        justifyContent: "flex-end",
                                    }}
                                >
                                    <Button
                                        variant="contained"
                                        disabled={isLoading}
                                        sx={{ px: 4 }}
                                    >
                                        {isLoading ? (
                                            <CircularProgress
                                                size={24}
                                                color="inherit"
                                            />
                                        ) : (
                                            "Save Changes"
                                        )}
                                    </Button>
                                </Box>
                            </Box>
                        ) : (
                            <Typography variant="body2" color="text.secondary">
                                No subsidies found
                            </Typography>
                        )}
                    </Box>
                </Box>
            )}
        </Drawer>
    );
};

export default AttendeeDrawer;
