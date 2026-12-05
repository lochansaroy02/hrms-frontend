import { Button } from "@/components/ui/button";
import { photoThumbnail } from "@/lib/imagekit";
import { Loader2, Pencil, Trash2, UserRound, Users } from "lucide-react";
import Link from "next/link";



// 2. Update the props type to use the new UserData[]
type UserTableProps = {
    userData: any[]; // Renamed from personData and using the new UserData type
    isLoading: boolean;
    // Function to handle deletion. personId is required.
    onDeleteUser: (userId: string) => void; // Added a new delete handler
}

// 3. Updated Table Component
const FIELD_LABELS: Record<string, string> = {
    name: "Name",
    employeeId: "Employee ID",
    pranNo: "PRAN No",
    designation: "Designation",
    division: "Division",
    postingLocation: "Posting",
    contact: "Contact",
    address: "Address",
    hrmsId: "HRMS ID",
    father: "Father's Name",
    dob: "Date of Birth",
};

const UserTable = ({ userData, isLoading, onDeleteUser }: UserTableProps) => {
    if (isLoading) {
        return (
            <div className="flex h-48 items-center justify-center rounded-xl border border-border bg-card">
                <Loader2 className="size-6 animate-spin text-muted-foreground" />
            </div>
        );
    }

    if (!userData || userData.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-card px-6 py-14 text-center">
                <Users className="size-8 text-muted-foreground" />
                <p className="font-medium text-foreground">No employees found</p>
                <p className="text-sm text-muted-foreground">
                    Add an employee, or try a different search.
                </p>
            </div>
        );
    }

    // --- Utility Function for Delete Action ---

    // Simplified handleDelete to only handle person deletion (using onDeleteUser prop)
    const handleDelete = (userId: string) => {
        // Simple confirmation before calling the delete handler from the parent
        if (window.confirm(`Are you sure you want to delete this user record (ID: ${userId})?`)) {
            onDeleteUser(userId); // Call the delete handler passed from the parent component
        }
    }

    // Define the fields to display in the table
    // It's recommended to select a manageable subset of the 23 fields for a single view.
    // I've selected a primary set of identifying fields. You can adjust this list.
    const fieldsToDisplay: (keyof any)[] = [
        'name',
        'employeeId',
        'pranNo',
        'designation',
        'division',
        'postingLocation',
        'contact',
        'address',
        'hrmsId',
        'father',
        'dob',
    ];

    // --- Render Table ---

    return (
        <div className="overflow-x-auto rounded-xl border border-border bg-card shadow-sm">
            <table className="min-w-full divide-y divide-border">
                <thead className="bg-muted/50">
                    <tr>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted-foreground  uppercase tracking-wider whitespace-nowrap">
                            Sr No.
                        </th>
                        {/* Dynamic Headers based on selected fields */}
                        {fieldsToDisplay.map((field: any, index) => (
                            <th key={index} scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider whitespace-nowrap">
                                {FIELD_LABELS[field as string] ?? String(field)}
                            </th>
                        ))}
                        {/* Actions Header */}
                        <th scope="col" className="sticky right-0 border-l border-border bg-card px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                            Actions
                        </th>
                    </tr>
                </thead>
                <tbody className="bg-card divide-y divide-border">
                    {
                        userData.map((user: any, index: number) => {
                            // Render a single row for each user
                            return (
                                <tr key={user.id || index} className='hover:bg-muted/50 transition-colors'>
                                    {/* 1. Sr No. */}
                                    <td className="px-6 py-4 text-sm font-medium text-foreground">{index + 1}</td>

                                    {/* Data Fields */}
                                    {fieldsToDisplay.map((field: any, index) => (
                                        <td key={field} className="px-6 py-4 whitespace-normal text-sm text-foreground">
                                            {field === "name" ? (
                                                <div className="flex min-w-44 items-center gap-3">
                                                    {user.photoUrl ? (
                                                        // eslint-disable-next-line @next/next/no-img-element
                                                        <img
                                                            src={photoThumbnail(user.photoUrl, 80)}
                                                            alt=""
                                                            className="size-9 shrink-0 rounded-full border border-border object-cover"
                                                        />
                                                    ) : (
                                                        <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
                                                            <UserRound className="size-4" />
                                                        </div>
                                                    )}
                                                    <Link
                                                        href={`/users/${user.id}/edit`}
                                                        className="font-medium text-foreground underline-offset-4 hover:text-primary hover:underline"
                                                    >
                                                        {user[field]}
                                                    </Link>
                                                </div>
                                            ) : (
                                                user[field]
                                            )}
                                        </td>
                                    ))}

                                    {/* Actions: edit and delete */}
                                    <td className="sticky right-0 border-l border-border bg-card px-4 py-4 text-sm text-foreground">
                                        <div className="flex items-center gap-1">
                                            <Button variant="ghost" size="icon-sm" asChild>
                                                <Link
                                                    href={`/users/${user.id}/edit`}
                                                    aria-label={`Edit ${user.name}`}
                                                    title="Edit details"
                                                >
                                                    <Pencil />
                                                </Link>
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon-sm"
                                                onClick={() => handleDelete(user.id)}
                                                aria-label={`Delete ${user.name}`}
                                                title="Delete employee"
                                                className="text-destructive hover:text-destructive"
                                            >
                                                <Trash2 />
                                            </Button>
                                        </div>
                                    </td>
                                </tr>
                            );
                        })
                    }
                </tbody>
            </table>
        </div>
    )
}

export default UserTable