import { createServerFn } from "@tanstack/react-start";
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
