"use client";

import { Brand } from "@/components/Brand";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/store/authStore";
import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";

const initialsOf = (name = "") =>
    name
        .split(" ")
        .filter(Boolean)
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();

const Header = () => {
    const { logout, userData } = useAuthStore();
    const router = useRouter();
    const isAdmin = userData?.role === "admin";

    return (
        <header className="fixed inset-x-0 top-0 z-40 h-16 border-b border-border bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/70">
            <div className="flex h-full items-center justify-between gap-4 px-4 md:px-6">
                <Brand />

                <div className="flex items-center gap-1 sm:gap-2">
                    <ThemeToggle />

                    <div className="mx-1 hidden h-6 w-px bg-border sm:block" />

                    {userData && (
                        <div className="flex items-center gap-2.5 py-1 pl-1 sm:pr-2">
                            <div
                                aria-hidden
                                className="flex size-8 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground"
                            >
                                {initialsOf(userData.name)}
                            </div>
                            <div className="hidden leading-tight sm:block">
                                <p className="text-sm font-medium text-foreground">{userData.name}</p>
                                <p className="text-xs text-muted-foreground">
                                    {isAdmin
                                        ? userData.email ?? "Administrator"
                                        : `Employee · ${userData.employeeId ?? ""}`}
                                </p>
                            </div>
                        </div>
                    )}

                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                            logout();
                            router.replace("/");
                        }}
                        aria-label="Log out"
                    >
                        <LogOut />
                        <span className="hidden sm:inline">Log out</span>
                    </Button>
                </div>
            </div>
        </header>
    );
};

export default Header;
