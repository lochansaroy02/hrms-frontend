"use client";

import { Button } from "@/components/ui/button";
import {
    PHOTO_TYPES,
    photoThumbnail,
    uploadEmployeePhoto,
    uploadErrorMessage,
    validatePhoto,
} from "@/lib/imagekit";
import { Camera, Loader2, Trash2, Upload, UserRound } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";

interface PhotoUploadProps {
    /** Current photo URL ("" when none). */
    value: string;
    onChange: (url: string) => void;
    /** Lets the parent block saving while an upload is in flight. */
    onUploadingChange?: (uploading: boolean) => void;
}

/** Employee photo picker: uploads to ImageKit and reports the URL. */
export function PhotoUpload({ value, onChange, onUploadingChange }: PhotoUploadProps) {
    const inputRef = useRef<HTMLInputElement>(null);
    const [progress, setProgress] = useState<number | null>(null);
    const [localPreview, setLocalPreview] = useState<string | null>(null);
    const uploading = progress !== null;

    useEffect(() => () => {
        if (localPreview) URL.revokeObjectURL(localPreview);
    }, [localPreview]);

    const handleFile = async (file: File | undefined) => {
        if (!file) return;
        const problem = validatePhoto(file);
        if (problem) {
            toast.error(problem);
            return;
        }

        // Show the picked image immediately while it uploads.
        setLocalPreview(URL.createObjectURL(file));
        setProgress(0);
        onUploadingChange?.(true);
        try {
            const url = await uploadEmployeePhoto(file, setProgress);
            onChange(url);
            toast.success("Photo uploaded.");
        } catch (err) {
            console.error("Photo upload failed:", err);
            toast.error(uploadErrorMessage(err));
        } finally {
            setLocalPreview(null);
            setProgress(null);
            onUploadingChange?.(false);
            if (inputRef.current) inputRef.current.value = "";
        }
    };

    const preview = localPreview ?? (value ? photoThumbnail(value) : null);

    return (
        <div className="flex items-center gap-5">
            <div className="relative size-24 shrink-0 overflow-hidden rounded-full border border-border bg-muted">
                {preview ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={preview} alt="Employee photo" className="size-full object-cover" />
                ) : (
                    <div className="flex size-full items-center justify-center text-muted-foreground">
                        <UserRound className="size-10" />
                    </div>
                )}
                {uploading && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-background/70 text-xs font-medium text-foreground">
                        <Loader2 className="size-5 animate-spin" />
                        <span className="tabular-nums">{progress}%</span>
                    </div>
                )}
            </div>

            <div className="flex flex-col gap-2">
                <div className="flex flex-wrap gap-2">
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={uploading}
                        onClick={() => inputRef.current?.click()}
                    >
                        {value ? <Camera /> : <Upload />}
                        {value ? "Change photo" : "Upload photo"}
                    </Button>
                    {value && !uploading && (
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => onChange("")}
                            className="text-destructive hover:text-destructive"
                        >
                            <Trash2 /> Remove
                        </Button>
                    )}
                </div>
                <p className="text-xs text-muted-foreground">JPG, PNG or WebP, up to 5 MB.</p>
                <input
                    ref={inputRef}
                    type="file"
                    accept={PHOTO_TYPES.join(",")}
                    className="hidden"
                    onChange={(e) => handleFile(e.target.files?.[0])}
                />
            </div>
        </div>
    );
}
