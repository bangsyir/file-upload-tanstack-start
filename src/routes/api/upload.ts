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
					// Step 1: Parse the incoming form data from the request
					const formData = await request.formData();
					// Step 2: Extract the file from the form data
					const file = formData.get("file") as File;

					// Step 3: Validate that a file was provided
					if (!file) {
						return new Response(JSON.stringify({ error: "No file provided" }), {
							status: 400,
						});
					}

					// Step 4: Convert the file to a buffer for processing
					const bytes = await file.arrayBuffer();
					const buffer = Buffer.from(bytes);

					// Step 5: Define the upload directory path
					const uploadDir = join(process.cwd(), "public", "uploads");
					// Step 6: Create the upload directory if it doesn't exist
					if (!existsSync(uploadDir)) {
						await mkdir(uploadDir, { recursive: true });
					}
					// Step 7: Generate a unique filename using UUID
					const uuid = uuidv4();
					const fileName = `${uuid}.webp`;
					// Step 8: Create the full file path
					const filePath = join(uploadDir, fileName);

					// Step 9: Process the image with Sharp - resize and compress to WebP format
					const compressedBuffer = await sharp(buffer)
						.resize({ height: 500 }) // Resize to max height of 500px
						.webp({ quality: 80 }) // Convert to WebP with 80% quality
						.toBuffer();

					// Step 10: Write the processed image to the file system
					await writeFile(filePath, compressedBuffer);

					// Step 11: Return success response with the file URL
					return new Response(JSON.stringify({ url: `/uploads/${fileName}` }));
				} catch (error) {
					// Step 12: Handle any errors that occur during the upload process
					return new Response(JSON.stringify({ error: "Upload failed" }), {
						status: 500,
					});
				}
			},
		},
	},
});
