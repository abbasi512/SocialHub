# SocialHub - Complete Setup Guide

This guide will help you get the SocialHub social media platform running from scratch.

## Step 1: Prerequisites

Ensure you have the following installed:
- **Node.js**: 18.17 or higher (check with `node --version`)
- **pnpm**: Latest version (install with `npm install -g pnpm`)
- **PostgreSQL**: 12 or higher (local installation or cloud instance)
- **Git**: For cloning/version control

### Verify Installations
```bash
node --version      # Should be 18.17+
pnpm --version      # Should be latest
postgres --version  # Should be 12+
```

## Step 2: Database Setup

### Option A: Local PostgreSQL

1. **Start PostgreSQL service** (if not running):
```bash
# macOS with Homebrew
brew services start postgresql

# Windows - Start from Services
# Linux
sudo systemctl start postgresql
```

2. **Create database and user**:
```bash
psql -U postgres

# In PostgreSQL CLI:
CREATE USER socialmedia_user WITH PASSWORD 'your_secure_password';
CREATE DATABASE socialmedia WITH OWNER socialmedia_user;
GRANT ALL PRIVILEGES ON DATABASE socialmedia TO socialmedia_user;
\q  # Exit psql
```

3. **Your connection string**:
```
postgresql://socialmedia_user:your_secure_password@localhost:5432/socialmedia?schema=public
```

### Option B: Cloud PostgreSQL

