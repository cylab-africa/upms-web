import * as React from 'react';
import Box from '@mui/material/Box';
import Modal from '@mui/material/Modal';
import Button from "../Button/Button";
import styles from "./Index.module.scss";
import IconButton from '@mui/material/IconButton';
import CloseIcon from '@mui/icons-material/Close';
import { useAppContext } from "../../context/AppContext";


export default function ModalButton({ children, variant, text, startIcon }) {
	const { openModal, setOpenModal } = useAppContext()
	// const [openModal, setOpenModal] = React.useState(false);
	
    const handleOpen = () => setOpenModal(true);
	const handleClose = (event, reason) => {
        if (reason !== 'backdropClick') {
            setOpenModal(false);
        }
    };

	
	return (
		<div>
			<Button onClick={handleOpen} variant = {variant} startIcon={startIcon}>{text}</Button>
			<Modal
				open={openModal} sx={{outline: 'none'}}
				onClose={handleClose}
				aria-labelledby="modal-modal-title"
				aria-describedby="modal-modal-description"
			>
				<Box className={styles.Modal}>
					<Box className={styles.CloseButton}>
						<IconButton onClick={handleClose}>
							<CloseIcon sx={{color:'#fff'}} />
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
