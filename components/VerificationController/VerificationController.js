import { Typography, Box, Stepper, Step, StepLabel } from '@mui/material';
import { useState, Fragment, useEffect } from 'react';
import Button from '../Button/Button';
import VerifyForm from '../VerifyForm/RequestBioData';
import styles from "./VerificationController.module.scss";
import NotificationManager from '../../lib/NotificationManager';
import AuthWithMOSIP from '../VerifyForm/AuthWithMOSIP';



export default function VerificationController({ getUser }) {
	const [activeStep, setActiveStep] = useState(0);
	const [user, setUser] = useState({});
	const [mdsResponse, setMDSResponse] = useState({});
	const steps = ['Initiation', 'Verify', 'Results'];

	const handleNext = () => {
		setActiveStep(activeStep + 1);
	};

	const handleMockMDS = (response) => {
		setMDSResponse(response);
		handleNext();
	}
	useEffect(() => {
		const activeUser = getUser();
		setUser(activeUser);
	}, [getUser])
	return (
		<Box sx={{ width: '100%', padding: 2 }}>
			<Stepper nonLinear activeStep={activeStep}>
				{steps.map((label, index) => (
					<Step key={label} >
						<StepLabel color="inherit">
							{label}
						</StepLabel>
					</Step>
				))}
			</Stepper>
			<div>
				{activeStep === 0 &&
					<Fragment>
						<Box sx={{ display: 'flex', flexDirection: 'column', pt: 3 }}>
							<Box sx={{ display: 'flex', flexDirection: 'column', p: 5, }}>
								<Typography variant='h6'>Name: {user.name}</Typography>
							</Box>
							<Button onClick={handleNext}>Verify</Button>
						</Box>
					</Fragment>
				}
				{activeStep === 1 &&
					<Fragment>
						<Box sx={{ display: 'flex', flexDirection: 'column', pt: 2 }}>
							<VerifyForm cb={handleMockMDS} />
						</Box>
					</Fragment>
				}
				{activeStep === 2 &&
					<Fragment>
						<Box sx={{ display: 'flex', flexDirection: 'row', pt: 2 }}>
							<AuthWithMOSIP user={user} bioData={mdsResponse}/>
						</Box>
					</Fragment>
				}
			</div>
		</Box>
	);
}

