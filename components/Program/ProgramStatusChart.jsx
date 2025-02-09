import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const ProgramStatusChart = ({ programs }) => {
    const getCurrentStatus = (program) => {
        const now = new Date();
        const startDate = new Date(program.startDate);
        const endDate = new Date(program.endDate);

        // Status Group
        if (program.status === 'NOT-APPROVED') return 'notApproved';
        if (program.status === 'REJECTED') return 'rejected';
        if (program.status === 'PENDING') return 'pending';
        if (program.status === 'APPROVED') return 'approved';

        // Date Group
        if (program.status === 'APPROVED') {
            if (startDate > now) return 'upcoming';
            if (endDate < now) return 'completed';
            return 'ongoing';
        }

        return 'other';
    };

    const processData = () => {
        const statusCounts = programs.reduce((acc, program) => {
            const status = getCurrentStatus(program);
            acc[status] = (acc[status] || 0) + 1;
            return acc;
        }, {});

        // Following your sketch structure
        return [
            {
                group: 'Status',
                approved: statusCounts.approved || 0,
                rejected: statusCounts.rejected || 0,
                pending: statusCounts.pending || 0,
                notApproved: statusCounts.notApproved || 0,
                // expired: statusCounts.expired || 0,
                // unresolved: statusCounts.unresolved || 0
            },
            {
                group: 'Date',
                // Open (Future) Programs
                open_approved: statusCounts.upcoming || 0,
                open_rejected: 0,
                open_notApproved: 0,
                
                // Closed (Past) Programs
                closed_approved: statusCounts.completed || 0,
                closed_rejected: statusCounts.rejected || 0,
                closed_notApproved: statusCounts.notApproved || 0,
                
                // Ongoing Programs
                ongoing_approved: statusCounts.ongoing || 0,
                ongoing_rejected: 0,
                ongoing_notApproved: 0
            }
        ];
    };

    return (
        <ResponsiveContainer width="100%" height={360}>
            <BarChart
                data={processData()}
                margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
            >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="group" />
                <YAxis />
                <Tooltip />
                {/* <Legend /> */}

                {/* Status Group */}
                <Bar dataKey="approved" stackId="approved" name="Approved" fill="#4CAF50" />
                <Bar dataKey="rejected" stackId="rejected" name="Rejected" fill="#F44336" />
                <Bar dataKey="pending" stackId="pending" name="Pending" fill="#FFC107" />
                <Bar dataKey="notApproved" stackId="notApproved" name="Not Approved" fill="#FF9800" />
                {/* <Bar dataKey="expired" stackId="status" name="Expired" fill="#9E9E9E" /> */}
                {/* <Bar dataKey="unresolved" stackId="status" name="Unresolved" fill="#607D8B" /> */}

                {/* Date Group - Open Programs */}
                <Bar dataKey="open_approved" stackId="open" name="Open (Approved)" fill="#2196F3" />
                {/* <Bar dataKey="open_rejected" stackId="open" name="Open (Rejected)" fill="#F44336" /> */}
                {/* <Bar dataKey="open_notApproved" stackId="open" name="Open (Not Approved)" fill="#FF9800" /> */}

                {/* Date Group - Closed Programs */}
                <Bar dataKey="closed_approved" stackId="closed" name="Closed (Approved)" fill="#4CAF50" />
                {/* <Bar dataKey="closed_rejected" stackId="closed" name="Closed (Rejected)" fill="#F44336" /> */}
                {/* <Bar dataKey="closed_notApproved" stackId="closed" name="Closed (Not Approved)" fill="#FF9800" /> */}

                {/* Date Group - Ongoing Programs */}
                <Bar dataKey="ongoing_approved" stackId="ongoing" name="Ongoing" fill="#9C27B0" />
                {/* <Bar dataKey="ongoing_rejected" stackId="ongoing" name="Ongoing (Rejected)" fill="#F44336" /> */}
                {/* <Bar dataKey="ongoing_notApproved" stackId="ongoing" name="Ongoing (Not Approved)" fill="#FF9800" />  */}
            </BarChart>
        </ResponsiveContainer>
    );
};

export default ProgramStatusChart;