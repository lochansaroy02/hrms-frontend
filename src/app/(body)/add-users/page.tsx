"use client";

import { PhotoUpload } from "@/components/PhotoUpload";
import { Button } from "@/components/ui/button";
import DropDown from "@/components/ui/DropDown";
import InputComponent from "@/components/ui/InputComponent";
import { USER_DATA_KEY } from "@/store/authStore";
import { FamilyMemberInput, useUserStore } from "@/store/userStore"; // Import FamilyMemberInput
import { Trash2 } from "lucide-react"; // Using lucide icon for delete
import { useState } from "react";

// --- Interface for Full Single User Data (Matches Backend Expectation) ---
// Kept for reference, but the core states manage these fields.

const CreateUsersPage = () => {
    // --- State for ALL User Fields (from previous iteration) ---
    // Employee photo (ImageKit URL)
    const [photoUrl, setPhotoUrl] = useState<string>("")
    const [isUploadingPhoto, setIsUploadingPhoto] = useState(false)
    const [name, setName] = useState<string>("")
    const [employeeId, setEmployeeId] = useState<string>("")
    const [password, setPassword] = useState<string>("")
    const [pranNo, setPranNo] = useState<string>("")
    const [hrmsId, setHrmsId] = useState<string>("")
    const [father, setFather] = useState<string>("")
    const [dob, setDob] = useState<string>("")
    const [contact, setContact] = useState<string>("")
    const [address, setAddress] = useState<string>("")
    const [nationality, setNationality] = useState<string>("")
    const [maritalStatus, setMaritalStatus] = useState<string>("")
    const [height, setHeight] = useState<string>("")
    const [weight, setWeight] = useState<string>("")
    const [religion, setReligion] = useState<string>("")
    const [community, setCommunity] = useState<string>("")
    const [bloodGroup, setBloodGroup] = useState<string>("")
    const [identification, setIdentification] = useState<string>("")
    const [madicalStatus, setMadicalStatus] = useState<string>("")
    const [aadharNumber, setAadharNumber] = useState<string>("")
    const [designation, setDesignation] = useState<string>("")
    const [division, setDivision] = useState<string>("")
    const [postingLocation, setPostingLocation] = useState<string>("")
    const [gradePay, setGradePay] = useState<string>("")
    const [group, setGroup] = useState<string>("")
    const [railwayZone, setRailwayZone] = useState<string>("")
    const [dateOfIssueLater, setDateOfIssueLater] = useState<string>("")

    // --- NEW: State for Bank Details ---
    const [accountNo, setAccountNo] = useState<string>("")
    const [bankName, setBankName] = useState<string>("")
    const [ifsc, setIfsc] = useState<string>("")
    const [cif, setCif] = useState<string>("")
    const [bankAddress, setBankAddress] = useState<string>("")
    // -----------------------------------

    // --- State for Family Members ---
    const [familyMembers, setFamilyMembers] = useState<FamilyMemberInput[]>([]);
    const [currentMemberName, setCurrentMemberName] = useState<string>("");
    const [currentMemberAadhaar, setCurrentMemberAadhaar] = useState<string>("");
    const [currentMemberRelation, setCurrentMemberRelation] = useState<string>("");
    const [currentMemberDob, setCurrentMemberDob] = useState<string>("");
    const [isNominee, setIsNominee] = useState(false)
    const [currentMemberAge, setCurrentMemberAge] = useState<string>(""); // Keep as string for input
    const [currentMemberDependecy, setCurrentMemberDependecy] = useState<string>("");

    const { createUser } = useUserStore()

    // --- Helper to get Admin ID (Unchanged) ---
    const getAdminId = (): string | undefined => {
        const admin = localStorage.getItem(USER_DATA_KEY)
        if (!admin) return undefined
        try {
            const parsedData = JSON.parse(admin)
            return parsedData?.id
        } catch (e) {
            console.error("Failed to parse admin data from localStorage:", e)
            return undefined
        }
    }

    // --- Family Member Management Logic (Unchanged) ---
    const handleAddFamilyMember = () => {
        if (!currentMemberName || !currentMemberAadhaar || !currentMemberRelation || !currentMemberDob || !currentMemberAge || !currentMemberDependecy) {
            alert("Please fill all fields for the family member.");
            return;
        }

        const newMember: FamilyMemberInput = {
            name: currentMemberName,
            isNominee: isNominee,
            aadhaar: currentMemberAadhaar,
            relation: currentMemberRelation,
            dob: currentMemberDob,
            age: parseInt(currentMemberAge, 10), // Convert to number here
            dependecy: currentMemberDependecy,
        };

        if (isNaN(newMember.age)) {
            alert("Age must be a valid number.");
            return;
        }

        setFamilyMembers(prev => [...prev, newMember]);

        // Clear member form fields
        setCurrentMemberName("");
        setCurrentMemberAadhaar("");
        setCurrentMemberRelation("");
        setCurrentMemberDob("");
        setCurrentMemberAge("");
        setCurrentMemberDependecy("");
    };

    const handleRemoveFamilyMember = (index: number) => {
        setFamilyMembers(prev => prev.filter((_, i) => i !== index));
    };

    // --- Single User Creation Handler (Modified) ---
    const handleGenerate = async () => {
        if (isUploadingPhoto) {
            alert("Please wait for the photo to finish uploading.");
            return;
        }
        try {
            const adminId = getAdminId()
            if (!adminId) {
                alert("Admin ID not found. Cannot create user.")
                return
            }

            // Simple check for required fields 
            if (!employeeId || !name || !password || !father || !dob || !contact || !division || !postingLocation || !aadharNumber) {
                alert("Please fill all critical fields (Name, Employee ID, Password, Father, DOB, Contact, Aadhar, Division, Posting Location).");
                return;
            }

            // Construct data payload with ALL fields + NEW bank details
            const sentData = {
                employeeId, name, password,
                pranNo, hrmsId,
                father, dob, contact, address, nationality, maritalStatus,
                height, weight, religion, community, bloodGroup,
                identification, madicalStatus, aadharNumber,
                designation, division, postingLocation, gradePay, group,
                railwayZone, dateOfIssueLater,
                // Include familyMembers array
                familyMembers: familyMembers.length > 0 ? familyMembers : undefined,
                // --- NEW: Include Bank Details ---
                accountNo, bankName, ifsc, cif, bankAddress,
                // Employee photo uploaded to ImageKit
                photoUrl: photoUrl || undefined,
                // ---------------------------------
            }

            // Call the store action
            await createUser(sentData as any, adminId) // Cast to 'any' to avoid overly complex type checking here

            // Clear form fields on success (omitted for brevity, but recommended in production)
            // setName(""); // etc...

        } catch (error) {
            console.error(error)
        }
    }

    // --- Dropdown Logic (Unchanged) ---
    const divisionOptions = [
        { label: "Select Division", value: "" },
        { label: "Delhi Division", value: "delhi" },
        { label: "Ambala Division", value: "ambala" },
        { label: "Ferozpur Division", value: "ferozpur" },
    ]
    const delhiPsOptions = [{ label: "Select Posting Location", value: "" }, { label: "NDLS", value: "ndls" }, { label: "ANVT", value: "anvt" }]
    const ambalaPSoptions = [{ label: "Select Posting Location", value: "" }, { label: "Ambala Cantt", value: "umb" }, { label: "Patiala", value: "pta" }]

    const handleDivisionSelect = (newDivision: string) => {
        setDivision(newDivision);
        setPostingLocation("");
    }

    const getPostingLocationOptions = () => {
        switch (division) {
            case "delhi": return delhiPsOptions;
            case "ambala": return ambalaPSoptions;
            default: return [{ label: "Select Division first", value: "" }];
        }
    }

    const maritalStatusOptions = [
        { label: "Select Status", value: "" },
        { label: "Single", value: "single" },
        { label: "Married", value: "married" },
        { label: "Divorced", value: "divorced" },
    ]

    const dependencyOptions = [
        { label: "Select Dependency", value: "" },
        { label: "Dependent", value: "Dependent" },
        { label: "Not Dependent", value: "Not Dependent" },
    ]
    // --- End Dropdown Logic ---


    return (
        <div className="flex flex-col gap-6">
            <div>
                <h1 className="text-2xl font-semibold tracking-tight text-foreground">Add employee</h1>
                <p className="text-sm text-muted-foreground">
                    Create an employee record and their login details.
                </p>
            </div>

            <div className="w-full max-w-4xl">
                <div className="bg-card shadow-sm border border-border p-8 rounded-xl grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">

                    {/* SECTION A: Core Credentials & IDs */}
                    <h2 className="md:col-span-2 text-xl font-semibold border-b pb-2 mb-4 text-foreground">A. Core Credentials & IDs</h2>
                    <div className="md:col-span-2 mb-2">
                        <p className="mb-2 text-sm font-medium text-foreground">Employee photo</p>
                        <PhotoUpload
                            value={photoUrl}
                            onChange={setPhotoUrl}
                            onUploadingChange={setIsUploadingPhoto}
                        />
                    </div>
                    <InputComponent label="Employee ID (Unique)" value={employeeId} setInput={setEmployeeId} type="text" />
                    <InputComponent label="Password" value={password} setInput={setPassword} type="password" />
                    <InputComponent label="Full Name" value={name} setInput={setName} />
                    <InputComponent label="Pran No" value={pranNo} setInput={setPranNo} type="text" />
                    <InputComponent label="HRMS ID" value={hrmsId} setInput={setHrmsId} type="text" />
                    <InputComponent label="Aadhar Number" value={aadharNumber} setInput={setAadharNumber} type="text" />

                    {/* SECTION B: Personal & Health Details */}
                    <h2 className="md:col-span-2 text-xl font-semibold border-b pb-2 mt-6 mb-4 text-foreground">B. Personal & Health Details</h2>
                    <InputComponent label="Father's Name" value={father} setInput={setFather} />
                    <InputComponent label="Date of Birth" value={dob} setInput={setDob} type="date" />
                    <InputComponent label="Contact Number" value={contact} setInput={setContact} type="tel" />
                    <InputComponent label="Address" value={address} setInput={setAddress} />
                    <InputComponent label="Nationality" value={nationality} setInput={setNationality} />
                    <DropDown label="Marital Status" options={maritalStatusOptions} selectedValue={maritalStatus} handleSelect={setMaritalStatus} />
                    <InputComponent label="Height (e.g., 5.9)" value={height} setInput={setHeight} type="text" />
                    <InputComponent label="Weight (kg)" value={weight} setInput={setWeight} type="text" />
                    <InputComponent label="Religion" value={religion} setInput={setReligion} />
                    <InputComponent label="Community" value={community} setInput={setCommunity} />
                    <InputComponent label="Blood Group" value={bloodGroup} setInput={setBloodGroup} />
                    <InputComponent label="Identification Mark" value={identification} setInput={setIdentification} />
                    <InputComponent label="Medical Status" value={madicalStatus} setInput={setMadicalStatus} />


                    {/* SECTION C: Job & Posting Details */}
                    <h2 className="md:col-span-2 text-xl font-semibold border-b pb-2 mt-6 mb-4 text-foreground">C. Job & Posting Details</h2>
                    <InputComponent label="Designation" value={designation} setInput={setDesignation} />
                    <InputComponent label="Grade Pay" value={gradePay} setInput={setGradePay} type="text" />
                    <InputComponent label="Group" value={group} setInput={setGroup} />
                    <InputComponent label="Railway Zone" value={railwayZone} setInput={setRailwayZone} />
                    <InputComponent label="Date of Issue Later" value={dateOfIssueLater} setInput={setDateOfIssueLater} type="date" />
                    <DropDown label="Select Division" options={divisionOptions} selectedValue={division} handleSelect={handleDivisionSelect} />
                    <DropDown label="Select Posting Location" options={getPostingLocationOptions()} selectedValue={postingLocation} handleSelect={setPostingLocation} disabled={division === ""} />

                    {/* --- NEW SECTION D: Bank Details --- */}
                    <h2 className="md:col-span-2 text-xl font-semibold border-b pb-2 mt-6 mb-4 text-foreground">D. Bank Details 🏦</h2>
                    <InputComponent label="Account Number" value={accountNo} setInput={setAccountNo} type="text" />
                    <InputComponent label="Bank Name" value={bankName} setInput={setBankName} type="text" />
                    <InputComponent label="IFSC Code" value={ifsc} setInput={setIfsc} type="text" />
                    <InputComponent label="CIF Number" value={cif} setInput={setCif} type="text" />
                    <InputComponent label="Bank Address" value={bankAddress} setInput={setBankAddress} className="md:col-span-2" />
                    {/* ------------------------------------- */}


                    {/* SECTION E: Family Members (Moved from D to E) */}
                    <h2 className="md:col-span-2 text-xl font-semibold border-b pb-2 mt-6 mb-4 text-foreground">E. Family Members 👨‍👩‍👧‍👦</h2>

                    {/* Family Member Add Form */}
                    <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 border rounded-lg bg-muted/50">
                        <InputComponent label="Member Name" value={currentMemberName} setInput={setCurrentMemberName} />
                        <InputComponent label="Aadhaar" value={currentMemberAadhaar} setInput={setCurrentMemberAadhaar} />
                        <InputComponent label="Relation" value={currentMemberRelation} setInput={setCurrentMemberRelation} />
                        <InputComponent label="DOB" value={currentMemberDob} setInput={setCurrentMemberDob} type="date" />
                        <InputComponent label="Age (Number)" value={currentMemberAge} setInput={setCurrentMemberAge} type="number" />
                        <DropDown label="Dependency" options={dependencyOptions} selectedValue={currentMemberDependecy} handleSelect={setCurrentMemberDependecy} />


                        <DropDown options={[
                            { label: "No", value: false, },
                            { label: "Yes", value: true, }

                        ]}
                            selectedValue={isNominee}
                            handleSelect={setIsNominee}
                        />
                        <div className="sm:col-span-3 flex justify-end">
                            <Button onClick={handleAddFamilyMember} className="w-full sm:w-auto">
                                + Add Member
                            </Button>
                        </div>
                    </div>

                    {/* Family Member List */}
                    <div className="md:col-span-2 mt-4 space-y-2">
                        <h3 className="font-medium text-foreground">Added Family Members ({familyMembers.length})</h3>
                        {familyMembers.map((member, index) => (
                            <div key={index} className="flex justify-between items-center p-3 border rounded-lg bg-card shadow-sm">
                                <p className="text-sm">
                                    <span className="font-bold">{member.name}</span> ({member.relation}, {member.age}) - {member.dependecy}
                                </p>
                                <Button
                                    onClick={() => handleRemoveFamilyMember(index)}
                                    variant="ghost"
                                    size="icon"
                                    className="text-destructive hover:bg-destructive/10"
                                >
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            </div>
                        ))}
                        {familyMembers.length === 0 && (
                            <p className="text-sm text-muted-foreground italic">No family members added yet.</p>
                        )}
                    </div>

                    <div className="md:col-span-2 flex justify-center mt-6">
                        <Button onClick={handleGenerate} disabled={isUploadingPhoto} className="w-1/3">
                            {isUploadingPhoto ? "Uploading photo…" : "Create Employee Record"}
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default CreateUsersPage