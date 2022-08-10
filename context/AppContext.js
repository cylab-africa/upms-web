import { createContext, useContext, useState } from 'react';

const AppContext = createContext({
	setLoading: () => {},
	isLoading: true
});

export function AppWrapper({ children }) {
	const [isLoading, setIsLoading] = useState(true);
	const [openModal, setOpenModal] = useState(false);
	const setLoading = (state) => {
		setIsLoading(state);
	}

	const state = {
		setLoading,
		isLoading,
		openModal,
		setOpenModal
	}

	return (
		<AppContext.Provider value={state}>
			{children}
		</AppContext.Provider>
	);
}

export function useAppContext() {
	return useContext(AppContext);
}