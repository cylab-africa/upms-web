import { createContext, useContext, useState } from 'react';

const AppContext = createContext({
	setLoading: () => {},
	isLoading: true
});

export function AppWrapper({ children }) {
	const [isLoading, setIsLoading] = useState(true);
	const setLoading = (state) => {
		setIsLoading(state);
	}

	const state = {
		setLoading,
		isLoading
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