**Recommended Services:**
- **Supabase** (https://supabase.com) - Free tier, easy setup
- **Railway** (https://railway.app) - Good free tier
- **Vercel Postgres** - Easy Vercel integration
- **Neon** (https://neon.tech) - Excellent free tier

**Steps:**
1. Sign up and create a new database
2. Copy the connection string from dashboard
3. Format: `postgresql://user:password@host:port/dbname?schema=public`

## Step 3: Cloudinary Setup

1. **Sign up at https://cloudinary.com** (free account available)

2. **Get your credentials**:
   - Go to Dashboard
   - Copy "Cloud Name"
   - Go to Settings → API Keys
   - Copy "API Key" and "API Secret"

3. **Note your credentials for later**

## Step 4: Project Setup

1. **Navigate to project**:
```bash
cd socialmedia-app  # or your project directory
```

2. **Install dependencies**:
```bash
pnpm install
```

This will install all required packages listed in package.json.

## Step 5: Environment Configuration

1. **Create `.env.local` file**:
```bash
cp .env.example .env.local
```

2. **Edit `.env.local` and add your values**:

```env
# Database Connection (from Step 2)
DATABASE_URL="postgresql://socialmedia_user:your_secure_password@localhost:5432/socialmedia?schema=public"

# JWT Secret - Generate a secure random string
# You can use: openssl rand -base64 32
JWT_SECRET="your-generated-secret-key-here-min-32-chars"

# Cloudinary (from Step 3)
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME="your_cloud_name"
CLOUDINARY_API_KEY="your_api_key"
CLOUDINARY_API_SECRET="your_api_secret"

# Socket.IO URL
NEXT_PUBLIC_SOCKET_URL="http://localhost:3000"
```

### Generate JWT Secret:
```bash
# macOS/Linux
openssl rand -base64 32

# Windows PowerShell
[System.Convert]::ToBase64String([System.Security.Cryptography.RNGCryptoServiceProvider]::new().GetBytes(32))
```

## Step 6: Database Initialization

1. **Create Prisma migrations**:
```bash
pnpm exec prisma migrate dev --name init
```

This will:
- Create database tables
- Generate Prisma client
- Set up all models (User, Post, Comment, etc.)

2. **Verify database** (optional):
```bash
pnpm exec prisma studio  # Opens visual database editor at http://localhost:5555
```

## Step 7: Run Development Server

```bash
pnpm dev
```

The application will start at `http://localhost:3000`

### What to see:
- Redirect to login page
- Database tables created in PostgreSQL
- No errors in terminal

## Step 8: Test the Application

### Create Account
1. Go to http://localhost:3000/signup
2. Fill in details:
   - Name: John Doe
   - Email: john@example.com
   - Username: johndoe
   - Password: password123
3. Click "Sign Up"
4. Should redirect to home page

### Create a Post
1. In textarea, type "Hello, this is my first post!"
2. Click "Post"
3. Post appears at top of feed

### Test Chat
1. Create a second account (another browser tab/private window)
2. On second account, send friend request to first
3. First account accepts
4. Go to Messages tab
5. Send a message - appears real-time in both windows

### Test Image Upload
1. Click image icon in post creation
2. Select image from computer
3. Image preview appears
4. Write caption and post
5. Image displays in post

## Step 9: Build for Production

```bash
# Build the application
pnpm build

# Start production server
pnpm start
```

Server runs on http://localhost:3000

## Troubleshooting

### "Database connection failed"
```bash
# Test connection string
psql "postgresql://user:password@host:port/dbname"

# Check PostgreSQL is running
# macOS: brew services list
# Windows: Services app
# Linux: sudo systemctl status postgresql
```

### "Prisma Client not generated"
```bash
pnpm exec prisma generate
```

### "Socket.IO connection error"
- Ensure dev server is running (`pnpm dev`)
- Check `NEXT_PUBLIC_SOCKET_URL` is correct
- Look in browser DevTools Console for errors

### "Cloudinary upload not working"
- Verify credentials in `.env.local`
- Check Cloud Name is correct (not API URL)
- Ensure API Key and Secret are from Settings page

### "Port 3000 already in use"
```bash
# Use different port
pnpm dev -- -p 3001
```

### "Module not found" errors
```bash
# Reinstall dependencies
rm -rf node_modules pnpm-lock.yaml
pnpm install
```

## Next Steps After Setup

### 1. Customize
- Change logo/branding in components
- Update colors in globals.css
- Modify database schema if needed

### 2. Add Features
- Email notifications
- Post search
- User hashtags
- Direct message groups
- User following/followers

### 3. Deploy
- Push to GitHub
- Connect to Vercel
- Set environment variables
- Deploy with one click

### 4. Monitor
- Check logs in production
- Set up error tracking (Sentry)
- Monitor database performance

## Useful Commands Reference

```bash
# Development
pnpm dev                    # Start dev server
pnpm dev -- -p 3001       # Different port

# Database
pnpm exec prisma migrate dev      # Create migration
pnpm exec prisma migrate reset    # Reset (⚠️ deletes data)
pnpm exec prisma studio          # Visual database editor
pnpm exec prisma generate        # Generate Prisma client

# Build & Production
pnpm build                  # Build for production
pnpm start                  # Start production server

# Testing
pnpm lint                   # Lint code
```

## Directory Structure Explained

```
├── app/                    # Next.js app directory (pages & API)
│   ├── api/               # API routes (backend endpoints)
│   ├── login/             # Login page
│   ├── signup/            # Sign up page
│   ├── profile/           # User profiles
│   ├── page.tsx           # Home page
│   └── layout.tsx         # Root layout wrapper
│
├── components/            # React components
│   ├── Feed.tsx           # Main feed
│   ├── PostCard.tsx       # Single post
│   ├── ChatWindow.tsx     # Chat interface
│   └── ui/                # UI component library
│
├── hooks/                 # Custom React hooks
│   ├── useAuth.ts         # Authentication hook
│   └── useSocket.ts       # WebSocket hook
│
├── lib/                   # Utilities
│   ├── auth.ts            # Auth helpers
│   ├── api-client.ts      # Axios config
│   ├── cloudinary.ts      # Upload helpers
│   └── prisma.ts          # Database client
│
├── prisma/
│   └── schema.prisma      # Database schema definition
│
└── public/                # Static files (images, icons)
```

## Security Checklist

Before going to production:

- [ ] Change JWT_SECRET to a secure random value
- [ ] Use strong database passwords
- [ ] Set database connection to HTTPS
- [ ] Use environment variables for secrets
- [ ] Enable HTTPS on domain
- [ ] Set CORS properly for your domain
- [ ] Regular database backups
- [ ] Monitor security logs
- [ ] Keep dependencies updated (`pnpm update`)

## Getting Help

1. **Check the README.md** - Has detailed API documentation
2. **Browser Console** - Check for JavaScript errors (F12)
3. **Terminal Output** - Check for server errors
4. **Prisma Studio** - Verify data in database
5. **Network Tab** - Check API requests/responses

## Support Resources

- Next.js Docs: https://nextjs.org/docs
- Prisma Docs: https://www.prisma.io/docs
- Socket.IO Docs: https://socket.io/docs
- Cloudinary Docs: https://cloudinary.com/documentation
- shadcn/ui: https://ui.shadcn.com

## Success Checklist

After completing setup, you should be able to:

- [ ] Create account and log in
- [ ] Create and delete posts
- [ ] Like and comment on posts
- [ ] Send friend requests
- [ ] Chat with friends in real-time
- [ ] See typing indicators
- [ ] View user profiles
- [ ] Upload images/videos
- [ ] See posts in feed
- [ ] Responsive on mobile

If everything works - Congratulations! Your social media platform is ready! 🎉
