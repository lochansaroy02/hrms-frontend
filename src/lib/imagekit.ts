import { api } from "@/utils/constatns";
import axios from "axios";

const UPLOAD_URL = "https://upload.imagekit.io/api/v1/files/upload";

export const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const MAX_PHOTO_BYTES = 5 * 1024 * 1024; // 5 MB

interface ImageKitAuth {
    token: string;
    expire: number;
    signature: string;
    publicKey: string;
    urlEndpoint: string;
    folder: string;
}

// Separate instance: the global axios interceptors (auth header, logout on
// 401) are for our own API and must not touch requests to ImageKit.
const imagekitClient = axios.create();

/** Returns an error message if the file can't be used as an employee photo. */
export const validatePhoto = (file: File): string | null => {
    if (!PHOTO_TYPES.includes(file.type)) return "Please choose a JPG, PNG or WebP image.";
    if (file.size > MAX_PHOTO_BYTES) return "The photo must be 5 MB or smaller.";
    return null;
};

/**
 * Uploads an employee photo straight to ImageKit and returns its URL.
 * The backend signs each upload (GET /photo/imagekit-auth) so the private
 * key never reaches the browser.
 */
export async function uploadEmployeePhoto(
    file: File,
    onProgress?: (percent: number) => void
): Promise<string> {
    const { data: auth } = await axios.get<ImageKitAuth>(`${api}/photo/imagekit-auth`);

    const body = new FormData();
    body.append("file", file);
    body.append("fileName", file.name);
    body.append("publicKey", auth.publicKey);
    body.append("signature", auth.signature);
    body.append("expire", String(auth.expire));
    body.append("token", auth.token);
    body.append("folder", auth.folder);
    body.append("useUniqueFileName", "true");

    const { data } = await imagekitClient.post<{ url: string }>(UPLOAD_URL, body, {
        onUploadProgress: (e) => {
            if (onProgress && e.total) onProgress(Math.round((e.loaded / e.total) * 100));
        },
    });

    if (!data?.url) throw new Error("ImageKit did not return a file URL.");
    return data.url;
}

/** Square, face-centred thumbnail using ImageKit URL transformations. */
export const photoThumbnail = (url: string, size = 160) =>
    url.includes("ik.imagekit.io") || url.includes("imagekit")
        ? `${url}${url.includes("?") ? "&" : "?"}tr=w-${size},h-${size},fo-face`
        : url;

/** Best human-readable message for a failed upload. */
export const uploadErrorMessage = (err: unknown) => {
    if (axios.isAxiosError(err)) {
        return err.response?.data?.message ?? err.message ?? "Upload failed.";
    }
    return err instanceof Error ? err.message : "Upload failed.";
};
