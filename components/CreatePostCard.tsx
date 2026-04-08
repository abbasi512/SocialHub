'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ImageIcon, XIcon, Loader2 } from 'lucide-react';

interface CreatePostCardProps {
  userId: string;
  onPostCreated: (post: any) => void;
}

export default function CreatePostCard({
  onPostCreated,
}: CreatePostCardProps) {
  const [content, setContent] = useState('');
  
  // State for the actual File objects to send to the server
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [selectedVideo, setSelectedVideo] = useState<File | null>(null);
  
  // State for browser previews (local URLs)
  const [imagePreview, setImagePreview] = useState<string>('');
  const [videoPreview, setVideoPreview] = useState<string>('');
  
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type.startsWith('image/')) {
      setSelectedImage(file);
      setSelectedVideo(null); // Reset video if image is picked
      setVideoPreview('');
      setImagePreview(URL.createObjectURL(file)); // Create local preview URL
    } else if (file.type.startsWith('video/')) {
      setSelectedVideo(file);
      setSelectedImage(null); // Reset image if video is picked
      setImagePreview('');
      setVideoPreview(URL.createObjectURL(file)); // Create local preview URL
    }
  };

  const handlePost = async () => {
    if (!content.trim() && !selectedImage && !selectedVideo) return;

    try {
      setLoading(true);

      // 1. Create FormData
      const formData = new FormData();
      formData.append('content', content);
      
      if (selectedImage) {
        formData.append('image', selectedImage);
      }
      if (selectedVideo) {
        formData.append('video', selectedVideo);
      }

      // 2. Send via Fetch (NOT JSON)
      // Note: We don't set 'Content-Type' headers; the browser does it automatically
      const response = await fetch('/api/posts', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.error || 'Something went wrong');

      // 3. Success handling
      onPostCreated(data.post);
      
      // Reset everything
      setContent('');
      setSelectedImage(null);
      setSelectedVideo(null);
      setImagePreview('');
      setVideoPreview('');
      if (fileInputRef.current) fileInputRef.current.value = '';

    } catch (error) {
      console.error('Failed to create post:', error);
      alert('Error creating post. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const removeMedia = () => {
    setSelectedImage(null);
    setSelectedVideo(null);
    setImagePreview('');
    setVideoPreview('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <Card className="p-4 shadow-sm">
      <div className="space-y-4">
        {/* Text Input */}
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="What's on your mind?"
          className="w-full p-3 bg-secondary/50 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none min-h-24 border border-border"
        />

        {/* Image Preview */}
        {imagePreview && (
          <div className="relative w-fit">
            <div className="relative w-[200px] h-[200px]">
              <Image
                src={imagePreview}
                alt="Preview"
                fill
                className="rounded-lg object-cover"
              />
            </div>
            <button
              onClick={removeMedia}
              className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground rounded-full p-1 shadow-md hover:bg-destructive/90"
            >
              <XIcon className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Video Preview */}
        {videoPreview && (
          <div className="relative w-fit">
            <video
              src={videoPreview}
              controls
              className="rounded-lg max-w-full max-h-64"
            />
            <button
              onClick={removeMedia}
              className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground rounded-full p-1 shadow-md hover:bg-destructive/90"
            >
              <XIcon className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-between border-t pt-3">
          <div className="flex gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,video/*"
              onChange={handleFileChange}
              className="hidden"
            />
            <Button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              variant="ghost"
              size="sm"
              className="flex gap-2 text-muted-foreground hover:text-primary"
            >
              <ImageIcon className="w-5 h-5" />
              <span className="text-xs">Photo/Video</span>
            </Button>
          </div>

          <Button
            onClick={handlePost}
            disabled={loading || (!content.trim() && !selectedImage && !selectedVideo)}
            className="px-6"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Posting...
              </>
            ) : (
              'Post'
            )}
          </Button>
        </div>
      </div>
    </Card>
  );
}