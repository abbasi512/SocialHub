'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import apiClient from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  Home,
  MessageSquare,
  Users,
  LogOut,
  Menu,
  X,
  UserCircle,
  Search,
  UserPlus,
  Check,
} from 'lucide-react';

interface User {
  id: string;
  username: string;
  name: string;
  avatar?: string;
  bio?: string;
  _count?: {
    posts: number;
    friends: number;
  };
}

interface FriendRequestStatus {
  [userId: string]: 'pending' | 'friends' | 'none';
}

export default function DiscoverPage() {
  const router = useRouter();
  const { user: currentUser, loading, logout } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [pageLoading, setPageLoading] = useState(true);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [requestStatus, setRequestStatus] = useState<FriendRequestStatus>({});

  useEffect(() => {
    if (!loading && !currentUser) {
      router.push('/login');
    }
  }, [loading, currentUser, router]);

  useEffect(() => {
    if (currentUser) {
      fetchUsers();
      fetchRequestStatuses();
    }
  }, [currentUser]);

  const fetchUsers = async () => {
    try {
      setPageLoading(true);
      const response = await apiClient.get('/users');
      // Filter out current user
      const allUsers = response.data.users.filter(
        (u: User) => u.id !== currentUser?.id
      );
      setUsers(allUsers);
      setFilteredUsers(allUsers);
    } catch (error) {
      console.error('Failed to fetch users:', error);
    } finally {
      setPageLoading(false);
    }
  };

  const fetchRequestStatuses = async () => {
    try {
      const [friendsRes, requestsRes] = await Promise.all([
        apiClient.get('/friends'),
        apiClient.get('/friend-requests'),
      ]);

      const status: FriendRequestStatus = {};
      const friendIds = friendsRes.data.friends.map((f: any) => f.id);
      const requestIds = requestsRes.data.requests.map((r: any) => r.senderId);

      users.forEach((user) => {
        if (friendIds.includes(user.id)) {
          status[user.id] = 'friends';
        } else if (requestIds.includes(user.id)) {
          status[user.id] = 'pending';
        } else {
          status[user.id] = 'none';
        }
      });

      setRequestStatus(status);
    } catch (error) {
      console.error('Failed to fetch request statuses:', error);
    }
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    const filtered = users.filter(
      (user) =>
        user.name.toLowerCase().includes(query.toLowerCase()) ||
        user.username.toLowerCase().includes(query.toLowerCase())
    );
    setFilteredUsers(filtered);
  };

  const handleSendRequest = async (userId: string) => {
    try {
      await apiClient.post('/friend-requests', {
        receiverId: userId,
      });
      setRequestStatus({
        ...requestStatus,
        [userId]: 'pending',
      });
    } catch (error) {
      console.error('Failed to send friend request:', error);
    }
  };

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  if (loading || pageLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p>Loading...</p>
      </div>
    );
  }

  if (!currentUser) return null;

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
            {currentUser.avatar ? (
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="w-10 h-10 rounded-full"
              />
            ) : (
              <UserCircle className="w-10 h-10 text-muted-foreground" />
            )}
            <div>
              <p className="font-semibold text-sm">{currentUser.name}</p>
              <p className="text-xs text-muted-foreground">@{currentUser.username}</p>
            </div>
          </div>
          <Link href={`/profile/${currentUser.username}`}>
            <Button className="w-full mb-2">View Profile</Button>
          </Link>
        </Card>

        {/* Navigation */}
        <nav className="space-y-2 mb-8">
          <Link href="/">
            <button
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition ${
                'hover:bg-secondary'
              }`}
            >
              <Home className="w-5 h-5" />
              <span>Feed</span>
            </button>
          </Link>

          <Link href="/">
            <button
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition ${
                'hover:bg-secondary'
              }`}
            >
              <MessageSquare className="w-5 h-5" />
              <span>Messages</span>
            </button>
          </Link>

          <Link href="/">
            <button
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition ${
                'hover:bg-secondary'
              }`}
            >
              <Users className="w-5 h-5" />
              <span>Friends</span>
            </button>
          </Link>

          <button
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition bg-primary text-primary-foreground`}
          >
            <Search className="w-5 h-5" />
            <span>Discover</span>
          </button>
        </nav>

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
      <main className="flex-1 overflow-y-auto">
        {/* Mobile Menu Button */}
        <div className="md:hidden p-4 border-b border-border">
          <button
            onClick={() => setShowMobileMenu(!showMobileMenu)}
            className="flex items-center gap-2"
          >
            <Menu className="w-6 h-6" />
            <span>Menu</span>
          </button>
        </div>

        {/* Discover Header */}
        <div className="border-b border-border p-6 sticky top-0 bg-card">
          <h2 className="text-2xl font-bold mb-4">Discover Users</h2>
          <div className="relative">
            <Search className="absolute left-3 top-3 w-5 h-5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search by name or username..."
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        </div>

        {/* Users Grid */}
        <div className="p-6">
          {filteredUsers.length === 0 ? (
            <Card className="p-8 text-center">
              <p className="text-muted-foreground">
                {searchQuery
                  ? 'No users found matching your search'
                  : 'No users available'}
              </p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredUsers.map((user) => (
                <Card key={user.id} className="p-6 hover:shadow-lg transition">
                  <div className="text-center">
                    {/* Avatar */}
                    {user.avatar ? (
                      <img
                        src={user.avatar}
                        alt={user.name}
                        className="w-16 h-16 rounded-full mx-auto mb-4"
                      />
                    ) : (
                      <UserCircle className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                    )}

                    {/* User Info */}
                    <h3 className="font-bold text-lg mb-1">{user.name}</h3>
                    <p className="text-sm text-muted-foreground mb-3">
                      @{user.username}
                    </p>

                    {user.bio && (
                      <p className="text-sm text-muted-foreground mb-4">
                        {user.bio}
                      </p>
                    )}

                    {/* Stats */}
                    {user._count && (
                      <div className="flex justify-around mb-4 text-sm">
                        <div>
                          <p className="font-semibold">{user._count.posts}</p>
                          <p className="text-muted-foreground text-xs">Posts</p>
                        </div>
                        <div>
                          <p className="font-semibold">{user._count.friends}</p>
                          <p className="text-muted-foreground text-xs">Friends</p>
                        </div>
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex gap-2">
                      <Link href={`/profile/${user.username}`} className="flex-1">
                        <Button variant="outline" className="w-full">
                          View Profile
                        </Button>
                      </Link>

                      {requestStatus[user.id] === 'friends' ? (
                        <Button disabled className="flex-1">
                          <Check className="w-4 h-4 mr-1" />
                          Friends
                        </Button>
                      ) : requestStatus[user.id] === 'pending' ? (
                        <Button disabled className="flex-1">
                          Pending
                        </Button>
                      ) : (
                        <Button
                          onClick={() => handleSendRequest(user.id)}
                          className="flex-1"
                        >
                          <UserPlus className="w-4 h-4 mr-1" />
                          Add Friend
                        </Button>
                      )}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
