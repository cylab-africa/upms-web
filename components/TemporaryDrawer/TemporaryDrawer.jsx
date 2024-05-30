import * as React from 'react';
import { Box, Divider, Drawer, Typography, Grid, Paper, IconButton } from "@mui/material";
import { styled } from '@mui/material/styles';
import PersonIcon from '@mui/icons-material/Person';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import HowToRegIcon from '@mui/icons-material/HowToReg';
import NumbersIcon from '@mui/icons-material/Numbers';
import TroubleshootIcon from '@mui/icons-material/Troubleshoot';
import MoreTimeIcon from '@mui/icons-material/MoreTime';
import AvTimerIcon from '@mui/icons-material/AvTimer';
import SecurityIcon from '@mui/icons-material/Security';
import CloseIcon from '@mui/icons-material/Close';


export default function TemporaryDrawer({ open, setOpen, user }) {
    const Item = styled(Paper)(({ theme }) => ({
        backgroundColor: 'transparent',
        boxShadow: 'none',
        ...theme.typography.body2,
        textAlign: 'left',
        color: theme.palette.text.secondary,
    }));

    const DrawerList = (
        <Box sx={{ width: 350, marginRight: 3, marginLeft: 3, marginTop: 2, marginBottom: 1 }}>
            <Box sx={{ flexGrow: 1 }}>
                <Grid container spacing={1}>
                    <Grid item xs={10}>
                        <Item>
                            <Box sx={{ textAlign: 'left' }}>
                                <Typography variant="h6" gutterBottom>USER VERIFICATION DETAILS</Typography>
                            </Box>
                        </Item>
                    </Grid>

                    <Grid item xs={2}>
                        <Item>
                            <Box className="CloseButton" sx={{ textAlign: 'right' }}>
                                <IconButton onClick={() => setOpen(false)}>
                                    <CloseIcon />
                                </IconButton>
                            </Box>
                        </Item>
                    </Grid>
                </Grid>
            </Box>
            <Divider />
            <br />

            <Box sx={{ flexGrow: 1 }}>
                <Grid container spacing={1}>
                    <Grid item xs={2}>
                        <Item>
                            <Box sx={{ width: 40, height: 45, "& svg": { width: "100%", height: "100%" } }}>
                                <PersonIcon />
                            </Box>
                        </Item>
                    </Grid>

                    <Grid item xs={9}>
                        <Item>
                            <Typography variant="subtitle2">Participant Name</Typography>
                            <Typography variant="body1">{user?.participant}</Typography>
                        </Item>
                    </Grid>
                </Grid>
            </Box>
            <Divider />
            <br />

            <Box sx={{ flexGrow: 1 }}>
                <Grid container spacing={1}>
                    <Grid item xs={2}>
                        <Item>
                            <Box sx={{ width: 40, height: 45, "& svg": { width: "100%", height: "100%" } }}>
                                <TroubleshootIcon />
                            </Box>
                        </Item>
                    </Grid>

                    <Grid item xs={9}>
                        <Item>
                            <Typography variant="subtitle2">Verification Status</Typography>
                            <Typography variant="body1">{user?.status === true ? "True" : "False"}</Typography>
                        </Item>
                    </Grid>
                </Grid>
            </Box>
            <Divider />
            <br />

            <Box sx={{ flexGrow: 1 }}>
                <Grid container spacing={1}>
                    <Grid item xs={2}>
                        <Item>
                            <Box sx={{ width: 40, height: 45, "& svg": { width: "100%", height: "100%" } }}>
                                <SecurityIcon />
                            </Box>
                        </Item>
                    </Grid>

                    <Grid item xs={9}>
                        <Item>
                            <Typography variant="subtitle2">Verification Type</Typography>
                            <Typography variant="body1">{user?.type === "MOSIP" ? "Biometric" : "Manual"}</Typography>
                        </Item>
                    </Grid>
                </Grid>
            </Box>
            <Divider />
            <br />

            {/* <Box sx={{ flexGrow: 1 }}>
                <Grid container spacing={1}>
                    <Grid item xs={2}>
                        <Item>
                            <Box sx={{ width: 40, height: 45, "& svg": { width: "100%", height: "100%" } }}>
                                <NumbersIcon />
                            </Box>
                        </Item>
                    </Grid>

                    <Grid item xs={9}>
                        <Item>
                            <Typography variant="subtitle2">Verification Errors</Typography>
                            <Typography variant="body1">{user?.errors}</Typography>
                        </Item>
                    </Grid>
                </Grid>
            </Box>
            <Divider />
            <br /> */}

            {/* <Box sx={{ flexGrow: 1 }}>
                <Grid container spacing={1}>
                    <Grid item xs={2}>
                        <Item>
                            <Box sx={{ width: 40, height: 45, "& svg": { width: "100%", height: "100%" } }}>
                                <AvTimerIcon />
                            </Box>
                        </Item>
                    </Grid>

                    <Grid item xs={9}>
                        <Item>
                            <Typography variant="subtitle2">Verification Latency</Typography>
                            <Typography variant="body1">{user?.latency}</Typography>
                        </Item>
                    </Grid>
                </Grid>
            </Box>
            <Divider />
            <br /> */}

            <Box sx={{ flexGrow: 1 }}>
                <Grid container spacing={1}>
                    <Grid item xs={2}>
                        <Item>
                            <Box sx={{ width: 40, height: 45, "& svg": { width: "100%", height: "100%" } }}>
                                <HowToRegIcon />
                            </Box>
                        </Item>
                    </Grid>

                    <Grid item xs={9}>
                        <Item>
                            <Typography variant="subtitle2">Verifier</Typography>
                            <Typography variant="body1">{user?.verifier}</Typography>
                        </Item>
                    </Grid>
                </Grid>
            </Box>
            <Divider />
            <br />

            <Box sx={{ flexGrow: 1 }}>
                <Grid container spacing={1}>
                    <Grid item xs={2}>
                        <Item>
                            <Box sx={{ width: 40, height: 45, "& svg": { width: "100%", height: "100%" } }}>
                                <AccessTimeIcon />
                            </Box>
                        </Item>
                    </Grid>

                    <Grid item xs={9}>
                        <Item>
                            <Typography variant="subtitle2">Verification Time</Typography>
                            <Typography variant="body1">{user?.timeVerified}</Typography>
                        </Item>
                    </Grid>
                </Grid>
            </Box>
            <Divider />
            <br />

            <Box sx={{ flexGrow: 1 }}>
                <Grid container spacing={1}>
                    <Grid item xs={2}>
                        <Item>
                            <Box sx={{ width: 40, height: 45, "& svg": { width: "100%", height: "100%" } }}>
                                <MoreTimeIcon />
                            </Box>
                        </Item>
                    </Grid>

                    <Grid item xs={9}>
                        <Item>
                            <Typography variant="subtitle2">Time Added To Event</Typography>
                            <Typography variant="body1">{user?.timeAdded}</Typography>
                        </Item>
                    </Grid>
                </Grid>
            </Box>
            <Divider />
        </Box>
    );

    return (
        <div>
            <Drawer
                anchor={'right'}
                open={open}
                onClose={() => setOpen(false)}
                ModalProps={{
                    BackdropProps: {
                        onClick: (e) => {
                            e.stopPropagation();
                        },
                    },
                }}
            >
                {DrawerList}
            </Drawer>
        </div>
    );
};