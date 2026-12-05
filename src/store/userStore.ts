import { api } from '@/utils/constatns';
import axios from 'axios';
import toast from 'react-hot-toast';
import { create } from 'zustand';

// --- Type Definitions (Updated to include Family Member type) ---

// Exported type for use in the component
export interface FamilyMemberInput {
    name: string;
    aadhaar: string;
    relation: string;
    dob: string;
    isNominee: boolean,
    age: number; // Must be a number now (converted in component)
    dependecy: string;
}

// Full input type matching all fields in the Prisma schema creation process
interface UserDataInput {
    // Core Identification & Auth
    employeeId: string;
    name: string;
    password: string;

    // Railway IDs
    pranNo: string;
    hrmsId: string;

    // Personal Details
    father: string;
    dob: string;
    contact: string;
    address: string;
    nationality: string;
    maritalStatus: string;
    height: string;
    weight: string;
    religion: string;
    community: string;
    bloodGroup: string;
    identification: string;
    madicalStatus: string;
    aadharNumber: string;

    // Railway Job Details
    designation: string;
    division: string;
    postingLocation: string;
    gradePay: string;
    group: string;
    railwayZone: string;
    dateOfIssueLater: string;

    // Family Members (Optional)
    familyMembers?: FamilyMemberInput[];
}

type CreateUserInput = UserDataInput;

interface UserProps {
    userData: any,
    setUserData: (personData: any) => void
    getPerson: (adminId: string | undefined) => Promise<any>
    createUser: (data: CreateUserInput, adminId: string | undefined) => Promise<void>
}



export const useUserStore = create<UserProps>((set) => ({
    userData: [],

    setUserData: (data: any) => {
        set({
            userData: data
        })
    },

    getPerson: async (adminId: string | undefined) => {
        if (!adminId) {
            console.error("Admin ID is undefined for getPerson");
            return null;
        }
        try {
            const response = await axios.get(`${api}/admin/get-users/${adminId}`)
            set({
                userData: response.data.data
            })
            return response.data.data;
        } catch (error) {
            console.error("Error fetching persons:", error);
            toast.error("Error fetching users");
            return null;
        }
    },

    createUser: async (inputData: CreateUserInput, adminId: string | undefined) => {
        if (!adminId) {
            toast.error("Admin ID is missing");
            return;
        }

        // The body now correctly includes 'familyMembers' if it was added on the frontend.
        const body = inputData;

        try {
            const response = await axios.post(
                `${process.env.NEXT_PUBLIC_BASE_URL}/auth/signup/${adminId}`,
                body
            );

            if (response.status === 201) {
                toast.success("Employee user created successfully!");
            } else {
                toast.success("Employee creation request sent successfully.");
            }

        } catch (error) {
            console.error("Employee creation error:", error);

            const errorMessage = axios.isAxiosError(error) && error.response
                ? error.response.data.message || error.response.data.error || 'Failed to create user. Check console.'
                : 'An unexpected error occurred during user creation.';

            toast.error(errorMessage);
        }
    }
}));