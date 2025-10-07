import { useState } from "react";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import {
    DataGrid,
    GridToolbar,
    GridToolbarContainer,
    GridToolbarQuickFilter,
} from "@mui/x-data-grid";

export default function DataTable({
    rows,
    columns,
    style,
    getRowClassName,
    pagination,
    pageSize = 10,
    height = "80vh",
    handleRowClick = () => {},
    handleMenuClick = () => {},
}) {
    const [page, setPage] = useState(0);
    const [pageSizeState, setPageSizeState] = useState(pageSize || 10);

    let tableRows;
    if (rows?.length > 0) {
        if (rows[0]?.user) {
            tableRows = rows.map((row) => {
                const newRow = { ...row };
                newRow.user = { ...(newRow.user || {}) };
                newRow.user.id = row._id;
                newRow.user.subsidies = row.subsidies;
                return newRow.user;
            });
        } else {
            tableRows = rows.map((row) => {
                const newRow = { ...row };
                newRow.id = row._id;
                return newRow;
            });
        }
    } else {
        tableRows = [];
    }

    const handleClickedRow = (params, e, details) => {
        handleRowClick(params?.id);
    };

    const alignedColumns = columns.map((column) => ({
        ...column,
        align: column.align ? column.align : "left",
        headerAlign: column.headerAlign ? column.headerAlign : "left",
    }));

    return (
        <div style={{ height: height, width: "100%" }}>
            <DataGrid
                sx={{ backgroundColor: "#fff", padding: 3, ...style }}
                rows={tableRows}
                /* autoHeight is intentionally disabled to ensure the table always fills the specified height. */
                disableColumnMenu={false}
                flex={1}
                MoreActionsIcon={<MoreVertIcon />}
                page={page}
                onPageChange={(newPage) => setPage(newPage)}
                pageSize={pageSizeState}
                onPageSizeChange={(newPageSize) => setPageSizeState(newPageSize)}
                rowsPerPageOptions={[10, 25, 50, 100]}
                pagination
                onRowClick={handleClickedRow}
                columns={alignedColumns}
                components={{
                    Toolbar: () => (
                        <GridToolbarContainer>
                            <GridToolbar />
                            <div style={{ marginLeft: "auto" }}>
                                <GridToolbarQuickFilter />
                            </div>
                        </GridToolbarContainer>
                    ),
                }}
            />
        </div>
    );
}