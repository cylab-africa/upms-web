import jwt_decode from "jwt-decode";

class AuthenticationManager {
	static saveAuthToken = (token) => {
		localStorage.setItem("auth-token", token);
	}

	static getLoggedUser = () => {
		return this.#decodeToken(this.getUserToken());
	}

	static deleteSavedUser = () => {
		localStorage.removeItem("auth-token");
	}

	static #decodeToken = (token) => {
		console.log(token)
		if (!token)
			return false;

		const decodedToken = jwt_decode(token)
		if (decodedToken.exp <= Date.now() / 1000)
			return false;
		return decodedToken;
	}

	static getUserToken = () => {
		return localStorage.getItem("auth-token");
	}
};
export default AuthenticationManager;