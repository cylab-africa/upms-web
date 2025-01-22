// import * as React from "react";
// import {
// 	DataGrid,
// 	GridToolbar,
// 	GridToolbarQuickFilter,
// 	GridToolbarContainer,
// } from "@mui/x-data-grid";
// import MoreVertIcon from "@mui/icons-material/MoreVert";


// export default function DataTable({
// 	rows,
// 	columns, style,getRowClassName,pagination,
// 	pageSize = 10,
// 	height = "80vh",
// 	handleRowClick = () => { },
// 	handleMenuClick = () => { },
// 	allowRowSelection
// }) {
// 	rows = rows?.map((row) => {
// 		row.id = row._id;
// 		return row;
// 	});

// 	const handleClickedRow = (params, e, details) => {
// 		console.log({ params, e, details });
// 		handleRowClick(params?.id);
// 	};

// 	const alignedColumns = columns.map((column) => ({
// 		...column,
// 		align: column.align ? column.align : "left",
// 		headerAlign: column.headerAlign ?column.headerAlign : "left",
// 	}));
	
// 	return (
// 		<div style={{ height:'auto', width: "100%" }}>
// 			<DataGrid sx ={{backgroundColor:'#fff',padding:2, ...style}}
// 				rows={rows} autoHeight
// 				disableColumnMenu={false} flex={1}
// 				MoreActionsIcon={<MoreVertIcon />}
// 				pageSize={pageSize}
// 				rowsPerPageOptions={[10, 25, 50, 100]}
// 				checkboxSelection={allowRowSelection ? true :false}
// 				onRowClick={handleClickedRow}
// 				columns={alignedColumns} 
// 				components={{
// 					Toolbar: () => (
// 						<GridToolbarContainer>
// 							<GridToolbar />
// 							<div style={{ marginLeft: "auto" }}>
// 								<GridToolbarQuickFilter />
// 							</div>
// 						</GridToolbarContainer>
// 					),
// 				}}
// 			/>
// 		</div>
// 	);
// };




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
	columns, style, getRowClassName, pagination,
	pageSize = 10,
	height = "80vh",
	handleRowClick = () => { },
	handleMenuClick = () => { },
	allowRowSelection
}) {
	let tableRows;
	if (rows?.length > 0) {
		if (rows[0]?.user) {
			tableRows = rows.map((row) => {
				const newRow = { ...row };
				newRow.user = { ...(newRow.user || {}) };
				newRow.user.id = row._id;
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
		<div style={{ height: 'auto', width: "100%" }}>
			<DataGrid sx={{ backgroundColor: '#fff', padding: 2, ...style }}
				rows={tableRows} autoHeight
				disableColumnMenu={false}
				MoreActionsIcon={<MoreVertIcon />}
				pageSize={pageSize}
				rowsPerPageOptions={[10, 25, 50, 100]}
				checkboxSelection={allowRowSelection ? true : false}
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
};