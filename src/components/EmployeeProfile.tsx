"use client";

import { formatDate } from "@/lib/formatDate";
import { photoThumbnail } from "@/lib/imagekit";
import { api } from "@/utils/constatns";
import axios from "axios";
import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";

type Employee = Record<string, string | null | undefined> & { id: string; name: string };

interface FamilyMember {
    id: string;
    name: string;
    relation: string;
    dob: string;
    age: number;
    aadhaar: string;
    dependecy: string;
    isNominee: boolean;
}

interface BankDetails {
    accountNo?: string | null;
    bankName?: string | null;
    ifsc?: string | null;
    cif?: string | null;
    bankAddress?: string | null;
}

type Field = [label: string, key: string];

const SECTIONS: { title: string; fields: Field[] }[] = [
    {
        title: "Employment",
        fields: [
            ["Employee ID", "employeeId"],
            ["HRMS ID", "hrmsId"],
            ["PRAN No", "pranNo"],
            ["IPAS Employee ID", "ipasEmployeeId"],
            ["Designation", "designation"],
            ["Department", "department"],
            ["Group", "group"],
            ["Grade Pay", "gradePay"],
            ["Railway Zone", "railwayZone"],
            ["Division", "division"],
            ["Railway Unit", "railwayUnit"],
            ["Bill Unit", "billUnit"],
            ["Posting Location", "postingLocation"],
            ["Date of Issue Letter", "dateOfIssueLater"],
        ],
    },
    {
        title: "Personal",
        fields: [
            ["Father's Name", "father"],
            ["Date of Birth", "dob"],
            ["Contact", "contact"],
            ["Address", "address"],
            ["Nationality", "nationality"],
            ["Marital Status", "maritalStatus"],
            ["Religion", "religion"],
            ["Community", "community"],
            ["Aadhaar Number", "aadharNumber"],
        ],
    },
    {
        title: "Health",
        fields: [
            ["Height", "height"],
            ["Weight", "weight"],
            ["Blood Group", "bloodGroup"],
            ["Identification Mark", "identification"],
            ["Medical Status", "madicalStatus"],
        ],
    },
];

const BANK_FIELDS: [string, keyof BankDetails][] = [
    ["Bank Name", "bankName"],
    ["Account No", "accountNo"],
    ["IFSC", "ifsc"],
    ["CIF", "cif"],
    ["Bank Address", "bankAddress"],
];

/** Shows a value, or a muted dash when it's empty. */
const Value = ({ value }: { value: unknown }) =>
    value === null || value === undefined || value === "" ? (
        <span className="text-muted-foreground">—</span>
    ) : (
        <span className="text-foreground">{String(value)}</span>
    );

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <section className="rounded-xl border border-border bg-card p-6 shadow-sm">
        <h2 className="mb-4 text-base font-semibold text-foreground">{title}</h2>
        {children}
    </section>
);

const FieldGrid = ({ items }: { items: [string, unknown][] }) => (
    <dl className="grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map(([label, value]) => (
            <div key={label} className="flex flex-col gap-0.5">
                <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
                <dd className="text-sm">
                    <Value value={value} />
                </dd>
            </div>
        ))}
    </dl>
);

/** The logged-in employee's own record: profile, bank details and family. */
const EmployeeProfile = ({ userId }: { userId: string }) => {
    const [employee, setEmployee] = useState<Employee | null>(null);
    const [family, setFamily] = useState<FamilyMember[]>([]);
    const [bank, setBank] = useState<BankDetails | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let cancelled = false;

        const load = async () => {
            setIsLoading(true);
            setError(null);
            try {
                const [userRes, familyRes, bankRes] = await Promise.all([
                    axios.get(`${api}/user/get-user/${userId}`),
                    axios.get(`${api}/user/get-family/${userId}`),
                    axios.get(`${api}/user/get-bank/${userId}`),
                ]);
                if (cancelled) return;
                setEmployee(userRes.data.data);
                setFamily(familyRes.data.data ?? []);
                setBank(bankRes.data.data ?? null);
            } catch (err) {
                if (cancelled) return;
                console.error("Failed to load employee details:", err);
                setError(
                    axios.isAxiosError(err) && err.response?.data?.message
                        ? err.response.data.message
                        : "Could not load your details."
                );
            } finally {
                if (!cancelled) setIsLoading(false);
            }
        };

        load();
        return () => {
            cancelled = true;
        };
    }, [userId]);

    if (isLoading) {
        return (
            <div className="flex h-64 items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
        );
    }

    if (error || !employee) {
        return <p className="p-6 text-center text-destructive">{error ?? "No details found."}</p>;
    }

    const initials = employee.name
        .split(" ")
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();

    return (
        <div className="flex flex-col gap-6">
            {/* Header */}
            <section className="flex items-center gap-5 rounded-xl border border-border bg-card p-6 shadow-sm">
                {employee.photoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                        src={photoThumbnail(employee.photoUrl, 144)}
                        alt={employee.name}
                        className="h-18 w-18 rounded-full object-cover"
                    />
                ) : (
                    <div className="flex h-18 w-18 items-center justify-center rounded-full bg-primary text-xl font-semibold text-primary-foreground">
                        {initials}
                    </div>
                )}
                <div>
                    <h1 className="text-xl font-bold text-foreground">{employee.name}</h1>
                    <p className="text-sm text-muted-foreground">
                        {[employee.designation, employee.division, employee.railwayZone]
                            .filter(Boolean)
                            .join(" · ")}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                        Employee ID {employee.employeeId} · HRMS ID {employee.hrmsId}
                    </p>
                </div>
            </section>

            {SECTIONS.map((section) => (
                <Section key={section.title} title={section.title}>
                    <FieldGrid
                        items={section.fields.map(([label, key]) => [
                            label,
                            key === "dob" ? formatDate(employee[key]) : employee[key],
                        ])}
                    />
                </Section>
            ))}

            <Section title="Bank Details">
                <FieldGrid items={BANK_FIELDS.map(([label, key]) => [label, bank?.[key]])} />
            </Section>

            <Section title="Family Members">
                {family.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No family members on record.</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-border text-sm">
                            <thead>
                                <tr className="text-left text-xs font-medium text-muted-foreground">
                                    <th className="py-2 pr-6">Name</th>
                                    <th className="py-2 pr-6">Relation</th>
                                    <th className="py-2 pr-6">Date of Birth</th>
                                    <th className="py-2 pr-6 text-right">Age</th>
                                    <th className="py-2 pr-6">Aadhaar</th>
                                    <th className="py-2 pr-6">Dependent</th>
                                    <th className="py-2">Nominee</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {family.map((member) => (
                                    <tr key={member.id} className="text-foreground">
                                        <td className="py-2 pr-6 font-medium">{member.name}</td>
                                        <td className="py-2 pr-6">{member.relation}</td>
                                        <td className="py-2 pr-6 tabular-nums">{formatDate(member.dob)}</td>
                                        <td className="py-2 pr-6 text-right tabular-nums">{member.age}</td>
                                        <td className="py-2 pr-6 tabular-nums">{member.aadhaar}</td>
                                        <td className="py-2 pr-6">{member.dependecy}</td>
                                        <td className="py-2">
                                            {member.isNominee ? (
                                                <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary dark:bg-primary/30 dark:text-primary-foreground">
                                                    Nominee
                                                </span>
                                            ) : (
                                                <span className="text-muted-foreground">—</span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </Section>
        </div>
    );
};

export default EmployeeProfile;
