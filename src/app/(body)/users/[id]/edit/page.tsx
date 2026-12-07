"use client";

import { PhotoUpload } from "@/components/PhotoUpload";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api } from "@/utils/constatns";
import axios from "axios";
import { ArrowLeft, KeyRound, Loader2, Plus, Save, Trash2 } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";

type FieldType = "text" | "date" | "tel";
interface FieldDef {
    key: string;
    label: string;
    required?: boolean;
    type?: FieldType;
    wide?: boolean;
}

// Mirrors the backend's editable fields (REQUIRED_FIELDS + OPTIONAL_FIELDS).
const SECTIONS: { title: string; description?: string; fields: FieldDef[] }[] = [
    {
        title: "Identity",
        fields: [
            { key: "name", label: "Full name", required: true },
            // { key: "employeeId", label: "Employee ID", required: true },
            { key: "hrmsId", label: "HRMS ID", required: true },
            { key: "pranNo", label: "PRAN No", required: true },
            { key: "ipasEmployeeId", label: "IPAS Employee ID" },
            { key: "aadharNumber", label: "Aadhaar number", required: true },
        ],
    },
    {
        title: "Employment",
        fields: [
            { key: "designation", label: "Designation", required: true },
            { key: "department", label: "Department" },
            { key: "group", label: "Group", required: true },
            { key: "gradePay", label: "Grade pay", required: true },
            { key: "railwayZone", label: "Railway zone", required: true },
            { key: "division", label: "Division", required: true },
            { key: "railwayUnit", label: "Railway unit" },
            { key: "billUnit", label: "Bill unit" },
            { key: "postingLocation", label: "Posting location", required: true },
            { key: "dateOfIssueLater", label: "Date of issue letter", required: true, type: "date" },
        ],
    },
    {
        title: "Personal",
        fields: [
            { key: "father", label: "Father's name", required: true },
            { key: "dob", label: "Date of birth", required: true, type: "date" },
            { key: "contact", label: "Contact", required: true, type: "tel" },
            { key: "nationality", label: "Nationality", required: true },
            { key: "maritalStatus", label: "Marital status", required: true },
            { key: "religion", label: "Religion", required: true },
            { key: "community", label: "Community", required: true },
            { key: "address", label: "Address", required: true, wide: true },
        ],
    },
    {
        title: "Health",
        fields: [
            { key: "height", label: "Height", required: true },
            { key: "weight", label: "Weight", required: true },
            { key: "bloodGroup", label: "Blood group", required: true },
            { key: "madicalStatus", label: "Medical status", required: true },
            { key: "identification", label: "Identification mark", required: true, wide: true },
        ],
    },
    {
        title: "Bank details",
        fields: [
            { key: "bankName", label: "Bank name" },
            { key: "accountNo", label: "Account number" },
            { key: "ifsc", label: "IFSC" },
            { key: "cif", label: "CIF" },
            { key: "bankAddress", label: "Bank address", wide: true },
        ],
    },
];

const ALL_FIELDS = SECTIONS.flatMap((s) => s.fields);

interface FamilyMember {
    name: string;
    relation: string;
    dob: string;
    age: string;
    aadhaar: string;
    dependecy: string;
    isNominee: boolean;
}

const emptyMember = (): FamilyMember => ({
    name: "", relation: "", dob: "", age: "", aadhaar: "", dependecy: "", isNominee: false,
});

const errorMessage = (err: unknown, fallback: string) =>
    axios.isAxiosError(err) && err.response?.data?.message ? err.response.data.message : fallback;

const Section = ({ title, description, children, action }: {
    title: string; description?: string; children: React.ReactNode; action?: React.ReactNode;
}) => (
    <section className="rounded-xl border border-border bg-card p-6 shadow-sm">
        <div className="mb-5 flex items-start justify-between gap-4">
            <div>
                <h2 className="text-base font-semibold text-foreground">{title}</h2>
                {description && <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>}
            </div>
            {action}
        </div>
        {children}
    </section>
);

