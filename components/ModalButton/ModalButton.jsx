import * as React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Modal from '@mui/material/Modal';
import Button from "../Button/Button";
import styles from "./Index.module.scss";
import IconButton from '@mui/material/IconButton';
import CloseIcon from '@mui/icons-material/Close';

export default function ModalButton({children, text}) {
	const [open, setOpen] = React.useState(false);
	const handleOpen = () => setOpen(true);
	const handleClose = () => setOpen(false);

	return (
		<div>
			<Button onClick={handleOpen}>{text}</Button>
			<Modal
				open={open}
				onClose={handleClose}
				aria-labelledby="modal-modal-title"
				aria-describedby="modal-modal-description"
			>
				<Box className={styles.Modal}>
					<Box className={styles.CloseButton}>
						<IconButton>
							<CloseIcon />
						</IconButton>
					</Box>
					
					{children}
					<Typography id="modal-modal-title" variant="h6" component="h2">
						Text in a modal
					</Typography>
				</Box>
			</Modal>
		</div>
	);
}
