'use client';

import { useEffect, useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import apiClient from '@/lib/api-client';
import { useAuth } from '@/hooks/useAuth';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Mail, Users, Upload, Check, X } from 'lucide-react';

interface UserProfile {
  id: string;
  username: string;
  name: string;
  bio?: string;
  avatar?: string;
  coverImage?: string;
  createdAt: string;
  posts: any[];
  _count: {
    posts: number;
    friends: number;
  };
}

export default function ProfilePage() {
  const params = useParams();
  const router = useRouter();
  const username = params.username as string;
  const { user: currentUser, refetch } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isFriend, setIsFriend] = useState(false);
  const [hasRequestSent, setHasRequestSent] = useState(false);
  const [editingAvatar, setEditingAvatar] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [editingBio, setEditingBio] = useState(false);
  const [bioText, setBioText] = useState('');
  const [savingBio, setSavingBio] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchProfile();
  }, [username]);

  useEffect(() => {
    if (profile && currentUser && profile.id === currentUser.id) {
      setBioText(profile.bio || '');
    }
  }, [profile, currentUser]);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get(`/users/${username}`);
      setProfile(response.data.user);
      setIsFriend(response.data.isFriend);
      setHasRequestSent(response.data.hasRequestSent);
    } catch (error) {
      console.error('Failed to fetch profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddFriend = async () => {
    if (!profile) return;

    try {
      await apiClient.post('/friend-requests', {
        receiverId: profile.id,
      });
      setHasRequestSent(true);
    } catch (error) {
      console.error('Failed to send friend request:', error);
    }
  };

  const handleAvatarUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setUploadingAvatar(true);
      const formData = new FormData();
      formData.append('file', file);

      const response = await apiClient.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      // Update profile with new avatar
      if (profile) {
        const updatedProfile = { ...profile, avatar: response.data.url };
        setProfile(updatedProfile);
        setEditingAvatar(false);
        await refetch();
      }
    } catch (error) {
      console.error('Failed to upload avatar:', error);
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSaveBio = async () => {
    if (!profile) return;

    try {
      setSavingBio(true);
      await apiClient.put(`/users/${profile.username}`, {
        bio: bioText,
      });

      setProfile({ ...profile, bio: bioText });
      setEditingBio(false);
      await refetch();
    } catch (error) {
      console.error('Failed to save bio:', error);
    } finally {
      setSavingBio(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p>Loading...</p>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="p-8 text-center">
          <p className="text-lg mb-4">User not found</p>
          <Link href="/">
            <Button>Back to Home</Button>
          </Link>
        </Card>
      </div>
    );
  }

  const isOwnProfile = currentUser?.id === profile.id;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border p-4">
        <Link href="/" className="inline-flex items-center gap-2 text-primary hover:underline mb-4">
          <ArrowLeft className="w-4 h-4" />
          Back
        </Link>
        <h1 className="text-2xl font-bold">{profile.name}</h1>
      </div>

      {/* Cover Image */}
      {profile.coverImage && (
        <div className="h-48 bg-secondary overflow-hidden">
          <Image
            src={profile.coverImage}
            alt="Cover"
            width={1200}
            height={300}
            className="w-full h-full object-cover"
          />
        </div>
      )}

      {/* Profile Info */}
      <div className="max-w-2xl mx-auto px-4">
        <div className="flex items-end gap-4 -mt-16 mb-6">
          {/* Avatar with Upload */}
          <div className="relative">
            {profile.avatar ? (
              <img
                src={profile.avatar}
                alt={profile.name}
                className="w-32 h-32 rounded-full border-4 border-background object-cover"
              />
            ) : (
              <div className="w-32 h-32 rounded-full border-4 border-background bg-secondary flex items-center justify-center">
                <Users className="w-12 h-12 text-muted-foreground" />
              </div>
            )}

            {isOwnProfile && (
              <button
                onClick={() => setEditingAvatar(!editingAvatar)}
                className="absolute bottom-0 right-0 bg-primary text-primary-foreground p-2 rounded-full hover:bg-primary/90 transition"
              >
                <Upload className="w-4 h-4" />
              </button>
            )}

            {editingAvatar && (
              <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  className="hidden"
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploadingAvatar}
                  className="text-white hover:underline text-sm font-semibold"
                >
                  {uploadingAvatar ? 'Uploading...' : 'Choose Photo'}
                </button>
              </div>
            )}
          </div>

          <div className="flex-1 mb-4">
            <h2 className="text-3xl font-bold">{profile.name}</h2>
            <p className="text-muted-foreground">@{profile.username}</p>
          </div>

          {!isOwnProfile && currentUser && (
            <Button
              onClick={handleAddFriend}
              disabled={hasRequestSent || isFriend}
              className="mb-4"
            >
              {isFriend ? 'Friends' : hasRequestSent ? 'Request Sent' : 'Add Friend'}
            </Button>
          )}
        </div>

        {/* Bio Section */}
        <div className="mb-6">
          {editingBio && isOwnProfile ? (
            <div className="space-y-2">
              <textarea
                value={bioText}
                onChange={(e) => setBioText(e.target.value)}
                placeholder="Tell us about yourself..."
                className="w-full p-3 border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                rows={3}
              />
              <div className="flex gap-2">
                <Button
                  onClick={handleSaveBio}
                  disabled={savingBio}
                  size="sm"
                >
                  <Check className="w-4 h-4 mr-1" />
                  Save
                </Button>
                <Button
                  onClick={() => {
                    setEditingBio(false);
                    setBioText(profile.bio || '');
                  }}
                  variant="outline"
                  size="sm"
                >
                  <X className="w-4 h-4 mr-1" />
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <div>
              <p className="text-lg mb-2">{profile.bio || 'No bio yet'}</p>
              {isOwnProfile && (
                <Button
                  onClick={() => setEditingBio(true)}
                  variant="outline"
                  size="sm"
                >
                  Edit Bio
                </Button>
              )}
            </div>
          )}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 mb-8">
          <Card className="p-4 text-center">
            <p className="text-2xl font-bold">{profile._count.posts}</p>
            <p className="text-muted-foreground text-sm">Posts</p>
          </Card>
          <Card className="p-4 text-center">
            <p className="text-2xl font-bold">{profile._count.friends}</p>
            <p className="text-muted-foreground text-sm">Friends</p>
          </Card>
        </div>

        {/* Posts */}
        <div className="mb-8">
          <h3 className="text-xl font-bold mb-4">Posts</h3>
          {profile.posts.length === 0 ? (
            <Card className="p-8 text-center">
              <p className="text-muted-foreground">No posts yet</p>
            </Card>
          ) : (
            <div className="space-y-4">
              {profile.posts.map((post) => (
                <Card key={post.id} className="p-4">
                  <p className="mb-2">{post.content}</p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(post.createdAt).toLocaleDateString()}
                  </p>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
