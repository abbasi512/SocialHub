'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import apiClient from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import Feed from '@/components/Feed';
import ChatWindow from '@/components/ChatWindow';
import {
  Home,
  MessageSquare,
  Users,
  LogOut,
  Menu,
  X,
  UserCircle,
} from 'lucide-react';

export default function HomePage() {
  const router = useRouter();
  const { user, loading, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('feed');
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [selectedChat, setSelectedChat] = useState<string | null>(null);
  const [friends, setFriends] = useState<any[]>([]);
  const [friendRequests, setFriendRequests] = useState<any[]>([]);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [loading, user, router]);

  useEffect(() => {
    if (user) {
      fetchFriendsAndRequests();
    }
  }, [user]);

  const fetchFriendsAndRequests = async () => {
    try {
      const [friendsRes, requestsRes] = await Promise.all([
        apiClient.get('/friends'),
        apiClient.get('/friend-requests'),
      ]);
      setFriends(friendsRes.data.friends);
      setFriendRequests(requestsRes.data.requests);
    } catch (error) {
      console.error('Failed to fetch friends:', error);
    }
  };

  const handleAcceptRequest = async (requestId: string) => {
    try {
      await apiClient.post(`/friend-requests/${requestId}`, {
        action: 'accept',
      });
      await fetchFriendsAndRequests();
    } catch (error) {
      console.error('Failed to accept request:', error);
    }
  };

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p>Loading...</p>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar */}
      <aside
        className={`${
          showMobileMenu ? 'block' : 'hidden'
        } md:block w-full md:w-64 border-r border-border bg-card p-4 fixed md:relative z-40 h-full overflow-y-auto`}
      >
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-bold text-primary">SocialHub</h1>
          <button
            onClick={() => setShowMobileMenu(false)}
            className="md:hidden"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* User Info */}
        <Card className="p-4 mb-6">
          <div className="flex items-center gap-3 mb-4">
            {user.avatar ? (
              <img
                src={user.avatar}
                alt={user.name}
                className="w-10 h-10 rounded-full"
              />
            ) : (
              <UserCircle className="w-10 h-10 text-muted-foreground" />
            )}
            <div>
              <p className="font-semibold text-sm">{user.name}</p>
              <p className="text-xs text-muted-foreground">@{user.username}</p>
            </div>
          </div>
          <Link href={`/profile/${user.username}`}>
            <Button className="w-full mb-2">View Profile</Button>
          </Link>
        </Card>

        {/* Navigation */}
        <nav className="space-y-2 mb-8">
          <button
            onClick={() => {
              setActiveTab('feed');
              setShowMobileMenu(false);
            }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition ${
              activeTab === 'feed'
                ? 'bg-primary text-primary-foreground'
                : 'hover:bg-secondary'
            }`}
          >
            <Home className="w-5 h-5" />
            <span>Feed</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('chat');
              setShowMobileMenu(false);
            }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition ${
              activeTab === 'chat'
                ? 'bg-primary text-primary-foreground'
                : 'hover:bg-secondary'
            }`}
          >
            <MessageSquare className="w-5 h-5" />
            <span>Messages</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('friends');
              setShowMobileMenu(false);
            }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition ${
              activeTab === 'friends'
                ? 'bg-primary text-primary-foreground'
                : 'hover:bg-secondary'
            }`}
          >
            <Users className="w-5 h-5" />
            <span>Friends</span>
          </button>

          <Link href="/discover">
            <button
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition hover:bg-secondary`}
            >
              <Users className="w-5 h-5" />
              <span>Discover</span>
            </button>
          </Link>
        </nav>

        {/* Friend Requests */}
        {friendRequests.length > 0 && (
          <Card className="p-4 mb-6 bg-blue-50 dark:bg-blue-950">
            <h3 className="font-semibold mb-2 text-sm">Friend Requests</h3>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {friendRequests.map((request) => (
                <div
                  key={request.id}
                  className="flex items-center justify-between text-sm"
                >
                  <span>{request.sender.name}</span>
                  <Button
                    onClick={() => handleAcceptRequest(request.id)}
                    size="sm"
                    variant="outline"
                  >
                    Accept
                  </Button>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Logout */}
        <Button
          onClick={handleLogout}
          variant="outline"
          className="w-full text-destructive hover:bg-destructive/10"
        >
          <LogOut className="w-4 h-4 mr-2" />
          Logout
        </Button>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile Menu Button */}
        <div className="md:hidden p-4 border-b border-border flex items-center justify-between">
          <h1 className="text-xl font-bold">SocialHub</h1>
          <button onClick={() => setShowMobileMenu(true)}>
            <Menu className="w-6 h-6" />
          </button>
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto p-4">
          {activeTab === 'feed' && <Feed userId={user.id} />}

          {activeTab === 'chat' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 h-full max-h-[calc(100vh-100px)]">
              {/* Friends List */}
              <div className="lg:col-span-1">
                <Card className="h-full overflow-y-auto">
                  <div className="p-4 border-b border-border font-semibold">
                    Messages
                  </div>
                  <div className="divide-y divide-border">
                    {friends.length === 0 ? (
                      <div className="p-4 text-center text-muted-foreground text-sm">
                        No friends yet
                      </div>
                    ) : (
                      friends.map((friend) => (
                        <button
                          key={friend.id}
                          onClick={() => setSelectedChat(friend.id)}
                          className={`w-full p-4 text-left hover:bg-secondary transition ${
                            selectedChat === friend.id
                              ? 'bg-primary/10'
                              : ''
                          }`}
                        >
                          <p className="font-medium">{friend.name}</p>
                          <p className="text-xs text-muted-foreground">
                            @{friend.username}
                          </p>
                        </button>
                      ))
                    )}
                  </div>
                </Card>
              </div>

              {/* Chat Window */}
              {selectedChat && (
                <div className="lg:col-span-2">
                  <ChatWindow
                    userId={user.id}
                    contactId={selectedChat}
                    contactName={
                      friends.find((f) => f.id === selectedChat)?.name ||
                      'Unknown'
                    }
                  />
                </div>
              )}
            </div>
          )}

          {activeTab === 'friends' && (
            <div className="max-w-2xl mx-auto">
              <h2 className="text-2xl font-bold mb-4">Friends</h2>
              {friends.length === 0 ? (
                <Card className="p-8 text-center">
                  <p className="text-muted-foreground">
                    You haven&apos;t added any friends yet
                  </p>
                </Card>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {friends.map((friend) => (
                    <Card key={friend.id} className="p-4">
                      {friend.avatar && (
                        <img
                          src={friend.avatar}
                          alt={friend.name}
                          className="w-12 h-12 rounded-full mb-3"
                        />
                      )}
                      <h3 className="font-semibold">{friend.name}</h3>
                      <p className="text-sm text-muted-foreground mb-3">
                        @{friend.username}
                      </p>
                      {friend.bio && (
                        <p className="text-sm mb-3">{friend.bio}</p>
                      )}
                      <Button
                        onClick={() => {
                          setSelectedChat(friend.id);
                          setActiveTab('chat');
                        }}
                        className="w-full"
                        size="sm"
                      >
                        Message
                      </Button>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
