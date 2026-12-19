
/* =========================================
   PIE.AI — AUTHENTICATION SYSTEM
   File: js/auth.js
========================================= */

/*
  Supabase authentication will be connected
  in the next integration step.

  Never store passwords or API keys in frontend code.
*/

const AUTH_CONFIG = {
    loginPage: "login.html",
    signupPage: "signup.html",
    homePage: "index.html",
    chatPage: "chat.html"
};

const Auth = {

    getClient() {
        return window.supabaseClient || null;
    },

    showError(elementId, message) {
        const element = document.getElementById(elementId);

        if (!element) return;

        element.textContent = message;
        element.classList.add("show");
    },

    clearError(elementId) {
        const element = document.getElementById(elementId);

        if (!element) return;

        element.textContent = "";
        element.classList.remove("show");
    },

    async signup(name, email, password) {
        const client = this.getClient();

        if (!client) {
            throw new Error("Authentication service is not connected yet.");
        }

        const { data, error } = await client.auth.signUp({
            email,
            password,
            options: {
                data: {
                    full_name: name
                }
            }
        });

        if (error) throw error;

        return data;
    },

    async login(email, password) {
        const client = this.getClient();

        if (!client) {
            throw new Error("Authentication service is not connected yet.");
        }

        const { data, error } = await client.auth.signInWithPassword({
            email,
            password
        });

        if (error) throw error;

        return data;
    },

    async googleLogin() {
        const client = this.getClient();

        if (!client) {
            throw new Error("Authentication service is not connected yet.");
        }

        const { data, error } = await client.auth.signInWithOAuth({
            provider: "google",
            options: {
                redirectTo: window.location.origin + "/chat.html"
            }
        });

        if (error) throw error;

        return data;
    },

    async logout() {
        const client = this.getClient();

        if (!client) {
            throw new Error("Authentication service is not connected.");
        }

        const { error } = await client.auth.signOut();

        if (error) throw error;

        window.location.href = AUTH_CONFIG.loginPage;
    },

    async getSession() {
        const client = this.getClient();

        if (!client) return null;

        const { data, error } = await client.auth.getSession();

        if (error) throw error;

        return data.session;
    },

    async requireLogin() {
        const session = await this.getSession();

        if (!session) {
            window.location.href = AUTH_CONFIG.loginPage;
            return null;
        }

        return session;
    },

    async redirectIfLoggedIn() {
        const session = await this.getSession();

        if (session) {
            window.location.href = AUTH_CONFIG.chatPage;
        }
    }
};


/* =========================================
   LOGIN FORM
========================================= */

const loginForm = document.getElementById("loginForm");

if (loginForm) {

    loginForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        Auth.clearError("loginError");

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;

        const submitButton = document.getElementById("loginSubmit");

        try {

            submitButton.disabled = true;
            submitButton.textContent = "Signing in...";

            await Auth.login(email, password);

            window.location.href = AUTH_CONFIG.chatPage;

        } catch (error) {

            Auth.showError(
                "loginError",
                error.message || "Unable to sign in. Please try again."
            );

        } finally {

            submitButton.disabled = false;
            submitButton.textContent = "Sign In";

        }

    });

}


/* =========================================
   SIGNUP FORM
========================================= */

const signupForm = document.getElementById("signupForm");

if (signupForm) {

    signupForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        Auth.clearError("signupError");

        const name = document.getElementById("fullName").value.trim();
        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;
        const confirmPassword = document.getElementById("confirmPassword").value;
        const agreeTerms = document.getElementById("agreeTerms").checked;

        const submitButton = document.getElementById("signupSubmit");

        if (password.length < 8) {
            Auth.showError("signupError", "Password must be at least 8 characters.");
            return;
        }

        if (password !== confirmPassword) {
            Auth.showError("signupError", "Passwords do not match.");
            return;
        }

        if (!agreeTerms) {
            Auth.showError("signupError", "Please accept the Terms and Privacy Policy.");
            return;
        }

        try {

            submitButton.disabled = true;
            submitButton.textContent = "Creating account...";

            const result = await Auth.signup(name, email, password);

            if (!result.session) {
                Auth.showError(
                    "signupError",
                    "Account created. Please check your email to confirm your account."
                );
                return;
            }

            window.location.href = AUTH_CONFIG.chatPage;

        } catch (error) {

            Auth.showError(
                "signupError",
                error.message || "Unable to create account. Please try again."
            );

        } finally {

            submitButton.disabled = false;
            submitButton.textContent = "Create Account";

        }

    });

}


/* =========================================
   GOOGLE LOGIN / SIGNUP
========================================= */

const googleLoginButton = document.getElementById("googleLogin");
const googleSignupButton = document.getElementById("googleSignup");

[googleLoginButton, googleSignupButton].forEach((button) => {

    if (!button) return;

    button.addEventListener("click", async () => {

        try {
            await Auth.googleLogin();

        } catch (error) {

            const errorId = document.getElementById("loginError")
                ? "loginError"
                : "signupError";

            Auth.showError(
                errorId,
                error.message || "Google authentication failed."
            );

        }

    });

});


/* =========================================
   EXPORT
========================================= */

window.Auth = Auth;
