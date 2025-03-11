import { Save } from "@mui/icons-material";
import { Box, Button, Step, StepLabel, Stepper } from "@mui/material";
import { useEffect, useState } from "react";
import { useUploadMissingFilesMutation } from "../../lib/features/program/programSlice";
import NotificationManager from "../../lib/NotificationManager";
import FileUploadSection from "../FileUpload/FileUploadSection";

const UploadMissingFilesModal = ({
    onClose,
    program,
    beneficiariesData = [],
}) => {
    const [activeStep, setActiveStep] = useState(0);
    const [missingFilesSteps, setMissingFilesSteps] = useState([]);
    const [files, setFiles] = useState({
        fileIntegrators: null,
        fileCoordinators: null,
        fileProducts: null,
        fileBeneficiaries: null,
    });

    const [uploadMissingFiles, { isLoading }] = useUploadMissingFilesMutation();

    useEffect(() => {
        const steps = [];
        const hasBeneficiaries = beneficiariesData.length > 0;
        const missingIntegrators = !program?.integrators?.length;
        const missingCoordinators = !program?.coordinators?.length;
        const missingProducts = !program?.products?.length;
        const missingBeneficiaries = !hasBeneficiaries;

        // Create steps dynamically based on missing files
        if (missingIntegrators || missingCoordinators) {
            steps.push({
                label:
                    missingIntegrators && missingCoordinators
                        ? "Integrators & Coordinators"
                        : missingIntegrators
                        ? "Integrators"
                        : "Coordinators",
                showIntegrators: missingIntegrators,
                showCoordinators: missingCoordinators,
            });
        }

        if (missingProducts || missingBeneficiaries) {
            steps.push({
                label:
                    missingProducts && missingBeneficiaries
                        ? "Products & Beneficiaries"
                        : missingProducts
                        ? "Products"
                        : "Beneficiaries",
                showProducts: missingProducts,
                showBeneficiaries: missingBeneficiaries,
            });
        }

        // Ensure there are only a maximum of 2 steps
        if (steps.length > 2) {
            steps.splice(2); // Remove any steps beyond the first two
        }

        setMissingFilesSteps(steps);
        setActiveStep(steps.length > 0 ? 0 : -1);
    }, [program, beneficiariesData]);

    const handleFileChange = (field, file) => {
        setFiles((prev) => ({
            ...prev,
            [field]: file,
        }));
    };

    const getCurrentStepFiles = () => {
        const currentStep = missingFilesSteps[activeStep];
        const stepFiles = {};

        if (currentStep.showIntegrators)
            stepFiles.fileIntegrators = files.fileIntegrators;
        if (currentStep.showCoordinators)
            stepFiles.fileCoordinators = files.fileCoordinators;
        if (currentStep.showProducts)
            stepFiles.fileProducts = files.fileProducts;
        if (currentStep.showBeneficiaries)
            stepFiles.fileBeneficiaries = files.fileBeneficiaries;

        return stepFiles;
    };

    const isStepValid = () => {
        const currentStep = missingFilesSteps[activeStep];
        if (!currentStep) return false;

        const hasRequiredFiles = Object.entries(getCurrentStepFiles()).some(
            ([key, file]) => file !== null
        );

        return hasRequiredFiles;
    };

    const handleSubmit = async (filesOnly) => {
        try {
            const formData = new FormData();
            const filesToSubmit = filesOnly ? getCurrentStepFiles() : files;

            // Append only the files that exist
            Object.entries(filesToSubmit).forEach(([key, file]) => {
                if (file) {
                    formData.append(key, file);
                }
            });

            const result = await uploadMissingFiles({
                programId: program._id,
                files: formData,
            }).unwrap();

            NotificationManager.notify({
                message: result.message || "Files uploaded successfully",
                type: "success",
            });
            onClose();
        } catch (error) {
            NotificationManager.notify({
                message: error.data?.message || "Error uploading files",
                type: "error",
            });
        }
    };

    const handleNext = () => {
        setActiveStep((prev) => prev + 1);
    };

    const handleBack = () => {
        setActiveStep((prev) => prev - 1);
    };

    const getStepContent = (step) => {
        const currentStep = missingFilesSteps[step];
        if (!currentStep) return null;

        return (
            <Box>
                {currentStep.showIntegrators && (
                    <FileUploadSection
                        field="fileIntegrators"
                        label="Integrators"
                        helperText="Upload a CSV file containing integrator data"
                        value={files.fileIntegrators}
                        onChange={handleFileChange}
                    />
                )}
                {currentStep.showCoordinators && (
                    <FileUploadSection
                        field="fileCoordinators"
                        label="Coordinators"
                        helperText="Upload a CSV file containing coordinator data"
                        value={files.fileCoordinators}
                        onChange={handleFileChange}
                    />
                )}
                {currentStep.showProducts && (
                    <FileUploadSection
                        field="fileProducts"
                        label="Products"
                        helperText="Upload a CSV file containing product data"
                        value={files.fileProducts}
                        onChange={handleFileChange}
                    />
                )}
                {currentStep.showBeneficiaries && (
                    <FileUploadSection
                        field="fileBeneficiaries"
                        label="Beneficiaries"
                        helperText="Upload a CSV file containing beneficiary data"
                        value={files.fileBeneficiaries}
                        onChange={handleFileChange}
                    />
                )}
            </Box>
        );
    };

    const StepperButtons = () => (
        <Box
            sx={{
                display: "flex",
                justifyContent: "space-between",
                mt: 4,
                pt: 3,
            }}
        >
            {activeStep !== missingFilesSteps.length - 1 ? (
                <Button
                    startIcon={<Save />}
                    onClick={() => handleSubmit(true)}
                    variant="outlined"
                    disabled={!isStepValid() || isLoading}
                >
                    Save & Exit
                </Button>
            ) : (
                <div />
            )}

            <Box sx={{ display: "flex", gap: 2 }}>
                <Button disabled={activeStep === 0} onClick={handleBack}>
                    Back
                </Button>
                <Button
                    variant="contained"
                    onClick={
                        activeStep === missingFilesSteps.length - 1
                            ? () => handleSubmit(false)
                            : handleNext
                    }
                    disabled={!isStepValid() || isLoading}
                >
                    {activeStep === missingFilesSteps.length - 1
                        ? "Submit"
                        : "Next"}
                </Button>
            </Box>
        </Box>
    );

    if (missingFilesSteps.length === 0) {
        return null;
    }

    return (
        <Box sx={{ px: 2, pt: 4 }}>
            <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
                {missingFilesSteps.map((step, index) => (
                    <Step key={step.label}>
                        <StepLabel>{step.label}</StepLabel>
                    </Step>
                ))}
            </Stepper>

            {getStepContent(activeStep)}
            <StepperButtons />
        </Box>
    );
};

export default UploadMissingFilesModal;
