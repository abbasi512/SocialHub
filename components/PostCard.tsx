'use client';

import { useState } from 'react';
import Image from 'next/image';
import apiClient from '@/lib/api-client';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Heart, MessageCircle, Trash2 } from 'lucide-react';

interface PostCardProps {
  post: any;
  userId: string;
  onDelete: (postId: string) => void;
}

export default function PostCard({ post, userId, onDelete }: PostCardProps) {
  const [liked, setLiked] = useState(
    post.likes.some((like: any) => like.userId === userId)
  );
  const [likeCount, setLikeCount] = useState(post.likes.length);
  const [showComments, setShowComments] = useState(false);

  const handleLike = async () => {
    try {
      await apiClient.post(`/posts/${post.id}/like`);
      setLiked(!liked);
      setLikeCount((prev:any) => (liked ? prev - 1 : prev + 1));
    } catch (error) {
      console.error('Failed to like post:', error);
    }
  };

  const handleDelete = async () => {
    if (confirm('Are you sure you want to delete this post?')) {
      try {
        await apiClient.delete(`/posts/${post.id}`);
        onDelete(post.id);
      } catch (error) {
        console.error('Failed to delete post:', error);
      }
    }
  };

  return (
    <Card className="p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          {post.author.avatar && (
            <Image
              src={post.author.avatar}
              alt={post.author.name}
              width={40}
              height={40}
              className="rounded-full"
            />
          )}
          <div>
            <p className="font-semibold">{post.author.name}</p>
            <p className="text-sm text-muted-foreground">
              @{post.author.username}
            </p>
          </div>
        </div>
        {post.author.id === userId && (
          <Button
            onClick={handleDelete}
            variant="ghost"
            size="sm"
            className="text-destructive hover:bg-destructive/10"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        )}
      </div>

      {/* Content */}
      <p className="text-foreground mb-4">{post.content}</p>

      {/* Media */}
      {post.imageUrl && (
        <div className="mb-4 rounded-lg overflow-hidden">
          <Image
            src={post.imageUrl}
            alt="Post image"
            width={600}
            height={400}
            className="w-full object-cover"
          />
        </div>
      )}

      {post.videoUrl && (
        <div className="mb-4 rounded-lg overflow-hidden">
          <video
            src={post.videoUrl}
            controls
            className="w-full max-h-96"
          />
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center gap-4 pt-4 border-t border-border">
        <Button
          onClick={handleLike}
          variant="ghost"
          size="sm"
          className={`flex items-center gap-2 ${
            liked ? 'text-red-500' : ''
          }`}
        >
          <Heart
            className="w-4 h-4"
            fill={liked ? 'currentColor' : 'none'}
          />
          <span className="text-sm">{likeCount}</span>
        </Button>

        <Button
          onClick={() => setShowComments(!showComments)}
          variant="ghost"
          size="sm"
          className="flex items-center gap-2"
        >
          <MessageCircle className="w-4 h-4" />
          <span className="text-sm">{post.comments.length}</span>
        </Button>
      </div>

      {/* Comments Section */}
      {showComments && (
        <div className="mt-4 pt-4 border-t border-border">
          <CommentsSection postId={post.id} userId={userId} />
        </div>
      )}
    </Card>
  );
}

function CommentsSection({ postId, userId }: any) {
  const [comments, setComments] = useState<any[]>([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAddComment = async () => {
    if (!newComment.trim()) return;

    try {
      setLoading(true);
      const response = await apiClient.post(`/posts/${postId}/comments`, {
        content: newComment,
      });
      setComments([...comments, response.data.comment]);
      setNewComment('');
    } catch (error) {
      console.error('Failed to add comment:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <input
          type="text"
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          placeholder="Add a comment..."
          className="flex-1 px-3 py-2 bg-secondary rounded-lg text-sm"
        />
        <Button
          onClick={handleAddComment}
          disabled={loading || !newComment.trim()}
          size="sm"
        >
          Post
        </Button>
      </div>

      {comments.map((comment) => (
        <div key={comment.id} className="flex gap-2 text-sm">
          <div className="font-medium">{comment.author.username}</div>
          <div>{comment.content}</div>
        </div>
      ))}
    </div>
  );
}