const EditEmployeePage = () => {
    const { id } = useParams<{ id: string }>();
    const router = useRouter();

    const [form, setForm] = useState<Record<string, string>>({});
    const [family, setFamily] = useState<FamilyMember[]>([]);
    const [savedEmployeeId, setSavedEmployeeId] = useState("");
    const [photoUrl, setPhotoUrl] = useState("");
    const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [loadError, setLoadError] = useState<string | null>(null);
    const [isSaving, setIsSaving] = useState(false);
    const [newPassword, setNewPassword] = useState("");
    const [isResetting, setIsResetting] = useState(false);

    useEffect(() => {
        let cancelled = false;
        (async () => {
            try {
                const [userRes, familyRes] = await Promise.all([
                    axios.get(`${api}/user/get-user/${id}`),
                    axios.get(`${api}/user/get-family/${id}`),
                ]);
                if (cancelled) return;
                const user = userRes.data.data as Record<string, unknown>;
                setForm(Object.fromEntries(ALL_FIELDS.map(({ key }) => [key, String(user[key] ?? "")])));
                setSavedEmployeeId(String(user.employeeId ?? ""));
                setPhotoUrl(String(user.photoUrl ?? ""));
                setFamily(
                    (familyRes.data.data ?? []).map((m: Record<string, unknown>) => ({
                        name: String(m.name ?? ""),
                        relation: String(m.relation ?? ""),
                        dob: String(m.dob ?? ""),
                        age: String(m.age ?? ""),
                        aadhaar: String(m.aadhaar ?? ""),
                        dependecy: String(m.dependecy ?? ""),
                        isNominee: Boolean(m.isNominee),
                    }))
                );
            } catch (err) {
                if (!cancelled) setLoadError(errorMessage(err, "Could not load this employee."));
            } finally {
                if (!cancelled) setIsLoading(false);
            }
        })();
        return () => {
            cancelled = true;
        };
    }, [id]);

    const setField = (key: string, value: string) => setForm((f) => ({ ...f, [key]: value }));

    const updateMember = (index: number, patch: Partial<FamilyMember>) =>
        setFamily((list) => list.map((m, i) => (i === index ? { ...m, ...patch } : m)));

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        if (isUploadingPhoto) {
            toast.error("Please wait for the photo to finish uploading.");
            return;
        }

        const missing = ALL_FIELDS.filter((f) => f.required && !form[f.key]?.trim()).map((f) => f.label);
        if (missing.length > 0) {
            toast.error(`Please fill in: ${missing.join(", ")}`);
            return;
        }
        const incomplete = family.findIndex((m) => !m.name.trim() || !m.relation.trim());
        if (incomplete !== -1) {
            toast.error(`Family member ${incomplete + 1} needs a name and relation.`);
            return;
        }

        setIsSaving(true);
        try {
            await axios.put(`${api}/user/${id}`, {
                ...form,
                photoUrl,
                familyMembers: family.map((m) => ({ ...m, age: Number(m.age) || 0 })),
            });
            toast.success("Employee details saved.");
            router.push("/dashboard");
        } catch (err) {
            toast.error(errorMessage(err, "Could not save changes."));
        } finally {
            setIsSaving(false);
        }
    };

    const handleResetPassword = async () => {
        if (newPassword.length < 8) {
            toast.error("Password must be at least 8 characters.");
            return;
        }
        setIsResetting(true);
        try {
            await axios.patch(`${api}/user/${encodeURIComponent(savedEmployeeId)}/reset-password`, {
                password: newPassword,
            });
            setNewPassword("");
            toast.success("Password reset. Share the new password with the employee.");
        } catch (err) {
            toast.error(errorMessage(err, "Could not reset the password."));
        } finally {
            setIsResetting(false);
        }
    };

    if (isLoading) {
        return (
            <div className="flex h-64 items-center justify-center">
                <Loader2 className="size-7 animate-spin text-muted-foreground" />
            </div>
        );
    }

    if (loadError) {
        return (
            <div className="flex flex-col items-center gap-4 py-16 text-center">
                <p className="text-destructive">{loadError}</p>
                <Button variant="outline" asChild>
                    <Link href="/dashboard"><ArrowLeft /> Back to employees</Link>
                </Button>
            </div>
        );
    }

    return (
        <form onSubmit={handleSave} className="flex flex-col gap-6 pb-24">
            <div className="flex flex-col gap-3">
                <Link
                    href="/dashboard"
                    className="inline-flex w-fit items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
                >
                    <ArrowLeft className="size-4" /> Employees
                </Link>
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                        Edit {form.name || "employee"}
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Employee ID {savedEmployeeId}. Fields marked * are required.
                    </p>
                </div>
            </div>

            <Section title="Photo" description="Shown on the employee's profile.">
                <PhotoUpload value={photoUrl} onChange={setPhotoUrl} onUploadingChange={setIsUploadingPhoto} />
            </Section>

            {SECTIONS.map((section) => (
                <Section key={section.title} title={section.title} description={section.description}>
                    <div className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
                        {section.fields.map((field) => (
                            <div
                                key={field.key}
                                className={field.wide ? "flex flex-col gap-1.5 sm:col-span-2 lg:col-span-3" : "flex flex-col gap-1.5"}
                            >
                                <Label htmlFor={field.key}>
                                    {field.label}
                                    {field.required && <span className="text-destructive">*</span>}
                                </Label>
                                <Input
                                    id={field.key}
                                    type={field.type ?? "text"}
                                    value={form[field.key] ?? ""}
                                    onChange={(e) => setField(field.key, e.target.value)}
                                    aria-required={field.required}
                                    aria-invalid={field.required && !form[field.key]?.trim() ? true : undefined}
                                />
                            </div>
                        ))}
                    </div>
                </Section>
            ))}

            <Section
                title="Family members"
                description="Mark one or more members as nominee."
                action={
                    <Button type="button" variant="outline" size="sm" onClick={() => setFamily((l) => [...l, emptyMember()])}>
                        <Plus /> Add member
                    </Button>
                }
            >
                {family.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No family members on record.</p>
                ) : (
                    <div className="flex flex-col gap-4">
                        {family.map((member, index) => (
                            <div key={index} className="rounded-lg border border-border p-4">
                                <div className="mb-3 flex items-center justify-between">
                                    <p className="text-sm font-medium text-foreground">
                                        Member {index + 1}{member.name ? ` · ${member.name}` : ""}
                                    </p>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon-sm"
                                        aria-label={`Remove family member ${index + 1}`}
                                        onClick={() => setFamily((l) => l.filter((_, i) => i !== index))}
                                        className="text-destructive hover:text-destructive"
                                    >
                                        <Trash2 />
                                    </Button>
                                </div>
                                <div className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
                                    {([
                                        ["name", "Name", "text"],
                                        ["relation", "Relation", "text"],
                                        ["dob", "Date of birth", "date"],
                                        ["age", "Age", "number"],
                                        ["aadhaar", "Aadhaar", "text"],
                                        ["dependecy", "Dependent", "text"],
                                    ] as const).map(([key, label, type]) => (
                                        <div key={key} className="flex flex-col gap-1.5">
                                            <Label htmlFor={`m${index}-${key}`}>{label}</Label>
                                            <Input
                                                id={`m${index}-${key}`}
                                                type={type}
                                                min={type === "number" ? 0 : undefined}
                                                value={member[key]}
                                                onChange={(e) => updateMember(index, { [key]: e.target.value })}
                                            />
                                        </div>
                                    ))}
                                </div>
                                <div className="mt-3 flex items-center gap-2">
                                    <Checkbox
                                        id={`m${index}-nominee`}
                                        checked={member.isNominee}
                                        onCheckedChange={(v) => updateMember(index, { isNominee: v === true })}
                                    />
                                    <Label htmlFor={`m${index}-nominee`} className="font-normal">Nominee</Label>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </Section>

            <Section
                title="Reset password"
                description="Set a new login password for this employee. This takes effect immediately and is separate from Save."
            >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                    <div className="flex flex-1 flex-col gap-1.5 sm:max-w-sm">
                        <Label htmlFor="new-password">New password</Label>
                        <Input
                            id="new-password"
                            type="password"
                            autoComplete="new-password"
                            placeholder="At least 8 characters"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                        />
                    </div>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={handleResetPassword}
                        disabled={isResetting || newPassword.length === 0}
                    >
                        {isResetting ? <Loader2 className="animate-spin" /> : <KeyRound />}
                        Reset password
                    </Button>
                </div>
            </Section>

            {/* Sticky save bar */}
            <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/90 backdrop-blur md:left-60">
                <div className="mx-auto flex max-w-7xl items-center justify-end gap-2 px-4 py-3 md:px-6">
                    <Button type="button" variant="ghost" asChild>
                        <Link href="/dashboard">Cancel</Link>
                    </Button>
                    <Button type="submit" disabled={isSaving || isUploadingPhoto}>
                        {isSaving ? <Loader2 className="animate-spin" /> : <Save />}
                        Save changes
                    </Button>
                </div>
            </div>
        </form>
    );
};

export default EditEmployeePage;
