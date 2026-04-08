'use client';

import { useEffect, useState } from 'react';
import apiClient from '@/lib/api-client';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Heart, MessageCircle, Share2 } from 'lucide-react';
import PostCard from './PostCard';
import CreatePostCard from './CreatePostCard';

interface Post {
  id: string;
  content: string;
  imageUrl?: string;
  videoUrl?: string;
  author: {
    id: string;
    username: string;
    avatar?: string;
    name: string;
  };
  likes: Array<{ userId: string }>;
  comments: Array<any>;
  createdAt: string;
}

export default function Feed({ userId }: { userId: string }) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  useEffect(() => {
    fetchPosts();
  }, [page]);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get(`/posts?page=${page}`);
      if (page === 1) {
        setPosts(response.data.posts);
      } else {
        setPosts((prev) => [...prev, ...response.data.posts]);
      }
    } catch (error) {
      console.error('Failed to fetch posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePostCreated = (newPost: Post) => {
    setPosts((prev) => [newPost, ...prev]);
  };

  return (
    <div className="space-y-4 max-w-2xl mx-auto">
      <CreatePostCard onPostCreated={handlePostCreated} userId={userId} />

      {loading && page === 1 ? (
        <div className="flex justify-center py-8">
          <p className="text-muted-foreground">Loading posts...</p>
        </div>
      ) : (
        <>
          {posts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              userId={userId}
              onDelete={(postId) => {
                setPosts((prev) => prev.filter((p) => p.id !== postId));
              }}
            />
          ))}

          {posts.length > 0 && (
            <Button
              onClick={() => setPage((prev) => prev + 1)}
              disabled={loading}
              variant="outline"
              className="w-full"
            >
              {loading ? 'Loading more...' : 'Load More'}
            </Button>
          )}
        </>
      )}
    </div>
  );
}
