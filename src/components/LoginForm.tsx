"use client";

import { cn } from "@/lib/utils";
import { AUTH_TOKEN_KEY, Role, useAuthStore } from "@/store/authStore";
import { api } from "@/utils/constatns";
import axios from "axios";
import { Asterisk, Eye, EyeOff, Loader2, Mail, Puzzle, RefreshCw, UserRound, Volume2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Button } from "./ui/button";

/** An input with a round icon chip on its left, like the reference design. */
const IconField = ({
    icon,
    children,
}: {
    icon: React.ReactNode;
    children: React.ReactNode;
}) => (
    <div className="flex items-center gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary shadow-sm dark:bg-primary/25">
            {icon}
        </span>
        <div className="relative flex-1">{children}</div>
    </div>
);

const inputClass =
    "h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground shadow-sm outline-none transition placeholder:text-muted-foreground focus:border-primary focus:ring-3 focus:ring-primary/20";

const ROLE_OPTIONS: { value: Role; label: string }[] = [
    { value: "admin", label: "Admin" },
    { value: "user", label: "Employee" },
];

const LoginForm = () => {
    const [role, setRole] = useState<Role>("admin");
    const [identifier, setIdentifier] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [isCheckingAuth, setIsCheckingAuth] = useState(true);

    // Captcha from GET /captcha: an image plus a single-use token.
    const [captcha, setCaptcha] = useState<{ token: string; svg: string } | null>(null);
    const [captchaAnswer, setCaptchaAnswer] = useState("");
    const [captchaLoading, setCaptchaLoading] = useState(false);
    const [speaking, setSpeaking] = useState(false);

    const { isLoading, login } = useAuthStore();
    const router = useRouter();

    const identifierLabel = role === "admin" ? "Admin Email" : "HRMS ID";

    useEffect(() => {
        const token = localStorage.getItem(AUTH_TOKEN_KEY);

        if (token) {
            router.replace("/dashboard");
        } else {
            setIsCheckingAuth(false);
        }
    }, [router]);

    const loadCaptcha = useCallback(async () => {
        setCaptchaLoading(true);
        setCaptchaAnswer("");
        try {
            const { data } = await axios.get<{ token: string; svg: string }>(`${api}/captcha`);
            setCaptcha(data);
        } catch {
            setCaptcha(null);
            toast.error("Could not load the captcha. Please refresh it.");
        } finally {
            setCaptchaLoading(false);
        }
    }, []);

    useEffect(() => {
        if (!isCheckingAuth) loadCaptcha();
    }, [isCheckingAuth, loadCaptcha]);

    // Reads the captcha characters aloud, one at a time.
    const speakCaptcha = async () => {
        if (!captcha || speaking) return;
        if (typeof window === "undefined" || !("speechSynthesis" in window)) {
            toast.error("Audio is not supported in this browser.");
            return;
        }
        setSpeaking(true);
        try {
            const { data } = await axios.post<{ text: string }>(`${api}/captcha/audio`, {
                token: captcha.token,
            });
            const spelled = data.text
                .split("")
                .map((ch) => (/[a-z]/i.test(ch) ? `${ch === ch.toUpperCase() ? "capital" : "small"} ${ch}` : ch))
                .join(", ");
            const utterance = new SpeechSynthesisUtterance(spelled);
            utterance.rate = 0.7;
            utterance.lang = "en-IN";
            utterance.onend = utterance.onerror = () => setSpeaking(false);
            window.speechSynthesis.cancel();
            window.speechSynthesis.speak(utterance);
        } catch {
            setSpeaking(false);
            toast.error("Captcha expired. Please refresh it.");
        }
    };

    const handleLogin = async () => {
        if (isLoading) return;

        const id = identifier.trim();
        if (!id || !password) {
            toast.error(`${identifierLabel} and password are required.`);
            return;
        }
        if (!captcha || !captchaAnswer.trim()) {
            toast.error("Please enter the captcha.");
            return;
        }

        const captchaFields = { captchaToken: captcha.token, captcha: captchaAnswer.trim() };
        const success = await login(
            role === "admin"
                ? { role, email: id, password, ...captchaFields }
                : { role, hrmsId: id, password, ...captchaFields }
        );

        if (success) {
            toast.success("Login successful!");
            router.replace("/dashboard");
        } else {
            const error = useAuthStore.getState().error;
            toast.error(error || "Login failed. Please check your credentials.");
            // Each captcha works once, so show a new one after a failed try.
            loadCaptcha();
        }
    };

    if (isCheckingAuth) {
        return (
            <div className="flex h-72 items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <form
            className="w-full"
            onSubmit={(e) => {
                e.preventDefault();
                handleLogin();
            }}
        >
            <div className="mb-6 text-center">
                <h1 className="text-2xl font-bold text-primary">Login</h1>
                <p className="mt-1 text-xs font-semibold text-foreground">Login to your Account</p>
            </div>

            <div
                role="tablist"
                aria-label="Login as"
                className="mb-6 grid grid-cols-2 rounded-lg bg-muted p-1"
            >
                {ROLE_OPTIONS.map((option) => (
                    <button
                        key={option.value}
                        type="button"
                        role="tab"
                        aria-selected={role === option.value}
                        onClick={() => {
                            setRole(option.value);
                            setIdentifier("");
                        }}
                        className={cn(
                            "rounded-md py-1.5 text-sm font-medium transition-colors",
                            role === option.value
                                ? "bg-primary text-primary-foreground shadow-sm"
                                : "text-muted-foreground hover:text-foreground"
                        )}
                    >
                        {option.label}
                    </button>
                ))}
            </div>

            <div className="flex flex-col gap-4">
                <IconField
                    icon={role === "admin" ? <Mail className="size-4" /> : <UserRound className="size-4" />}
                >
                    <input
                        type={role === "admin" ? "email" : "text"}
                        aria-label={identifierLabel}
                        placeholder={identifierLabel}
                        autoComplete="username"
                        value={identifier}
                        onChange={(e) => setIdentifier(e.target.value)}
                        className={inputClass}
                    />
                </IconField>

                <IconField icon={<Asterisk className="size-4" />}>
                    <input
                        type={showPassword ? "text" : "password"}
                        aria-label="Password"
                        placeholder="Password"
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className={cn(inputClass, "pr-10")}
                    />
                    <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-primary hover:text-primary/80"
                    >
                        {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </button>
                </IconField>

                {/* Captcha image with listen and refresh buttons, lined up with the inputs. */}
                <div className="flex items-center justify-end gap-2 pl-12">
                    <div className="flex h-12 min-w-0 flex-1 items-center justify-center overflow-hidden rounded-md bg-white ring-1 ring-border sm:max-w-[150px] sm:flex-none">
                        {captcha && !captchaLoading ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                                src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(captcha.svg)}`}
                                alt="Captcha image. Use the listen button to hear it."
                                className="h-full w-auto max-w-full select-none"
                                draggable={false}
                            />
                        ) : (
                            <Loader2 className="size-5 animate-spin text-primary" />
                        )}
                    </div>
                    <button
                        type="button"
                        onClick={speakCaptcha}
                        disabled={!captcha || captchaLoading}
                        aria-label="Listen to the captcha"
                        className={cn(
                            "flex size-10 shrink-0 items-center justify-center rounded-md border border-primary text-primary transition hover:bg-primary/10 disabled:opacity-50",
                            speaking && "bg-primary/10"
                        )}
                    >
                        <Volume2 className="size-4" />
                    </button>
                    <button
                        type="button"
                        onClick={loadCaptcha}
                        disabled={captchaLoading}
                        aria-label="Get a new captcha"
                        className="flex size-10 shrink-0 items-center justify-center rounded-md border border-border text-primary shadow-sm transition hover:bg-primary/10 disabled:opacity-50"
                    >
                        <RefreshCw className={cn("size-4", captchaLoading && "animate-spin")} />
                    </button>
                </div>

                <IconField icon={<Puzzle className="size-4" />}>
                    <input
                        type="text"
                        aria-label="Captcha"
                        placeholder="captcha"
                        autoComplete="off"
                        autoCapitalize="off"
                        autoCorrect="off"
                        spellCheck={false}
                        maxLength={6}
                        value={captchaAnswer}
                        onChange={(e) => setCaptchaAnswer(e.target.value)}
                        className={inputClass}
                    />
                </IconField>
            </div>

            <Button
                type="submit"
                size="lg"
                className="mx-auto mt-6 flex w-auto px-8 lg:w-full"
                disabled={isLoading || !identifier.trim() || !password || !captchaAnswer.trim() || !captcha}
            >
                {isLoading ? (
                    <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Logging In...
                    </>
                ) : (
                    "Login"
                )}
            </Button>
        </form>
    );
};

export default LoginForm;
