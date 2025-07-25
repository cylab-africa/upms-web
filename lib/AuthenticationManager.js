class AuthenticationManager {
    static saveUser(userData) {
        if (typeof window !== "undefined") {
            localStorage.setItem("userData", JSON.stringify(userData));
            localStorage.setItem("userToken", userData.accessToken);
            localStorage.setItem("refreshToken", userData.refreshToken);

            // Set cookies with environment-aware security
            const maxAge = 24 * 60 * 60; // 24 hours in seconds
            const isProduction = window.location.protocol === "https:";

            const cookieOptions = `path=/; max-age=${maxAge}${isProduction ? "; secure" : ""}; samesite=lax`;
            document.cookie = `userToken=${userData.accessToken}; ${cookieOptions}`;
            document.cookie = `auth-token=${userData.accessToken}; ${cookieOptions}`;
        }
    }

    static getLoggedUser() {
        if (typeof window !== "undefined") {
            const userData = localStorage.getItem("userData");
            return userData ? JSON.parse(userData) : null;
        }
        return null;
    }

    static getToken() {
        if (typeof window !== "undefined") {
            return localStorage.getItem("userToken");
        }
        return null;
    }

    static getRefreshToken() {
        if (typeof window !== "undefined") {
            return localStorage.getItem("refreshToken");
        }
        return null;
    }

    static deleteSavedUser() {
        if (typeof window !== "undefined") {
            localStorage.removeItem("userData");
            localStorage.removeItem("userToken");
            localStorage.removeItem("refreshToken");

            // Clear cookies with same settings
            const isProduction = window.location.protocol === "https:";
            const cookieOptions = `path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT${
                isProduction ? "; secure" : ""
            }; samesite=lax`;

            document.cookie = `userToken=; ${cookieOptions}`;
            document.cookie = `auth-token=; ${cookieOptions}`;
        }
    }

    static checkTokenValidity() {
        const token = this.getToken();
        if (!token) {
            this.deleteSavedUser();
            return false;
        }

        // Optional: Add JWT expiration check
        try {
            const tokenPayload = JSON.parse(atob(token.split(".")[1]));
            const currentTime = Date.now() / 1000;

            if (tokenPayload.exp && tokenPayload.exp < currentTime) {
                console.log("Token expired");
                return false;
            }
        } catch (error) {
            console.error("Error checking token validity:", error);
            return false;
        }

        return true;
    }

    static updateTokens(tokenData) {
        if (typeof window !== "undefined") {
            const userData = this.getLoggedUser();
            if (userData) {
                userData.accessToken = tokenData.accessToken;
                userData.refreshToken = tokenData.refreshToken;
                this.saveUser(userData);
            }
        }
    }
}

export default AuthenticationManager;
