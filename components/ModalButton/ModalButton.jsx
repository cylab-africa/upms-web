// ModalButton.jsx
import * as React from "react";
import Box from "@mui/material/Box";
import Modal from "@mui/material/Modal";
import Button from "../Button/Button";
import IconButton from "@mui/material/IconButton";
import CloseIcon from "@mui/icons-material/Close";
import styles from "./Index.module.scss";

export default function ModalButton({
    children,
    variant,
    text,
    startIcon,
    width,
}) {
    const [isOpen, setIsOpen] = React.useState(false);

    const handleOpen = () => setIsOpen(true);
    const handleClose = (event, reason) => {
        if (reason !== "backdropClick") {
            setIsOpen(false);
        }
    };

    return (
        <div>
            <Button
                onClick={handleOpen}
                variant={variant}
                startIcon={startIcon}
            >
                {text}
            </Button>
            <Modal
                open={isOpen}
                sx={{ outline: "none" }}
                onClose={handleClose}
                aria-labelledby="modal-modal-title"
                aria-describedby="modal-modal-description"
            >
                <Box className={styles.Modal} sx={{ width: width }}>
                    <Box className={styles.CloseButton}>
                        <IconButton onClick={handleClose}>
                            <CloseIcon sx={{ color: "#fff" }} />
                        </IconButton>
                    </Box>
                    <Box className={styles.ContentWrapper}>
                        {React.cloneElement(children, { onClose: handleClose })}
                    </Box>
                </Box>
            </Modal>
        </div>
    );
}
