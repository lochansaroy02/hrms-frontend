"use client";

import { Button } from "@/components/ui/button";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

/** Switches between light and dark mode. */
export function ThemeToggle() {
    const { resolvedTheme, setTheme } = useTheme();

    return (
        <Button
            variant="ghost"
            size="icon"
            aria-label="Toggle light and dark mode"
            title="Toggle light and dark mode"
            onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
        >
            {/* Icons swap with CSS so server and client markup always match. */}
            <Sun className="size-[1.15rem] dark:hidden" />
            <Moon className="hidden size-[1.15rem] dark:block" />
        </Button>
    );
}
