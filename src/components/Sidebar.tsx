"use client";

import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/authStore";
import { IdCard, LayoutDashboard, LucideIcon, UserPlus } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

interface NavItem {
    name: string;
    href: string;
    icon: LucideIcon;
    /** Extra path prefixes that also highlight this item. */
    alsoActiveOn?: string[];
}

const ADMIN_NAV: NavItem[] = [
    { name: "Employees", href: "/dashboard", icon: LayoutDashboard, alsoActiveOn: ["/users/"] },
    { name: "Add Employee", href: "/add-users", icon: UserPlus },
];

const EMPLOYEE_NAV: NavItem[] = [
    { name: "My Details", href: "/dashboard", icon: IdCard },
];

export const useNavItems = () => {
    const { userData } = useAuthStore();
    return userData?.role === "admin" ? ADMIN_NAV : EMPLOYEE_NAV;
};

/** Locale-prefixed paths like /en/dashboard still match /dashboard. */
const isActivePath = (pathname: string, { href, alsoActiveOn = [] }: NavItem) =>
    pathname === href ||
    pathname.endsWith(href) ||
    pathname.includes(`${href}/`) ||
    alsoActiveOn.some((prefix) => pathname.includes(prefix));

/** Desktop side navigation. */
const Sidebar = () => {
    const pathname = usePathname();
    const items = useNavItems();

    return (
        <aside className="fixed bottom-0 left-0 top-16 z-30 hidden w-60 flex-col border-r border-sidebar-border bg-sidebar md:flex">
            <nav className="flex flex-col gap-1 p-3" aria-label="Main">
                <p className="px-3 pb-2 pt-1 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Menu
                </p>
                {items.map((item) => {
                    const { name, href, icon: Icon } = item;
                    const active = isActivePath(pathname, item);
                    return (
                        <Link
                            key={href}
                            href={href}
                            aria-current={active ? "page" : undefined}
                            className={cn(
                                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                                active
                                    ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-sm"
                                    : "text-sidebar-foreground/75 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                            )}
                        >
                            <Icon className="size-4" />
                            {name}
                        </Link>
                    );
                })}
            </nav>
        </aside>
    );
};

/** Mobile navigation: a tab row under the header. */
export const MobileNav = () => {
    const pathname = usePathname();
    const items = useNavItems();

    if (items.length < 2) return null;

    return (
        <nav
            aria-label="Main"
            className="fixed inset-x-0 top-16 z-30 flex gap-1 overflow-x-auto border-b border-border bg-background/90 px-3 py-2 backdrop-blur md:hidden"
        >
            {items.map((item) => {
                const { name, href, icon: Icon } = item;
                const active = isActivePath(pathname, item);
                return (
                    <Link
                        key={href}
                        href={href}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                            "flex shrink-0 items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium",
                            active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted"
                        )}
                    >
                        <Icon className="size-4" />
                        {name}
                    </Link>
                );
            })}
        </nav>
    );
};

export default Sidebar;
