import React from "react";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
} from "recharts";

const ProgramStatusChart = (props) => {
    const { list, ...counts } = props.programs;
    const now = new Date();

    // Color palette definition - using professional, accessible colors
    const colors = {
        // Status colors
        approved: "#2E7D32", // Deep green
        rejected: "#D32F2F", // Deep red
        pending: "#1976D2", // Deep blue
        notApproved: "#ED6C02", // Deep orange

        // Date-based colors
        open: "#00796B", // Teal
        closed: "#5E35B1", // Deep purple
        ongoing: "#F57C00", // Orange
    };

    const getCurrentStatus = (program) => {
        const startDate = new Date(program.startDate);
        const endDate = new Date(program.endDate);

        // Status Group
        if (program.status === "NOT-APPROVED") return "notApproved";
        if (program.status === "REJECTED") return "rejected";
        if (program.status === "PENDING") return "pending";
        if (program.status === "APPROVED") return "approved";

        // Date Group
        if (program.status === "APPROVED") {
            if (startDate > now) return "upcoming";
            if (endDate < now) return "closed";
            return "ongoing";
        }

        return "other";
    };

    const processData = () => {
        const statusCounts = list.reduce((acc, program) => {
            const status = getCurrentStatus(program);
            acc[status] = (acc[status] || 0) + 1;
            return acc;
        }, {});

        return [
            {
                group: "Status",
                approved: counts.numberOfApprovedPrograms || 0,
                rejected: statusCounts.rejected || 0,
                pending: counts.numberOfPendingPrograms || 0,
                notApproved: counts.numberOfNotApprovedPrograms || 0,
            },
            {
                group: "Date",
                open_approved: counts.numberOfApprovedPrograms || 0,
                closed_approved: counts.numberOfClosedPrograms || 0,
                ongoing_approved:
                    list?.filter((program) => {
                        return (
                            program.status === "APPROVED" &&
                            new Date(program.startDate) <= now &&
                            new Date(program.endDate) >= now
                        );
                    }).length  || 0,
            },
        ];
    };

    return (
        <ResponsiveContainer width="100%" height={360}>
            <BarChart
                data={processData()}
                margin={{ top: 20, right: 30, left: 0, bottom: 5 }}
                barSize={50}
                barGap={4}
                barCategoryGap={5}
            >
                {/* <CartesianGrid strokeDasharray="3 3" /> */}
                <XAxis dataKey="group" />
                <YAxis />
                <Tooltip />
                <Legend layout="vertical" verticalAlign='top' align="right" />

                {/* Status Group */}
                <Bar
                    dataKey="approved"
                    name="Approved"
                    fill={colors.approved}
                />
                <Bar
                    dataKey="rejected"
                    name="Rejected"
                    fill={colors.rejected}
                />
                <Bar dataKey="pending" name="Pending" fill={colors.pending} />
                <Bar
                    dataKey="notApproved"
                    name="Not Approved"
                    fill={colors.notApproved}
                />

                {/* Date Group */}
                <Bar dataKey="open_approved" name="Open" fill={colors.open} />
                <Bar
                    dataKey="closed_approved"
                    name="Closed"
                    fill={colors.closed}
                />
                <Bar
                    dataKey="ongoing_approved"
                    name="Ongoing"
                    fill={colors.ongoing}
                />
            </BarChart>
        </ResponsiveContainer>
    );
};

export default ProgramStatusChart;
