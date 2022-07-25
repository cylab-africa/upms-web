import React from 'react'
import styles from './Button.module.scss'
import { Button as MUIButton, Typography } from '@mui/material';

export default function Button({ children, onClick, disabled=false }) {
  return (
    <MUIButton onClick={onClick} disabled={disabled} variant='contained' className={styles.button}><Typography variant="button">{children}</Typography></MUIButton>
  )
}
