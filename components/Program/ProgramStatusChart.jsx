import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const ProgramStatusChart = ({ programs }) => {
    const getCurrentStatus = (program) => {
        const now = new Date();
        const startDate = new Date(program.startDate);
        const endDate = new Date(program.endDate);

        // Check for explicit NOT-APPROVED status
        if (program.status === 'NOT-APPROVED') {
            return 'notApproved';
        }

        if (program.status === 'REJECTED') {
            return 'rejected';
        }

        if (program.isClosed && program.status === 'APPROVED') {
            return 'completed';
        }

        if (program.status === 'PENDING') {
            if (startDate > now) {
                return 'pending';
            }
            // If start date has passed but still pending, it's effectively not approved
            return 'notApproved';
        }

        if (program.status === 'APPROVED') {
            if (startDate <= now && endDate >= now) {
                return 'ongoing';
            }
            if (endDate < now) {
                return 'completed';
            }
            if (startDate > now) {
                return 'upcoming';
            }
        }

        return 'other';
    };

    const processData = () => {
        const statusCounts = programs.reduce((acc, program) => {
            const status = getCurrentStatus(program);
            acc[status] = (acc[status] || 0) + 1;
            return acc;
        }, {});

        return [
            {
                group: 'Status',
                approved: statusCounts.completed || 0,
                rejected: statusCounts.rejected || 0,
                notApproved: statusCounts.notApproved || 0,
                pending: statusCounts.pending || 0,
                expired: 0, // Keeping for backwards compatibility
                unresolved: 0 // Keeping for backwards compatibility
            },
            {
                group: 'Date',
                open_approved: statusCounts.upcoming || 0,
                open_rejected: statusCounts.rejected || 0,
                open_notApproved: statusCounts.notApproved || 0,
                closed_approved: statusCounts.completed || 0,
                closed_rejected: statusCounts.rejected || 0,
                closed_notApproved: statusCounts.notApproved || 0,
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

                {/* Status Group Bars */}
                <Bar dataKey="approved" stackId="status" name="Approved" fill="#4CAF50" />
                <Bar dataKey="rejected" stackId="status" name="Rejected" fill="#F44336" />
                <Bar dataKey="notApproved" stackId="status" name="Not Approved" fill="#FF9800" />
                <Bar dataKey="pending" stackId="status1" name="Pending" fill="#FFC107" />

                {/* Date Group Bars */}
                <Bar dataKey="open_approved" stackId="open" name="Open (Approved)" fill="#2196F3" />
                <Bar dataKey="open_rejected" stackId="open" name="Open (Rejected)" fill="#F44336" />
                <Bar dataKey="open_notApproved" stackId="open" name="Open (Not Approved)" fill="#FF9800" />

                <Bar dataKey="closed_approved" stackId="closed" name="Closed (Approved)" fill="#4CAF50" />
                <Bar dataKey="closed_rejected" stackId="closed" name="Closed (Rejected)" fill="#F44336" />
                <Bar dataKey="closed_notApproved" stackId="closed" name="Closed (Not Approved)" fill="#FF9800" />

                <Bar dataKey="ongoing_approved" stackId="ongoing" name="Ongoing (Approved)" fill="#9C27B0" />
                <Bar dataKey="ongoing_rejected" stackId="ongoing" name="Ongoing (Rejected)" fill="#F44336" />
                <Bar dataKey="ongoing_notApproved" stackId="ongoing" name="Ongoing (Not Approved)" fill="#FF9800" />
            </BarChart>
        </ResponsiveContainer>
    );
};

export default ProgramStatusChart;