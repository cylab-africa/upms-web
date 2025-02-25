import React from "react";
import {
    Drawer,
    Box,
    Typography,
    IconButton,
    Divider,
    Button,
    CircularProgress,
    Input,
    TextField,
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
            // backgroundColor: "grey.50",
            borderRadius: 1,
            px: 2,
            py: 3,
            borderBottom: "1px solid",
            borderColor: "divider",
        }}
    >
        <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 1.5 }}>
            <Typography variant="subtitle2" sx={{ flex: 1 }}>
                {subsidy.item.name}
            </Typography>
            <Typography variant="caption" color="text.secondary">
                Product Code: {subsidy.item.code}
            </Typography>
        </Box>

        <Box sx={{ display: "flexk", gap: 2 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                <Typography variant="body2" color="text.secondary">
                    Discount
                </Typography>
                <Input
                    type="number"
                    defaultValue={subsidy.percentage}
                    onChange={(e) =>
                        handleEditSubsidy(
                            subsidy._id,
                            "percentage",
                            e.target.value
                        )
                    }
                    sx={{
                        width: "50px",
                    }}
                />
                <Typography variant="body2" color="text.secondary">
                    %
                </Typography>
            </Box>

            <Box
                sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1.5,
                    flex: 1,
                }}
            >
                <Typography variant="body2" color="text.secondary">
                    Name
                </Typography>
                <Input
                    type="text"
                    defaultValue={subsidy.item.name}
                    onChange={(e) =>
                        handleEditSubsidy(
                            subsidy._id,
                            "itemName",
                            e.target.value
                        )
                    }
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
            height="100%"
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
                        <Typography variant="h6">
                            Beneficiary Details
                        </Typography>
                    </Box>

                    <Box
                        sx={{
                            p: 2.5,
                            height: "calc(100vh - 64px)",
                            overflowY: "auto",
                        }}
                    >
                        {/* User Information */}
                        <Typography
                            variant="subtitle1"
                            sx={{ mb: 1.5, fontWeight: 600 }}
                        >
                            Basic Information
                        </Typography>
                        {/* <DetailRow label="Full Name" value={selectedRow.metadata?.beneficiaryName} /> */}
                        {/* <DetailRow label="Email" value={selectedRow?.email} /> */}
                        <DetailRow
                            label="UIN"
                            value={"********" + selectedRow.uin.slice(-3)}
                        />

                        <Divider sx={{ my: 2.5 }} />

                        {/* Subsidy Information */}
                        <Typography
                            variant="subtitle1"
                            sx={{ mb: 1.5, fontWeight: 600 }}
                        >
                            Subsidy Information
                        </Typography>
                        {selectedRow.subsidies.length > 0 ? (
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
                                        // position: "sticky",
                                        // bottom: 0,
                                        pt: 2,
                                        // pb: 1,
                                        // borderTop: "1px solid",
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
