export interface Person {
    id: string;
    name: string;
    employeeId: string;
    hrmsId: string;
    adminId: string;
    photoUrl?: string | null;
    [key: string]: unknown;
}
