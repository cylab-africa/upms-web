import { Save } from "@mui/icons-material";
import { Box, Button, Step, StepLabel, Stepper } from "@mui/material";
import { useEffect, useState } from "react";
import { useUploadMissingFilesMutation } from "../../lib/features/program/programSlice";
import NotificationManager from "../../lib/NotificationManager";
import FileUploadSection from "../FileUpload/FileUploadSection";

const UploadMissingFilesModal = ({ onClose, program }) => {
    const [activeStep, setActiveStep] = useState(0);
    const [missingFilesSteps, setMissingFilesSteps] = useState([]);
    const [files, setFiles] = useState({
        integratorsFile: null,
        coordinatorsFile: null,
        productsFile: null,
        beneficiariesFile: null,
    });

    const [uploadMissingFiles, { isLoading }] = useUploadMissingFilesMutation();

    useEffect(() => {
        const steps = [];
        if (!program?.integrators?.length || !program?.coordinators?.length) {
            steps.push({
                label: "Integrators & Coordinators",
                showIntegrators: !program?.integrators?.length,
                showCoordinators: !program?.coordinators?.length,
            });
        }
        if (!program?.products?.length || !program?.beneficiaries?.length) {
            steps.push({
                label: "Products & Beneficiaries",
                showProducts: !program?.products?.length,
                showBeneficiaries: !program?.beneficiaries?.length,
            });
        }
        setMissingFilesSteps(steps);
        setActiveStep(steps.length > 0 ? 0 : -1);
    }, [program]);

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
            stepFiles.integratorsFile = files.integratorsFile;
        if (currentStep.showCoordinators)
            stepFiles.coordinatorsFile = files.coordinatorsFile;
        if (currentStep.showProducts)
            stepFiles.productsFile = files.productsFile;
        if (currentStep.showBeneficiaries)
            stepFiles.beneficiariesFile = files.beneficiariesFile;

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
                        field="integratorsFile"
                        label="Integrators"
                        helperText="Upload a CSV file containing integrator data"
                        value={files.integratorsFile}
                        onChange={handleFileChange}
                    />
                )}
                {currentStep.showCoordinators && (
                    <FileUploadSection
                        field="coordinatorsFile"
                        label="Coordinators"
                        helperText="Upload a CSV file containing coordinator data"
                        value={files.coordinatorsFile}
                        onChange={handleFileChange}
                    />
                )}
                {currentStep.showProducts && (
                    <FileUploadSection
                        field="productsFile"
                        label="Products"
                        helperText="Upload a CSV file containing product data"
                        value={files.productsFile}
                        onChange={handleFileChange}
                    />
                )}
                {currentStep.showBeneficiaries && (
                    <FileUploadSection
                        field="beneficiariesFile"
                        label="Beneficiaries"
                        helperText="Upload a CSV file containing beneficiary data"
                        value={files.beneficiariesFile}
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
        <Box sx={{ px: 2, pt:2 }}>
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
