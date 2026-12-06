export const IMAGE_MAX_BYTES = 5 * 1024 * 1024;
const IMAGE_TYPES: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/avif": "avif",
};

/** Client preflight only; storage must independently enforce type, size and authorization. */
export function imageFileProblem(file: {
  name: string;
  type: string;
  size: number;
}): string | null {
  const extension = IMAGE_TYPES[file.type];
  if (!extension || !/\.(png|jpe?g|webp|avif)$/i.test(file.name))
    return "Choose a PNG, JPEG, WebP or AVIF image.";
  if (file.size === 0) return "The file is empty.";
  if (file.size > IMAGE_MAX_BYTES) return "Images must be 5 MB or smaller.";
  return null;
}

export function uniqueImagePath(userId: string, mime: string, id: string): string {
  const extension = IMAGE_TYPES[mime];
  if (!extension || !/^[a-zA-Z0-9-]+$/.test(userId) || !/^[a-zA-Z0-9-]+$/.test(id))
    throw new Error("Invalid upload path");
  return `${userId}/${id}.${extension}`;
}
