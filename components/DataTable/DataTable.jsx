import * as React from 'react';
import { DataGrid, GridToolbar } from '@mui/x-data-grid';
import { Menu, MenuItem } from '@mui/material';
import MoreVertIcon from '@mui/icons-material/MoreVert';

function TableMenu (){
	<Menu>
		<MenuItem>
			55444
		</MenuItem>
		<MenuItem>
			55444
		</MenuItem>
		<MenuItem>
			55444
		</MenuItem>
	</Menu>
}

export default function DataTable({ rows, columns, pageSize=10, height="80vh", handleRowClick=()=>{}, handleMenuClick=() => {} }) {
	rows = rows.map(row => {
		row.id = row._id;
		return row;
	})
	const handleClickedRow = (params, e, details) => {
		console.log({ params, e, details});
		handleRowClick();
	}

	return (
		<div style={{ height: height, width: '100%' }}>
			<DataGrid
				rows={rows}
				disableColumnMenu={false}
				MoreActionsIcon={<MoreVertIcon />}
				pageSize={pageSize}
				rowsPerPageOptions={[10, 25, 50, 100]}
				checkboxSelection={false}
				onRowClick={handleClickedRow}
				columns={columns}
				components={{
					Toolbar: GridToolbar,
				}}
			/>
		</div>
	);
}
