import * as React from 'react';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';

export default function SimpleTable({ headings = [], rows = [], titles = [] }) {
	if (titles.length === 0) {
		titles = headings;
	}
	let key = 1, index = 0;
	return (
		<TableContainer component={Paper}>
			<Table sx={{ minWidth: 650 }} aria-label="simple table">
				<TableHead>
					<TableRow>
						{titles.map((row) => (
							<TableCell align="center" key={row}><b>{row.toUpperCase()}</b></TableCell>
						))}
					</TableRow>
				</TableHead>
				<TableBody>
					{rows.map((row) => {

						//console.log(index , row[headings[index++ % headings.length]], index );
						return <TableRow
							key={key++}
							sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
						>

							<TableCell align="center">{row[headings[0]]}</TableCell>
							<TableCell align="center">{row[headings[1]]}</TableCell>
						</TableRow>
					})}
				</TableBody>
			</Table>
		</TableContainer>
	);
}
