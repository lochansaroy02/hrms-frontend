import { TrainFront } from "lucide-react";

/** App mark + name, used in the header and on the login page. */
export function Brand({ subtitle = true }: { subtitle?: boolean }) {
    return (
        <div className="flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
                <TrainFront className="size-5" />
            </div>
            <div className="leading-tight">
                <p className="text-base font-semibold tracking-tight text-foreground">HRMS</p>
                {subtitle && (
                    <p className="text-xs text-muted-foreground">Railway employee records</p>
                )}
            </div>
        </div>
    );
}
