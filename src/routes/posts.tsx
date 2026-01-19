import { createFileRoute } from '@tanstack/react-router'
import { getPosts, deletePost } from '@/lib/posts'
import { PostForm } from '@/components/PostForm'
import { useState } from 'react'

export const Route = createFileRoute('/posts')({
  component: PostsPage,
  loader: async () => await getPosts(),
})

function PostsPage() {
  const posts = Route.useLoaderData()
  const [isDeleting, setIsDeleting] = useState<number | null>(null)

  const handleDelete = async (postId: number) => {
    if (!confirm('Are you sure you want to delete this post and all its images?')) {
      return
    }

    try {
      setIsDeleting(postId)
      await deletePost({ data: { id: postId } })
      window.location.reload()
    } catch (error) {
      console.error('Failed to delete post:', error)
      alert('Failed to delete post')
    } finally {
      setIsDeleting(null)
    }
  }

  return (
    <div
      className="flex items-center justify-center min-h-screen p-4 text-white"
      style={{
        background:
          'linear-gradient(135deg, #0c1a2b 0%, #1a2332 50%, #16202e 100%)',
      }}
    >
      <div className="w-full max-w-4xl">
        <div
          className="p-8 rounded-xl shadow-2xl border border-white/10 mb-8"
          style={{
            background:
              'linear-gradient(135deg, rgba(22, 32, 46, 0.95) 0%, rgba(12, 26, 43, 0.95) 100%)',
            backdropFilter: 'blur(10px)',
          }}
        >
          <div
            className="flex items-center justify-center gap-4 mb-8 p-4 rounded-lg"
            style={{
              background:
                'linear-gradient(90deg, rgba(93, 103, 227, 0.1) 0%, rgba(139, 92, 246, 0.1) 100%)',
              border: '1px solid rgba(93, 103, 227, 0.2)',
            }}
          >
            <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-300 via-purple-300 to-indigo-300 text-transparent bg-clip-text">
              Create Post
            </h1>
          </div>

          <PostForm />
        </div>

        <div
          className="p-8 rounded-xl shadow-2xl border border-white/10"
          style={{
            background:
              'linear-gradient(135deg, rgba(22, 32, 46, 0.95) 0%, rgba(12, 26, 43, 0.95) 100%)',
            backdropFilter: 'blur(10px)',
          }}
        >
          <h2 className="text-2xl font-bold mb-6 text-indigo-200">
            Recent Posts
          </h2>

          <div className="space-y-6">
            {posts.map((post: any) => (
              <div
                key={post.id}
                className="rounded-lg p-6 shadow-md border transition-all hover:scale-[1.02]"
                style={{
                  background:
                    'linear-gradient(135deg, rgba(93, 103, 227, 0.15) 0%, rgba(139, 92, 246, 0.15) 100%)',
                  borderColor: 'rgba(93, 103, 227, 0.3)',
                }}
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-bold mb-2 text-white">
                    {post.title}
                  </h3>
                  <button
                    onClick={() => handleDelete(post.id)}
                    disabled={isDeleting === post.id}
                    className="px-3 py-1 bg-red-600 hover:bg-red-700 disabled:bg-red-800 text-white text-sm rounded-lg transition-colors"
                  >
                    {isDeleting === post.id ? 'Deleting...' : 'Delete'}
                  </button>
                </div>
                <p className="text-xs text-indigo-300/70 mb-4">
                  {new Date(post.createdAt).toLocaleString()} • #{post.id}
                </p>

                {post.images.length > 0 && (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {post.images.map((image: any) => (
                      <div key={image.id} className="relative">
                        <img
                          src={image.url}
                          alt="Post image"
                          className="w-full h-32 object-cover rounded-lg border border-indigo-500/30"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {posts.length === 0 && (
              <div className="text-center py-8 text-indigo-300/70">
                No posts yet. Create one above!
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
