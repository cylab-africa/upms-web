import * as React from "react";
import {
  DataGrid,
  GridToolbar,
  GridToolbarQuickFilter,
  GridToolbarContainer,
} from "@mui/x-data-grid";
import MoreVertIcon from "@mui/icons-material/MoreVert";


export default function DataTable({
  rows,
  columns,
  pageSize = 10,
  height = "80vh",
  handleRowClick = () => {},
  handleMenuClick = () => {},
}) {
  rows = rows.map((row) => {
    row.id = row._id;
    return row;
  });

  const handleClickedRow = (params, e, details) => {
    console.log({ params, e, details });
    handleRowClick();
  };

  const alignedColumns = columns.map((column) => ({
    ...column,
    align: "left",
    headerAlign: "left",
  }));

  return (
    <div style={{ height: height, width: "100%" }}>
      <DataGrid
        rows={rows}
        disableColumnMenu={false}
        MoreActionsIcon={<MoreVertIcon />}
        pageSize={pageSize}
        rowsPerPageOptions={[10, 25, 50, 100]}
        checkboxSelection={false}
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
