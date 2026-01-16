import { createFileRoute } from "@tanstack/react-router";
import { existsSync } from "fs";
import { mkdir, writeFile } from "fs/promises";
import { join } from "path";
import sharp from "sharp";
import { v4 as uuidv4 } from "uuid";

export const Route = createFileRoute("/api/upload")({
	server: {
		handlers: {
			POST: async ({ request }) => {
				try {
					const formData = await request.formData();
					const file = formData.get("file") as File;

					if (!file) {
						return new Response(JSON.stringify({ error: "No file provided" }), {
							status: 400,
						});
					}

					const bytes = await file.arrayBuffer();
					const buffer = Buffer.from(bytes);

					const uploadDir = join(process.cwd(), "public", "uploads");
					if (!existsSync(uploadDir)) {
						await mkdir(uploadDir, { recursive: true });
					}
					const uuid = uuidv4();
					const fileName = `${uuid}.webp`;
					const filePath = join(uploadDir, fileName);

					const compressedBuffer = await sharp(buffer)
						.resize({ height: 500 })
						.webp({ quality: 80 })
						.toBuffer();

					await writeFile(filePath, compressedBuffer);

					return new Response(JSON.stringify({ url: `/uploads/${fileName}` }));
				} catch (error) {
					return new Response(JSON.stringify({ error: "Upload failed" }), {
						status: 500,
					});
				}
			},
		},
	},
});
