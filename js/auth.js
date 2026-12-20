
/* =========================================
   PIE.AI — AUTHENTICATION SYSTEM
   File: js/auth.js
========================================= */

"use strict";

const Auth = {

    client() {
        return window.supabaseClient || null;
    },

    showError(id, message) {
        const element = document.getElementById(id);
        if (!element) return;

        element.textContent = message;
        element.classList.add("show");
    },

    clearError(id) {
        const element = document.getElementById(id);
        if (!element) return;

        element.textContent = "";
        element.classList.remove("show");
    },

    async signup(name, email, password) {
        const client = this.client();

        if (!client) {
            throw new Error("Supabase is not configured. Please try again later.");
        }

        const { data, error } = await client.auth.signUp({
            email,
            password,
            options: {
                data: {
                    full_name: name
                },
                emailRedirectTo: window.location.origin + "/login.html"
            }
        });

        if (error) throw error;

        return data;
    },

    async login(email, password) {
        const client = this.client();

        if (!client) {
            throw new Error("Supabase is not configured. Please try again later.");
        }

        const { data, error } = await client.auth.signInWithPassword({
            email,
            password
        });

        if (error) throw error;

        return data;
    },

    async googleLogin() {
        const client = this.client();

        if (!client) {
            throw new Error("Supabase is not configured.");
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
        const client = this.client();

        if (!client) {
            throw new Error("Authentication service is unavailable.");
        }

        const { error } = await client.auth.signOut();

        if (error) throw error;

        window.location.href = "login.html";
    },

    async getSession() {
        const client = this.client();

        if (!client) return null;

        const { data, error } = await client.auth.getSession();

        if (error) throw error;

        return data.session;
    },

    async requireLogin() {
        const session = await this.getSession();

        if (!session) {
            window.location.replace("login.html");
            return null;
        }

        return session;
    },

    async redirectIfLoggedIn() {
        const session = await this.getSession();

        if (session) {
            window.location.replace("chat.html");
        }
    }
};


/* =========================================
   LOGIN FORM
========================================= */

const loginForm = document.getElementById("loginForm");

if (loginForm) {

    Auth.redirectIfLoggedIn().catch(console.error);

    loginForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        Auth.clearError("loginError");

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;
        const button = document.getElementById("loginSubmit");

        if (!email || !password) {
            Auth.showError("loginError", "Please enter your email and password.");
            return;
        }

        try {
            button.disabled = true;
            button.textContent = "Signing in...";

            await Auth.login(email, password);

            window.location.replace("chat.html");

        } catch (error) {
            Auth.showError(
                "loginError",
                error.message || "Login failed. Please try again."
            );
        } finally {
            button.disabled = false;
            button.textContent = "Sign In";
        }

    });
}


/* =========================================
   SIGNUP FORM
========================================= */

const signupForm = document.getElementById("signupForm");

if (signupForm) {

    Auth.redirectIfLoggedIn().catch(console.error);

    signupForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        Auth.clearError("signupError");

        const name = document.getElementById("fullName").value.trim();
        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;
        const confirmPassword = document.getElementById("confirmPassword").value;
        const terms = document.getElementById("agreeTerms").checked;

        const button = document.getElementById("signupSubmit");

        if (!name || !email || !password || !confirmPassword) {
            Auth.showError("signupError", "Please fill in all fields.");
            return;
        }

        if (password.length < 8) {
            Auth.showError("signupError", "Password must be at least 8 characters.");
            return;
        }

        if (password !== confirmPassword) {
            Auth.showError("signupError", "Passwords do not match.");
            return;
        }

        if (!terms) {
            Auth.showError("signupError", "Please accept the Terms and Privacy Policy.");
            return;
        }

        try {
            button.disabled = true;
            button.textContent = "Creating account...";

            const result = await Auth.signup(name, email, password);

            if (!result.session) {
                Auth.showError(
                    "signupError",
                    "Account created! Please check your email to confirm your account before signing in."
                );
                return;
            }

            window.location.replace("chat.html");

        } catch (error) {
            Auth.showError(
                "signupError",
                error.message || "Unable to create account."
            );
        } finally {
            button.disabled = false;
            button.textContent = "Create Account";
        }

    });
}


/* =========================================
   GOOGLE AUTHENTICATION
========================================= */

const googleButtons = [
    document.getElementById("googleLogin"),
    document.getElementById("googleSignup")
];

googleButtons.forEach((button) => {

    if (!button) return;

    button.addEventListener("click", async () => {

        const errorId = document.getElementById("loginError")
            ? "loginError"
            : "signupError";

        Auth.clearError(errorId);

        try {
            button.disabled = true;
            await Auth.googleLogin();

        } catch (error) {
            Auth.showError(
                errorId,
                error.message || "Google login failed."
            );

            button.disabled = false;
        }

    });

});


/* =========================================
   GLOBAL ACCESS
========================================= */

window.Auth = Auth;
