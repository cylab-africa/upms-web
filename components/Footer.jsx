import { Box, Typography, Link, Container } from '@mui/material';
import { styled } from '@mui/system';

const FooterContainer = styled(Box)(({ theme }) => ({
    padding: theme.spacing(2),
    backgroundColor: "#f5f5f5",
    color: theme.palette.primary.main,
    marginTop: 'auto',
}));

const Footer = () => {
    return (
        <FooterContainer component="footer">
            <Container sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                <Typography variant="body1">
                    © {new Date().getFullYear()} Upanzi Network. All rights reserved.
                </Typography>
            </Container>
        </FooterContainer>
    );
};

export default Footer;
