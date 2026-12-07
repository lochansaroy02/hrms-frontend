"use client";

import { Button } from "@/components/ui/button";
import { ADMIN_GATE_KEY } from "@/store/authStore";
import { api } from "@/utils/constatns";
import axios, { AxiosError } from "axios";
import { KeyRound, Loader2, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";

/**
 * Hidden gate for the admin login page. The admin types the access code; the
 * server (POST /admin/verify-code) checks it and returns a short-lived token
 * that is kept in sessionStorage and required by the admin login request.
 */
export default function AdminCodePage() {
    const [code, setCode] = useState("");
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleSubmit = async () => {
        const value = code.trim();
        if (!value || loading) return;

        setLoading(true);
        try {
            const { data } = await axios.post<{ success: boolean; gateToken: string }>(
                `${api}/admin/verify-code`,
                { code: value }
            );
            if (!data?.success || !data.gateToken) {
                throw new Error("Invalid response");
            }
            sessionStorage.setItem(ADMIN_GATE_KEY, data.gateToken);
            toast.success("Access granted.");
            router.replace("/admin/login");
        } catch (err) {
            const axiosErr = err as AxiosError<{ message?: string }>;
            const status = axiosErr.response?.status;
            toast.error(
                status === 404
                    ? "Admin access is not configured on the server."
                    : axiosErr.response?.data?.message || "Invalid access code."
            );
            setCode("");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-primary px-4">
            <div className="w-full max-w-sm rounded-2xl bg-card p-7 shadow-2xl sm:p-9">
                <div className="mb-6 flex flex-col items-center text-center">
                    <span className="flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
                        <ShieldCheck className="size-7" />
                    </span>
                    <h1 className="mt-4 text-xl font-bold text-primary">Admin Access</h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Enter the access code to reach the admin login.
                    </p>
                </div>

                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        handleSubmit();
                    }}
                >
                    <div className="flex items-center gap-3">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                            <KeyRound className="size-4" />
                        </span>
                        <input
                            type="password"
                            aria-label="Access code"
                            placeholder="Access code"
                            autoComplete="off"
                            autoFocus
                            value={code}
                            onChange={(e) => setCode(e.target.value)}
                            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground shadow-sm outline-none transition placeholder:text-muted-foreground focus:border-primary focus:ring-3 focus:ring-primary/20"
                        />
                    </div>

                    <Button type="submit" size="lg" className="mt-6 w-full" disabled={loading || !code.trim()}>
                        {loading ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Checking...
                            </>
                        ) : (
                            "Continue"
                        )}
                    </Button>
                </form>

                <Link
                    href="/"
                    className="mt-5 block text-center text-sm text-primary hover:underline"
                >
                    ← Back to employee login
                </Link>
            </div>
        </div>
    );
}
