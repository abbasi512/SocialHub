# SocialHub - Modern Social Media Platform

A full-featured social media platform built with Next.js 16, TypeScript, PostgreSQL, Prisma, Socket.IO, and Cloudinary. Features user authentication, real-time messaging, post creation with media uploads, comments, likes, and friend connections.

## Features

### Core Features
- **User Authentication**: JWT-based auth with httpOnly cookies
- **User Profiles**: Customizable profiles with avatar and bio
- **Posts**: Create, edit, delete posts with image/video support
- **Comments**: Comment on posts with real-time updates
- **Likes**: Like posts and comments
- **Real-time Chat**: Socket.IO powered live messaging
- **Friend System**: Add friends with request/accept workflow
- **Responsive Design**: Mobile-first responsive UI with Tailwind CSS

## Tech Stack

### Frontend
- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS + shadcn/ui components
- **State Management**: React Hooks + Context
- **HTTP Client**: Axios
- **Real-time**: Socket.IO Client
- **UI Components**: shadcn/ui

### Backend
- **Framework**: Next.js API Routes
- **ORM**: Prisma
- **Database**: PostgreSQL
- **Authentication**: JWT + bcryptjs
- **Real-time**: Socket.IO Server
- **File Upload**: Cloudinary
- **Validation**: Zod (setup ready)

### DevOps
- **Package Manager**: pnpm
- **Build Tool**: Next.js with Turbopack
- **Runtime**: Node.js

## Getting Started

### Prerequisites
- Node.js 18+ with pnpm
- PostgreSQL database (local or cloud)
- Cloudinary account (for image/video uploads)

### Installation

1. **Clone or Extract the project**
```bash
cd socialmedia-app
```

2. **Install dependencies**
```bash
pnpm install
```

3. **Setup Environment Variables**

Copy `.env.example` to `.env.local` and fill in your credentials:

```bash
cp .env.example .env.local
```

Edit `.env.local`:
```env
# Database - Update with your PostgreSQL connection string
DATABASE_URL="postgresql://user:password@localhost:5432/socialmedia?schema=public"

# JWT - Use a strong random string (min 32 chars)
JWT_SECRET="your-super-secret-jwt-key-change-in-production-at-least-32-characters"

# Cloudinary - Get from https://cloudinary.com
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME="your-cloudinary-cloud-name"
CLOUDINARY_API_KEY="your-cloudinary-api-key"
CLOUDINARY_API_SECRET="your-cloudinary-api-secret"

# Socket.IO
NEXT_PUBLIC_SOCKET_URL="http://localhost:3000"
```

### Database Setup

1. **Create PostgreSQL Database**
```bash
createdb socialmedia
```

2. **Run Prisma Migrations**
```bash
pnpm exec prisma migrate dev --name init
```

3. **Generate Prisma Client**
```bash
pnpm exec prisma generate
```

4. **(Optional) Seed Database**
```bash
pnpm exec prisma db seed
```

### Development Server

```bash
pnpm dev
```

The application will be available at `http://localhost:3000`

### Build for Production

```bash
pnpm build
pnpm start
```

## Project Structure

```
├── app/
│   ├── api/
│   │   ├── auth/          # Authentication endpoints
│   │   ├── posts/         # Posts API
│   │   ├── comments/      # Comments API
│   │   ├── messages/      # Messages API
│   │   ├── friends/       # Friends API
│   │   ├── socket/        # Socket.IO server
│   │   └── upload/        # File upload endpoint
│   ├── login/             # Login page
│   ├── signup/            # Signup page
│   ├── profile/           # User profile pages
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Home/feed page
├── components/
│   ├── Feed.tsx           # Main feed component
│   ├── PostCard.tsx       # Individual post card
│   ├── CreatePostCard.tsx # Post creation form
│   ├── ChatWindow.tsx     # Chat interface
│   └── ui/                # shadcn/ui components
├── hooks/
│   ├── useAuth.ts         # Auth hook
│   └── useSocket.ts       # Socket.IO hook
├── lib/
│   ├── auth.ts            # Auth utilities
│   ├── api-client.ts      # Axios client
│   ├── cloudinary.ts      # Cloudinary utilities
│   └── prisma.ts          # Prisma client
├── prisma/
│   └── schema.prisma      # Database schema
├── public/                # Static assets
└── .env.local             # Environment variables
```

## Database Schema

### Users
- id, email, username, password
- name, bio, avatar, coverImage
- createdAt, updatedAt

### Posts
- id, content, imageUrl, videoUrl
- authorId (FK to Users)
- createdAt, updatedAt

### Comments
- id, content
- postId (FK to Posts), authorId (FK to Users)
- createdAt, updatedAt

### Likes
- id, postId/commentId, userId
- Supports both post and comment likes

