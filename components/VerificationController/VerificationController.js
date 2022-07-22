import { Typography, Box, Stepper, Step, StepLabel } from '@mui/material';
import { useState, Fragment } from 'react';
import Button from '../Button/Button';
import VerifyForm from '../VerifyForm/RequestBioData';
import styles from "./VerificationController.module.scss";



export default function VerificationController({getUser}) {
	const [activeStep, setActiveStep] = useState(0);
	const [verificationStatus, setVerificationStatus] = useState(false);
	const [completed, setCompleted] = useState({});
	const steps = ['Initiation', 'Verify', 'Results'];
	const handleNext = () => {
		setActiveStep(activeStep + 1);
	};

	const handleMockMDS = (response) => {
		console.log(getUser())
		console.log(response);
		handleNext();
	}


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
						<Box sx={{ display: 'flex', flexDirection: 'row', pt: 2 }}>
							<Typography>Name</Typography>
							<Typography>Nafiu Lawal</Typography>
							<Button onClick={handleNext}>Verify </Button>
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
							{verificationStatus &&
								<Typography>Good</Typography>
							}
							{!verificationStatus &&
								<Typography>Bad</Typography>
							}
						</Box>
					</Fragment>
				}
			</div>
		</Box>
	);
}

