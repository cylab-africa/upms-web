import * as React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Modal from '@mui/material/Modal';
import Button from "../Button/Button";
import styles from "./Index.module.scss";
import IconButton from '@mui/material/IconButton';
import CloseIcon from '@mui/icons-material/Close';
import { useAppContext } from "../../context/AppContext";

export default function ModalButton({ children, text }) {
	const { openModal, setOpenModal } = useAppContext()
	const handleOpen = () => setOpenModal(true);
	const handleClose = () => {
		setOpenModal(false);
	}
	
	return (
		<div>
			<Button onClick={handleOpen}>{text}</Button>
			<Modal
				open={openModal}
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
			</Modal>
		</div>
	);
}
