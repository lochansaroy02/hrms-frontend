"use client";

// Assuming UserTable is now the modified component displaying UserData
import EmployeeProfile from "@/components/EmployeeProfile";
import UserTable from "@/components/Table";
import { useAuthStore } from "@/store/authStore";
import { usePersonStore } from "@/store/personStore";
import { Person } from "@/types/type";
import { api } from "@/utils/constatns";
import axios from "axios";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, UserPlus } from "lucide-react";
import Link from "next/link";

// Use the new UserData type structure from the previous response for better type safety
type UserData = Person & {
    // Add other fields from the User model that might be missing in the Person type
    // If Person is identical to UserData, keep it simple. Assuming 'Person'
    // in the store is the array of User objects.
};


const AdminDashboard = () => {
    // 1. Get the store data and actions
    const { getPerson, personData } = usePersonStore();

    // 2. Safely get userData and initialization status from Auth Store
    const { userData, initializeStore, isInitialized } = useAuthStore();

    // Initialize displayData with personData. It will be [] initially.
    const [displayData, setDisplayData] = useState<Person[]>(personData); // Use Person[] for consistency

    // REMOVED: All QR/Address State
    // const [addressMap, setAddressMap] = useState<Map<string, string>>(new Map());

    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");

    // REMOVED: All Date States and related formatting logic
    const [startDate, setStartDate] = useState<Date | undefined>(undefined);
    const [endDate, setEndDate] = useState<Date | undefined>(undefined);
    // const [actualStartDate, setActualStartDate] = useState<string>("");
    // const [actualEndDate, setActualEndDate] = useState<string>("");

    /**
     * Fetches the initial person data (now UserData) for the current user.
     */
    const handleGetPersonData = useCallback(async (userId: string | undefined | number) => {
        if (userId) {
            // Note: Updated userId type to string based on the User model
            // @ts-ignore (Assuming getPerson handles the fetch based on adminId)
            await getPerson(userId);
        }
        // Stop the spinner even when the admin has no users yet.
        setIsLoading(false);
    }, [getPerson]);


    // New: Initialize the Auth Store on mount
    useEffect(() => {
        initializeStore();
    }, [initializeStore]);


    // 1. Initial Load: Fetch person data once the store is initialized AND we have user data
    useEffect(() => {
        if (isInitialized && userData?.id) {
            handleGetPersonData(userData?.id);
        } else if (isInitialized && !userData?.id) {
            // If initialized but no user data (e.g., logged out), stop loading
            setIsLoading(false);
        }
    }, [isInitialized, userData?.id, handleGetPersonData]);


    // **CRITICAL FIX:** Synchronize displayData when personData is fetched and updated in the store.
    useEffect(() => {
        setDisplayData(personData);
        if (personData.length > 0) {
            setIsLoading(false); // Stop loading once personData is confirmed to be loaded
        } else if (isInitialized && !userData?.id) {
            setIsLoading(false); // Stop loading if initialized but no user/data
        }
    }, [personData, isInitialized, userData?.id]);
    // REMOVED: The formatDateString function and related useEffects for date formatting.


    /**
     * Filters the personData (UserData) based on the current search query.
     * Date filtering logic is removed.
     */
    const applyFilters = useCallback(() => {
        let filteredData = personData;

        // 1. Filter by Search Query (Name or Employee ID)
        if (searchQuery) {
            // Assuming Person/UserData has 'name' and 'employeeId' (or 'pnoNo') fields
            filteredData = filteredData.filter((item: Person) =>
                item.name.toLocaleLowerCase().includes(searchQuery.toLocaleLowerCase()) ||
                // Using pnoNo for searching, adjust if you prefer employeeId
                String(item.employeeId ?? "").includes(searchQuery)
            );
        }

        // REMOVED: Date Filtering logic

        setDisplayData(filteredData);
    }, [personData, searchQuery]);

    // Apply filters automatically when search query or formatted dates changes
    useEffect(() => {
        applyFilters();
    }, [searchQuery, applyFilters]); // Removed date dependencies


    // REMOVED: handleSearchClick (since applyFilters runs automatically)

    const handleDeleteUser = useCallback(async (userId: string) => {
        try {
            await axios.delete(`${api}/user/${userId}`);
            toast.success("User deleted.");
            if (userData?.id) {
                await getPerson(userData.id);
            }
        } catch (error) {
            console.error("Failed to delete user:", error);
            const message = axios.isAxiosError(error)
                ? error.response?.data?.message
                : undefined;
            toast.error(message || "Failed to delete user.");
        }
    }, [userData?.id, getPerson]);


    return (
        <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight text-foreground">Employees</h1>
                    <p className="text-sm text-muted-foreground">
                        {personData.length} {personData.length === 1 ? "employee" : "employees"} in your records
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <div className="relative w-full sm:w-72">
                        <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            type="search"
                            placeholder="Search name or employee ID"
                            aria-label="Search employees"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-8"
                        />
                    </div>
                    <Button asChild>
                        <Link href="/add-users">
                            <UserPlus />
                            <span className="hidden sm:inline">Add employee</span>
                        </Link>
                    </Button>
                </div>
            </div>

            <UserTable
                // personData is now the userData array
                userData={[...displayData].reverse()}
                isLoading={isLoading}
                // Pass the new delete handler to the table
                onDeleteUser={handleDeleteUser}
            />
        </div>
    );
}

/** Admins see their employees; employees see their own details. */
const Page = () => {
    const { userData } = useAuthStore();

    if (userData?.role === "user") {
        return <EmployeeProfile userId={userData.id} />;
    }
    return <AdminDashboard />;
};

export default Page;