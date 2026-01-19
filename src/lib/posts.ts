import { createServerFn } from "@tanstack/react-start";
import { existsSync } from "fs";
import { unlink } from "fs/promises";
import { join } from "path";
import { z } from "zod";
import { prisma } from "@/db";

const createPostSchema = z.object({
	title: z.string().min(1, "Title is required"),
	imageUrls: z
		.array(z.string("Invalid image URL"))
		.min(1, "At least one image is required"),
});

export type CreatePostInput = z.infer<typeof createPostSchema>;

export const createPost = createServerFn({
	method: "POST",
})
	.inputValidator((data: CreatePostInput) => createPostSchema.parse(data))
	.handler(async ({ data }) => {
		const post = await prisma.post.create({
			data: {
				title: data.title,
				images: {
					create: data.imageUrls.map((url: string) => ({ url })),
				},
			},
			include: {
				images: true,
			},
		});

		return post;
	});

export const getPosts = createServerFn({
	method: "GET",
}).handler(async () => {
	const posts = await prisma.post.findMany({
		orderBy: { createdAt: "desc" },
		include: {
			images: true,
		},
	});

	return posts;
});

const deletePostSchema = z.object({
	id: z.number(),
});

export type DeletePostInput = z.infer<typeof deletePostSchema>;

export const deletePost = createServerFn({
	method: "POST",
})
	.inputValidator((data: DeletePostInput) => deletePostSchema.parse(data))
	.handler(async ({ data }) => {
		// Get the post with its images before deleting
		const post = await prisma.post.findUnique({
			where: { id: data.id },
			include: { images: true },
		});

		if (!post) {
			throw new Error("Post not found");
		}

		// Delete image files from filesystem
		if (post.images.length !== 0) {
			for (const image of post.images) {
				if (image.url.startsWith("/uploads/")) {
					const filename = image.url.replace("/uploads/", "");
					const filePath = join(process.cwd(), "public", "uploads", filename);

					if (existsSync(filePath)) {
						await unlink(filePath);
					}
				}
			}
		}

		// Delete the post (this will also delete associated images due to cascade)
		await prisma.post.delete({
			where: { id: data.id },
		});

		return { success: true };
	});
