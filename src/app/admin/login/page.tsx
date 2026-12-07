"use client";

import LoginForm from "@/components/LoginForm";
import { ADMIN_GATE_KEY } from "@/store/authStore";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

/**
 * Admin login page. It's only reachable after the /admin/code gate, which
 * stores the short-lived gate token in sessionStorage. Without that token we
 * send the visitor back to the code page.
 */
export default function AdminLoginPage() {
    const router = useRouter();
    const [allowed, setAllowed] = useState(false);

    useEffect(() => {
        const gate = sessionStorage.getItem(ADMIN_GATE_KEY);
        if (gate) {
            setAllowed(true);
        } else {
            router.replace("/admin/code");
        }
    }, [router]);

    if (!allowed) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-primary">
                <Loader2 className="h-8 w-8 animate-spin text-primary-foreground" />
            </div>
        );
    }

    return (
        <div className="flex min-h-screen items-center justify-center bg-primary px-4 py-8">
            <div className="w-full max-w-md rounded-2xl bg-card p-6 shadow-2xl sm:p-9">
                <LoginForm role="admin" />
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
