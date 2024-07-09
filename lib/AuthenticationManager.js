import jwt_decode from "jwt-decode";

class AuthenticationManager {
	static saveAuthToken = (token) => {
		if (typeof window !== "undefined") {
			localStorage.setItem("auth-token", token);
		}
	};

	static getLoggedUser = () => {
		if (typeof window !== "undefined") {
			return this.#decodeToken(this.getUserToken());
		}
		return null;
	};

	static deleteSavedUser = () => {
		if (typeof window !== "undefined") {
			localStorage.removeItem("auth-token");
		}
	};

	static #decodeToken = (token) => {
		if (!token)
			return false;

		const decodedToken = jwt_decode(token)
		if (decodedToken.exp <= Date.now() / 1000)
			return false;
		return decodedToken;
	};

	static getUserToken = () => {
		if (typeof window !== "undefined") {
			return localStorage.getItem("auth-token");
		}
		return null;
	};
};

export default AuthenticationManager;