import { createFileRoute } from "@tanstack/react-router";
import { CloudinaryPostForm } from "@/components/CloudinaryPostForm";

export const Route = createFileRoute("/posts/cloudinary")({
  component: CloudinaryPostPage,
});

function CloudinaryPostPage() {
  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6 text-center">
        Create Post with Cloudinary
      </h1>
      <div className="bg-white rounded-lg shadow-lg p-6">
        <CloudinaryPostForm />
      </div>
    </div>
  );
}