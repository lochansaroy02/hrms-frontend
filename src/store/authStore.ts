
import { api } from "@/utils/constatns";
import axios, { AxiosError } from "axios";
import { create } from "zustand";

export type Role = "admin" | "user";

// Admins log in with email (POST /admin/login),
// employees with their HRMS ID (POST /auth/login).
// Both endpoints also need a solved captcha (GET /captcha gives the token).
interface CaptchaAnswer {
    captchaToken: string;
    captcha: string;
}

export type LoginPayload =
    | ({ role: "admin"; email: string; password: string; gateToken?: string } & CaptchaAnswer)
    | ({ role: "user"; hrmsId: string; password: string } & CaptchaAnswer);

// Matches the tokenPayload returned by either login endpoint
export interface UserData {
    id: string;
    role: Role;
    name: string;
    email?: string;       // admins
    employeeId?: string;  // employees
}

interface LoginResponse {
    success: boolean;
    token: string;
    tokenPayload: UserData;
    message: string;
}

interface AuthState {
    token: string | null;
    userData: UserData | null;
    isLoading: boolean;
    isLoggedIn: boolean;
    error: string | null;
    isInitialized: boolean;
}

interface AuthActions {
    login: (payload: LoginPayload) => Promise<boolean>;
    logout: () => void;
    initializeStore: () => void;
}

type AuthStore = AuthState & AuthActions;

export const AUTH_TOKEN_KEY = "authToken";
// Short-lived "admin-gate" token from /admin/code; unlocks the admin login.
export const ADMIN_GATE_KEY = "hrmsAdminGate";
export const USER_DATA_KEY = "userData";

export const useAuthStore = create<AuthStore>((set, get) => ({
    token: null,
    userData: null,
    isLoading: false,
    isLoggedIn: false,
    error: null,
    isInitialized: false,

    // Restore authentication from localStorage
    initializeStore: () => {
        if (typeof window === "undefined" || get().isInitialized) {
            return;
        }

        const token = localStorage.getItem(AUTH_TOKEN_KEY);
        const userDataString = localStorage.getItem(USER_DATA_KEY);

        let userData: UserData | null = null;

        if (userDataString) {
            try {
                userData = JSON.parse(userDataString) as UserData;
            } catch {
                console.error("Invalid user data in localStorage");
            }
        }

        // Sessions saved before roles existed are discarded.
        if (token && userData && (userData.role === "admin" || userData.role === "user")) {
            set({
                token,
                userData,
                isLoggedIn: true,
                isInitialized: true,
                isLoading: false,
                error: null,
            });
        } else {
            // Remove incomplete authentication data
            localStorage.removeItem(AUTH_TOKEN_KEY);
            localStorage.removeItem(USER_DATA_KEY);

            set({
                token: null,
                userData: null,
                isLoggedIn: false,
                isInitialized: true,
                isLoading: false,
            });
        }
    },

    login: async (payload: LoginPayload): Promise<boolean> => {
        set({ isLoading: true, error: null });

        try {
            const response = payload.role === "admin"
                ? await axios.post<LoginResponse>(`${api}/admin/login`, {
                    email: payload.email,
                    password: payload.password,
                    captchaToken: payload.captchaToken,
                    captcha: payload.captcha,
                }, {
                    headers: payload.gateToken ? { "X-Admin-Gate": payload.gateToken } : undefined,
                })
                : await axios.post<LoginResponse>(`${api}/auth/login`, {
                    hrmsId: payload.hrmsId,
                    password: payload.password,
                    captchaToken: payload.captchaToken,
                    captcha: payload.captcha,
                });

            const { success, token, tokenPayload } = response.data;

            if (!success || !token || !tokenPayload) {
                throw new Error("Invalid login response from server.");
            }

            // Persist authentication data
            if (typeof window !== "undefined") {
                localStorage.setItem(AUTH_TOKEN_KEY, token);
                localStorage.setItem(
                    USER_DATA_KEY,
                    JSON.stringify(tokenPayload)
                );
            }

            // Update Zustand state
            set({
                token,
                userData: tokenPayload,
                isLoading: false,
                isLoggedIn: true,
                isInitialized: true,
                error: null,
            });

            return true;
        } catch (err) {
            const axiosError = err as AxiosError<{ message?: string }>;

            const errorMessage =
                axiosError.response?.data?.message ||
                (err instanceof Error
                    ? err.message
                    : "Login failed. Please try again.");

            if (typeof window !== "undefined") {
                localStorage.removeItem(AUTH_TOKEN_KEY);
                localStorage.removeItem(USER_DATA_KEY);
            }

            set({
                token: null,
                userData: null,
                isLoading: false,
                isLoggedIn: false,
                isInitialized: true,
                error: errorMessage,
            });

            return false;
        }
    },

    // Clear authentication
    logout: () => {
        if (typeof window !== "undefined") {
            localStorage.removeItem(AUTH_TOKEN_KEY);
            localStorage.removeItem(USER_DATA_KEY);
        }

        set({
            token: null,
            userData: null,
            error: null,
            isLoading: false,
            isLoggedIn: false,
            isInitialized: true,
        });
    },
}));

// Send the token with every API request, and log out when the backend
// rejects it (expired or invalid).
axios.interceptors.request.use((config) => {
    const token = useAuthStore.getState().token
        ?? (typeof window !== "undefined" ? localStorage.getItem(AUTH_TOKEN_KEY) : null);
    if (token && config.url?.startsWith(api ?? "")) {
        config.headers.set("Authorization", `Bearer ${token}`);
    }
    return config;
});

axios.interceptors.response.use(
    (response) => response,
    (error: AxiosError) => {
        const url = error.config?.url ?? "";
        const isLoginRequest = url.endsWith("/admin/login") || url.endsWith("/auth/login");
        if (error.response?.status === 401 && !isLoginRequest) {
            useAuthStore.getState().logout();
            if (typeof window !== "undefined") {
                window.location.href = "/";
            }
        }
        return Promise.reject(error);
    }
);
