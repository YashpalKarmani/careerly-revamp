/**
 * Careerly Authentication Service (authService.js)
 * Manages Supabase Auth, local session synchronization, and user lifecycle methods.
 */

const AUTH_STORAGE_KEY = 'careerly_auth_user';
const SUPABASE_PROJECT_URL = 'https://kxmihsqihzwatuppafri.supabase.co';
const SUPABASE_ANON_PUBLIC_KEY = 'sb_publishable_UVzdsy_TgWh8lPa6QAZJ7g_A7LrcoZJ';

// Initialize Supabase Client
let authSupabaseClient = null;
if (typeof window !== 'undefined' && window.supabase && typeof window.supabase.createClient === 'function') {
    try {
        authSupabaseClient = window.supabase.createClient(SUPABASE_PROJECT_URL, SUPABASE_ANON_PUBLIC_KEY);
    } catch (err) {
        console.warn('AuthService Supabase initialization warning:', err);
    }
}

export const authService = {
    /**
     * Get client instance
     */
    getClient() {
        if (!authSupabaseClient && typeof window !== 'undefined' && window.supabase && typeof window.supabase.createClient === 'function') {
            try {
                authSupabaseClient = window.supabase.createClient(SUPABASE_PROJECT_URL, SUPABASE_ANON_PUBLIC_KEY);
            } catch (e) {
                console.warn('Auth client initialization failed:', e);
            }
        }
        return authSupabaseClient;
    },

    /**
     * Get currently authenticated stored user object
     */
    getCurrentUser() {
        try {
            const stored = localStorage.getItem(AUTH_STORAGE_KEY);
            return stored ? JSON.parse(stored) : null;
        } catch (e) {
            console.error('Error retrieving auth user from storage:', e);
            return null;
        }
    },

    /**
     * Store user object locally
     */
    setCurrentUser(user) {
        try {
            if (user) {
                localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
            } else {
                localStorage.removeItem(AUTH_STORAGE_KEY);
            }
        } catch (e) {
            console.error('Error saving auth user to storage:', e);
        }
    },

    /**
     * Log out the current user, clear session, and redirect to the homepage
     */
    async logout() {
        const client = this.getClient();

        // 1. Sign out from Supabase if client exists
        if (client) {
            try {
                await client.auth.signOut();
            } catch (error) {
                console.warn('Supabase auth sign out warning:', error);
            }
        }

        // 2. Clear local auth token and user state
        this.setCurrentUser(null);
        try {
            localStorage.removeItem(AUTH_STORAGE_KEY);
            sessionStorage.removeItem(AUTH_STORAGE_KEY);
        } catch (e) {
            console.warn('Local session storage clear warning:', e);
        }

        // 3. Show notification toast if toast system is available
        if (typeof window.showToast === 'function') {
            window.showToast('You have been logged out successfully. Redirecting to home...', 'info');
        }

        // 4. Update UI navigation state if helper is defined
        if (typeof window.updateNavigationAuthState === 'function') {
            window.updateNavigationAuthState();
        }

        // 5. Redirect the user back to the homepage
        setTimeout(() => {
            window.location.href = '/';
        }, 400);
    },

    /**
     * Check whether a user is currently logged in
     */
    isAuthenticated() {
        return this.getCurrentUser() !== null;
    },

    /**
     * Send a password reset email using Supabase Auth
     */
    async sendPasswordResetEmail(email) {
        const client = this.getClient();
        if (!client) {
            throw new Error('Supabase client not initialized');
        }
        const redirectUrl = `${window.location.origin}/pages/forgot-password.html`;
        return await client.auth.resetPasswordForEmail(email, {
            redirectTo: redirectUrl
        });
    },

    /**
     * Update the user's password once in a recovery session
     */
    async updateUserPassword(newPassword) {
        const client = this.getClient();
        if (!client) {
            throw new Error('Supabase client not initialized');
        }
        return await client.auth.updateUser({
            password: newPassword
        });
    }
};


// Expose globally for vanilla HTML onclick and DOM event bindings
if (typeof window !== 'undefined') {
    window.authService = authService;
}