### Messages
- id, content, senderId, receiverId
- isRead, createdAt

### FriendRequests
- id, senderId, receiverId, status
- Supports pending/accepted/rejected workflow

### Notifications
- id, type, content, userId
- relatedUserId, isRead

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Create new account
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/me` - Get current user

### Posts
- `GET /api/posts?page=1` - Get feed posts (paginated)
- `POST /api/posts` - Create post
- `GET /api/posts/[id]` - Get single post
- `DELETE /api/posts/[id]` - Delete post
- `POST /api/posts/[id]/like` - Like/unlike post
- `GET /api/posts/[id]/comments` - Get comments
- `POST /api/posts/[id]/comments` - Add comment

### Messages
- `GET /api/messages?receiverId=...` - Get conversation
- `POST /api/messages` - Send message

### Friends
- `GET /api/friends` - Get user's friends
- `GET /api/friend-requests` - Get pending requests
- `POST /api/friend-requests` - Send friend request
- `POST /api/friend-requests/[id]` - Accept/reject request

### Users
- `GET /api/users/[username]` - Get user profile

## Authentication Flow

1. User signs up → Password hashed with bcryptjs → JWT token generated
2. Token stored in httpOnly cookie (secure, not accessible to JavaScript)
3. Token validated on every protected API request
4. Logout clears the cookie

## Real-time Features

### Socket.IO Events
- `user:join` - User comes online
- `user:online` - Broadcast user online status
- `user:offline` - Broadcast user offline status
- `message:send` - Send message via socket
- `message:receive` - Receive message
- `user:typing` - Typing indicator
- `user:stop-typing` - Stop typing indicator

## File Uploads

### Cloudinary Integration
- Images and videos uploaded to Cloudinary
- URLs stored in database
- Automatic optimization and CDN delivery
- Supports image transformation

To setup Cloudinary:
1. Sign up at https://cloudinary.com
2. Get Cloud Name, API Key, API Secret from dashboard
3. Add to `.env.local`

## Deployment

### Vercel (Recommended)
1. Push code to GitHub
2. Connect repository to Vercel
3. Set environment variables in Vercel dashboard
4. Database: Use Vercel Postgres, Supabase, or external PostgreSQL
5. Deploy

### Other Platforms
- Railway
- Render
- Fly.io
- AWS EC2

## Security Best Practices

- Passwords hashed with bcryptjs (10 salt rounds)
- JWT tokens with expiry (7 days)
- httpOnly cookies (not accessible to XSS)
- CORS configured
- Input validation on API routes
- Environment variables for secrets
- SQL injection prevention via Prisma ORM

## Troubleshooting

### Database Connection Issues
```bash
# Test connection
pnpm exec prisma db execute --stdin < test.sql

# Reset database
pnpm exec prisma migrate reset
```

### Socket.IO Connection Failed
- Check `NEXT_PUBLIC_SOCKET_URL` in `.env.local`
- Ensure development server is running
- Check browser console for CORS errors

### Cloudinary Upload Errors
- Verify cloud name, API key, API secret
- Check file size limits
- Ensure file format is supported

### Authentication Issues
- Clear cookies in browser (DevTools → Application)
- Check JWT_SECRET is set
- Verify database has users table

## Environment Variables Reference

```env
# PostgreSQL Connection String
DATABASE_URL="postgresql://user:password@host:port/dbname?schema=public"

# JWT Secret (minimum 32 characters, use strong random string)
JWT_SECRET="your-secret-key-min-32-chars-long-and-random"

# Cloudinary Configuration
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME="xyz123"
CLOUDINARY_API_KEY="abc123"
CLOUDINARY_API_SECRET="xyz789"

# Socket.IO URL (for real-time chat)
NEXT_PUBLIC_SOCKET_URL="http://localhost:3000"  # Local development
# NEXT_PUBLIC_SOCKET_URL="https://yourdomain.com"  # Production
```

## Performance Optimization

- Pagination on posts (10 per page)
- Image optimization via Cloudinary
- Socket.IO connection pooling
- Database indexes on foreign keys
- Lazy loading components

## Future Enhancements

- Direct message groups
- Post sharing/retweets
- Notifications system
- User search
- Trending posts
- Hashtags and tagging
- Image filters
- Post editing
- Email notifications
- Two-factor authentication
- Dark mode toggle

## Contributing

This is a complete starter template. Feel free to extend with additional features.

## Support

For issues or questions:
1. Check the troubleshooting section
2. Review API endpoint documentation
3. Check browser console for errors
4. Check server logs

## License

MIT

## Created with

- Next.js 16
- Prisma ORM
- PostgreSQL
- Socket.IO
- Cloudinary
- shadcn/ui
- Tailwind CSS
#   S o c i a l H u b  
 