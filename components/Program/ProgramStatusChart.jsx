import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Cell, CartesianGrid, LabelList } from "recharts";

const ProgramStatusChart = ({ programs }) => {
    // Professional color palette
    const colors = {
        approved: "#2E7D32", // Deep green
        pending: "#1976D2", // Deep blue
        notApproved: "#FF9800", // Orange
        rejected: "#D32F2F", // Deep red
        closed: "#5E35B1", // Deep purple
    };

    // Prepare data using backend response directly
    const chartData = [
        {
            name: "Approved",
            count: programs?.numberOfApprovedPrograms || 0,
            color: colors.approved,
        },
        {
            name: "Pending",
            count: programs?.numberOfPendingPrograms || 0,
            color: colors.pending,
        },
        {
            name: "Not Approved",
            count: programs?.numberOfNotApprovedPrograms || 0,
            color: colors.notApproved,
        },
        {
            name: "Rejected",
            count: programs?.numberOfRejectedPrograms || 0,
            color: colors.rejected,
        },
        {
            name: "Closed",
            count: programs?.numberOfClosedPrograms || 0,
            color: colors.closed,
        },
    ];

    const maxCount = Math.max(...chartData.map((d) => d.count), 1);

    const CustomTooltip = ({ active, payload, label }) => {
        if (active && payload && payload.length) {
            const data = payload[0];
            const total = programs?.numberOfPrograms || 1;
            const percentage = ((data.value / total) * 100).toFixed(1);
            return (
                <div
                    style={{
                        backgroundColor: "white",
                        padding: "12px 16px",
                        border: "1px solid #e0e0e0",
                        borderRadius: "8px",
                        boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                    }}
                >
                    <p style={{ margin: 0, fontWeight: 600, color: "#333" }}>{label}</p>
                    <p style={{ margin: "4px 0 0 0", color: "#666" }}>
                        {data.value} {data.value === 1 ? "program" : "programs"} ({percentage}%)
                    </p>
                </div>
            );
        }
        return null;
    };

    return (
        <div
            style={{
                width: "100%",
                height: "300px",
                padding: "0 20px",
            }}
        >
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 20, right: 20, left: 0, bottom: 10 }} barCategoryGap="20%">
                    <XAxis
                        dataKey="name"
                        axisLine={{ stroke: "#e0e0e0", strokeWidth: 1 }}
                        tickLine={false}
                        tick={{ fontSize: 12, fill: "#666" }}
                        interval={0}
                    />
                    <YAxis
                        axisLine={{ stroke: "#e0e0e0", strokeWidth: 1 }}
                        tickLine={false}
                        tick={{ fontSize: 12, fill: "#666" }}
                        width={35}
                        allowDecimals={false}
                        domain={[0, (dm) => Math.max(dm, 4)]}
                    />
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                    <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(0,0,0,0.04)" }} />
                    <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={48}>
                        {chartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                        <LabelList
                            dataKey="count"
                            position="top"
                            style={{ fontSize: 12, fontWeight: 600, fill: "#555" }}
                        />
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
};

export default ProgramStatusChart;
