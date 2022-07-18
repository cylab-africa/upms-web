import jwt_decode from "jwt-decode";

class AuthenticationManager{
	static saveAuthToken = (token) => {
		localStorage.setItem("auth-token", token);
	}

	static getLoggedUser = async () => {
		return await this.#decodeToken(this.#getSaveUserToken);
	}

	static deleteSavedUser = () => {
		localStorage.removeItem("auth-token");
	}

	static #decodeToken = (token) => {
		return jwt_decode(token)
	}
	static #getSaveUserToken = () => {
		return localStorage.getItem("auth-token");
	}
};
export default AuthenticationManager;