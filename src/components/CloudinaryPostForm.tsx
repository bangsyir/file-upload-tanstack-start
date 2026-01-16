import { useForm } from "@tanstack/react-form";
import { useRouter } from "@tanstack/react-router";
import { z } from "zod";

const cloudinaryPostFormSchema = z.object({
	title: z.string().min(1, "Title is required"),
	images: z.array(z.file()).min(1, "At least one image is required"),
});

export function CloudinaryPostForm() {
	const router = useRouter();
	const form = useForm({
		defaultValues: {
			title: "",
			images: [] as Array<File>,
		},
		validators: {
			onSubmit: cloudinaryPostFormSchema,
		},
		onSubmit: async ({ value }) => {
			const uploadedUrls: string[] = [];

			for (const file of value.images) {
				const formData = new FormData();
				formData.append("file", file);

				const response = await fetch("/api/posts/cloudinary", {
					method: "POST",
					body: formData,
				});

				if (!response.ok) {
					throw new Error("Failed to upload image to Cloudinary");
				}

				const result = await response.json();
				uploadedUrls.push(result.url);
			}

			console.log("Post created with Cloudinary URLs:", uploadedUrls);
			router.invalidate();
			form.reset();
		},
	});

	return (
		<form
			onSubmit={(e) => {
				e.preventDefault();
				e.stopPropagation();
				form.handleSubmit();
			}}
			className="space-y-6"
		>
			<form.Field name="title">
				{(field) => (
					<div>
						<label
							htmlFor={field.name}
							className="block mb-2 text-xl font-bold"
						>
							Title
						</label>
						<input
							id={field.name}
							name={field.name}
							value={field.state.value}
							placeholder="Enter post title"
							className="w-full px-4 py-3 rounded-lg border focus:outline-none focus:ring-2 focus:ring-blue-500"
							onBlur={field.handleBlur}
							onChange={(e) => field.handleChange(e.target.value)}
						/>
						{field.state.meta.errors.length > 0 && (
							<div className="text-red-500 mt-1 font-bold">
								{field.state.meta.errors[0]?.message}
							</div>
						)}
					</div>
				)}
			</form.Field>

			<form.Field name="images">
				{(field) => (
					<div>
						<label
							htmlFor={field.name}
							className="block mb-2 text-xl font-bold"
						>
							Images (Cloudinary)
						</label>
						<input
							id={field.name}
							name={field.name}
							type="file"
							multiple
							accept="image/*"
							className="w-full px-4 py-3 rounded-lg border focus:outline-none focus:ring-2 focus:ring-blue-500"
							onBlur={field.handleBlur}
							onChange={(e) => {
								const files = Array.from(e.target.files || []);
								field.handleChange(files);
							}}
						/>
						{field.state.meta.errors.length > 0 && (
							<div className="text-red-500 mt-1 font-bold">
								{field.state.meta.errors[0]?.message}
							</div>
						)}
						{field.state.value.length > 0 && (
							<div className="mt-2">
								<p className="text-sm text-gray-600">
									{field.state.value.length} file(s) selected for Cloudinary upload
								</p>
								<ul className="text-sm text-gray-500">
									{field.state.value.map((file, index) => (
										<li key={index}>{file.name}</li>
									))}
								</ul>
							</div>
						)}
					</div>
				)}
			</form.Field>

			<form.Subscribe
				selector={(state) => [state.isSubmitting, state.canSubmit]}
			>
				{([isSubmitting, canSubmit]) => (
					<button
						type="submit"
						disabled={!canSubmit || isSubmitting}
						className="w-full px-6 py-3 font-semibold rounded-lg shadow-lg transition-all duration-200 hover:shadow-xl hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
						style={{
							background: "linear-gradient(135deg, #3b82f6 0%, #06b6d4 100%)",
							color: "white",
						}}
					>
						{isSubmitting ? "Uploading to Cloudinary..." : "Create Post with Cloudinary"}
					</button>
				)}
			</form.Subscribe>
		</form>
	);
}