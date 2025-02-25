import {
    AutorenewOutlined,
    CalendarMonthOutlined,
    CategoryOutlined,
    DescriptionOutlined,
    GroupOutlined,
    Groups,
    Inventory,
    PersonOutline,
} from "@mui/icons-material";
import {
    Avatar,
    Box,
    Divider,
    Paper,
    Tab,
    Tabs,
    Typography,
} from "@mui/material";
import React, { useState } from "react";

const TabPanel = ({ children, value, index }) => (
    <div hidden={value !== index} style={{ paddingTop: "16px" }}>
        {value === index && children}
    </div>
);

const eventDetails = {
    name: "Event Name",
    startDate: "2024-01-27",
    endDate: "2024-01-28",
    status: "Active",
    description: "Event description...",
    coordinators: [
        { name: "John Doe", email: "john@example.com" },
        { name: "Jane Smith", email: "jane@example.com" },
    ],
    integrators: [{ name: "Upanzi Network", email: "drew@cmu.edu.com" }],
    products: [
        {
            name: "Product 1",
            code: 9.99,
            // description: "Product description...",
            // category: "Category A"
        },
    ],
};

const PersonCard = ({ person }) => (
    <Box
        sx={{
            display: "flex",
            alignItems: "center",
            gap: 2,
            p: 1.5,
            backgroundColor: "grey.50",
            borderRadius: 1,
            mb: 1,
        }}
    >
        <Avatar>{person?.name?.[0]}</Avatar>
        <Box>
            <Typography variant="subtitle2">
                {person?.name || person?.full_name}
            </Typography>
            <Typography variant="caption" color="text.secondary">
                {person?.email}
            </Typography>
        </Box>
    </Box>
);

const ProductCard = ({ product }) => (
    <Paper
        elevation={0}
        sx={{
            p: 2,
            mb: 1.5,
            backgroundColor: "grey.50",
            border: "1px solid",
            borderColor: "divider",
        }}
    >
        <Box sx={{ display: "flex", gap: 1 }}>
            <CategoryOutlined color="primary" />
            <Box>
                <Typography variant="subtitle2">{product?.name}</Typography>
                <Typography variant="caption" color="text.secondary">
                    {`Product code: ${product?.code}`}
                </Typography>
            </Box>
        </Box>
    </Paper>
);

