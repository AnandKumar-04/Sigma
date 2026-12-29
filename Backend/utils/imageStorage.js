import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const generatedImagesDirectory = fileURLToPath(new URL("../public/generated/", import.meta.url));

export const saveGeneratedImage = async (imageBuffer) => {
    await mkdir(generatedImagesDirectory, { recursive: true });
    const fileName = `${randomUUID()}.png`;
    await writeFile(join(generatedImagesDirectory, fileName), imageBuffer);
    return `/generated/${fileName}`;
};
