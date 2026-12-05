"use client";

import Header from "@/components/Header";
import Sidebar, { MobileNav, useNavItems } from "@/components/Sidebar";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/authStore";
import { Loader2 } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

export default function BodyLayout({ children }: { children: React.ReactNode }) {
    const { isInitialized, isLoggedIn, userData, initializeStore } = useAuthStore();
    const router = useRouter();
    const pathname = usePathname();
    // Pages only admins may open.
    const isAdminOnlyPage = pathname.includes("/add-users") || pathname.includes("/users/");
    const isBlocked = isAdminOnlyPage && userData?.role !== "admin";
    const hasMobileNav = useNavItems().length > 1;

    useEffect(() => {
        initializeStore();
    }, [initializeStore]);

    useEffect(() => {
        if (isInitialized && !isLoggedIn) {
            router.replace("/");
        } else if (isInitialized && isBlocked) {
            router.replace("/dashboard");
        }
    }, [isInitialized, isLoggedIn, isBlocked, router]);

    // Don't render protected pages until we know who is logged in.
    if (!isInitialized || !isLoggedIn || isBlocked) {
        return (
            <div className="flex h-screen items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        );
    }

    return (
        <div className="min-h-screen">
            <Header />
            <Sidebar />
            <MobileNav />
            <main
                className={cn(
                    "pt-16 md:pl-60",
                    hasMobileNav && "pt-[6.75rem] md:pt-16"
                )}
            >
                <div className="mx-auto w-full max-w-7xl p-4 md:p-6">{children}</div>
            </main>
        </div>
    );
}
