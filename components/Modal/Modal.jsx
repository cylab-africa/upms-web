import { useState } from 'react';
import {IconButton, Box, Typography, Modal as MUIModal} from '@mui/material';
import styles from "./Index.module.scss";
import CloseIcon from '@mui/icons-material/Close';

export default function Modal({ children, handleClose = () => setOpen(false), openModal=false }) {
	const [open, setOpen] = useState(openModal);
	const handleOpen = () => setOpen(true);

	return (
		<MUIModal
			open={open}
			onClose={handleClose}
			aria-labelledby="modal-modal-title"
			aria-describedby="modal-modal-description"
		>
			<Box className={styles.Modal}>
				<Box className={styles.CloseButton}>
					<IconButton onClick={handleClose}>
						<CloseIcon />
					</IconButton>
				</Box>
				<Box className={styles.ContentWrapper}>
					{children}
				</Box>
			</Box>
		</MUIModal>
	);
}