const ProgramDetailsModal = ({ eventDetails, attendees }) => {
    const [tabValue, setTabValue] = useState(0);

    const handleTabChange = (event, newValue) => {
        setTabValue(newValue);
    };

    const basicInfo = [
        {
            icon: <CalendarMonthOutlined color="primary" />,
            label: "Start Date",
            value:
                eventDetails?.startDate &&
                new Date(eventDetails?.startDate).toDateString(),
        },
        {
            icon: <CalendarMonthOutlined color="primary" />,
            label: "End Date",
            value:
                eventDetails?.endDate &&
                new Date(eventDetails?.endDate).toDateString(),
        },
        {
            icon: <CalendarMonthOutlined color="primary" />,
            label: "Date Created",
            value:
                eventDetails?.createdAt &&
                new Date(eventDetails?.createdAt).toDateString(),
        },
        {
            icon: <AutorenewOutlined color="primary" />,
            label: "Status",
            value: eventDetails?.status,
        },
        {
            icon: <GroupOutlined color="primary" />,
            label: "No. of Attendees",
            value: attendees?.length || 0,
        },
        {
            icon: <DescriptionOutlined color="primary" />,
            label: "Description",
            value: eventDetails?.description,
        },
    ];

    return (
        <Box>
            <Typography variant="h6">{eventDetails?.name}</Typography>
            <Divider sx={{ py: 1 }} />
            <Box sx={{ minHeight: "55vh", overflowY: "auto", pr: 3, pb: 3 }}>
                <Tabs
                    value={tabValue}
                    onChange={handleTabChange}
                    variant="scrollable"
                    scrollButtons="auto"
                >
                    <Tab
                        icon={<DescriptionOutlined />}
                        label="Basic Info"
                        iconPosition="start"
                    />
                    <Tab
                        icon={<PersonOutline />}
                        label="Coordinators"
                        iconPosition="start"
                    />
                    <Tab
                        icon={<Groups />}
                        label="Integrators"
                        iconPosition="start"
                    />
                    <Tab
                        icon={<Inventory />}
                        label="Products"
                        iconPosition="start"
                    />
                </Tabs>

                <TabPanel value={tabValue} index={0}>
                    <Box
                        sx={{
                            display: "flex",
                            flexDirection: "column",
                            gap: 1,
                        }}
                    >
                        {basicInfo.map((info, index) => (
                            <Box
                                key={info.label + index}
                                sx={{
                                    display: "flex",
                                    gap: 1,
                                    p: 2,
                                    backgroundColor: "grey.50",
                                    borderRadius: 1,
                                    // alignItems: "center",
                                }}
                            >
                                {info.icon}
                                <Box sx={{ display: "flex", gap: 1 }}>
                                    <Typography
                                        variant="subtitle1"
                                        sx={{ mt: -0.5 }}
                                        color="text.secondary"
                                    >
                                        {info.label}:
                                    </Typography>
                                    <Typography variant="body2">
                                        {info.value}
                                    </Typography>
                                </Box>
                            </Box>
                        ))}
                    </Box>
                </TabPanel>

                <TabPanel value={tabValue} index={1}>
                    {eventDetails?.coordinators.length > 0 ? (
                        <>
                            {eventDetails?.coordinators?.map(
                                (coordinator, index) => (
                                    <PersonCard
                                        key={coordinator.id || index}
                                        person={coordinator}
                                    />
                                )
                            )}
                        </>
                    ) : (
                        <Typography
                            align="center"
                            sx={{ mt: 2 }}
                            variant="body2"
                            color="text.secondary"
                        >
                            No coordinators found
                        </Typography>
                    )}
                </TabPanel>

                <TabPanel value={tabValue} index={2}>
                    {eventDetails?.integrators.length > 0 ? (
                        <>
                            {eventDetails?.integrators?.map(
                                (integrator, index) => (
                                    <PersonCard
                                        key={integrator.id || index}
                                        person={integrator}
                                    />
                                )
                            )}
                        </>
                    ) : (
                        <Typography
                            align="center"
                            sx={{ mt: 2 }}
                            variant="body2"
                            color="text.secondary"
                        >
                            No integrators found
                        </Typography>
                    )}
                </TabPanel>

                <TabPanel value={tabValue} index={3}>
                    {eventDetails?.products?.length > 0 ? (
                        <>
                            {eventDetails?.products?.map((product, index) => (
                                <ProductCard
                                    key={product.id || index}
                                    product={product}
                                />
                            ))}
                            {/* <Box sx={{ mt: 5 }}>
                                <Divider sx={{ my: 2 }} />
                                <FileUploadSection
                                    field="productsFile"
                                    label="Upload Products"
                                    // value={files.productsFile}
                                    // onChange={handleFileChange}
                                    // error={uploadError}
                                />
                                <Button
                                    sx={{
                                        display: "flex",
                                        justifyContent: "flex-end",
                                        alignItems: "center",
                                        mt: 2,
                                    }}
                                    variant="contained"
                                    // onClick={handleUpload}
                                    // disabled={isLoading}
                                >
                                    Upload
                                </Button>
                            </Box> */}
                        </>
                    ) : (
                        <Typography
                            align="center"
                            sx={{ mt: 2 }}
                            variant="body2"
                            color="text.secondary"
                        >
                            No products found
                        </Typography>
                    )}
                </TabPanel>
            </Box>
        </Box>
    );
};

export default ProgramDetailsModal;
