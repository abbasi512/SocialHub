# Integration Guide - Discover & Profile Features

This guide explains how to set up and use the new friend discovery and profile features.

## Quick Start

### 1. Database Setup
The Prisma schema already includes all required fields. No migration needed unless you're starting fresh:

```bash
pnpm exec prisma migrate dev --name init
```

### 2. Cloudinary Setup (Required for Profile Pictures)

#### Step 1: Create Cloudinary Account
1. Go to [cloudinary.com](https://cloudinary.com)
2. Sign up for a free account
3. Verify your email

#### Step 2: Get Your Credentials
1. Go to Dashboard after login
2. Find your "Cloud Name" at the top
3. Click "Settings" > "API Keys"
4. Copy your API Key
5. Click "Generate" next to API Secret and copy it

#### Step 3: Add to Environment Variables
Update `.env.local`:
```env
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your-cloud-name-here
CLOUDINARY_API_KEY=your-api-key-here
CLOUDINARY_API_SECRET=your-api-secret-here
```

#### Step 4: Restart Development Server
```bash
# Stop the server (Ctrl+C)
pnpm dev
```

### 3. Test the Features

#### Test Discovery Page
1. Create 2 test accounts
2. Log in with first account
3. Click "Discover" in sidebar
4. See the second user
5. Click "Add Friend" button
6. Log in with second account
7. See pending request in sidebar
8. Click "Accept"

#### Test Profile Picture Upload
1. Log in to your account
2. Click "View Profile" in sidebar
3. Click upload icon on profile picture
4. Select an image
5. Image uploads and displays immediately

#### Test Profile Bio
1. On your profile
2. Click "Edit Bio"
3. Type some text
4. Click "Save"
5. Bio appears on profile

#### Test Friend Requests
1. From discovery page, send requests to multiple users
2. Log in as those users
3. See requests in "Friend Requests" panel
4. Accept or reject them

## File Structure

### New Files Created
```
app/
├── discover/
│   └── page.tsx              # Main discovery page
└── api/
    └── users/
        └── route.ts          # Get all users endpoint

app/profile/[username]/
├── page.tsx                  # Updated with upload & bio edit

FEATURES.md                    # Feature documentation
INTEGRATION_GUIDE.md          # This file
.env.local                    # Environment variables
```

### Modified Files
- `app/page.tsx` - Added "Discover" navigation link
- `app/api/users/[username]/route.ts` - Added PUT endpoint & friend status
- `package.json` - Added cloudinary dependency
- `.env.local` - Environment configuration

## API Endpoints

### Get All Users
```
GET /api/users
Authentication: Required (JWT token)
Response: { users: User[] }
```

### Get User Profile
```
GET /api/users/[username]
Authentication: Required
Response: { 
  user: UserProfile,
  isFriend: boolean,
  hasRequestSent: boolean
}
```

### Update User Profile
```
PUT /api/users/[username]
Authentication: Required
Body: { bio?: string, avatar?: string }
Response: { user: User }
```

### Send Friend Request
```
POST /api/friend-requests
Authentication: Required
Body: { receiverId: string }
Response: { request: FriendRequest }
```

### Get Incoming Requests
```
GET /api/friend-requests
Authentication: Required
Response: { requests: FriendRequest[] }
```

### Accept/Reject Friend Request
```
PUT /api/friend-requests/[id]
Authentication: Required
Body: { action: 'accept' | 'reject' }
Response: { request: FriendRequest }
```

### Upload File
```
POST /api/upload
Authentication: Required
Body: FormData with file
Response: { url: string, publicId: string }
```

## Troubleshooting

### Profile Picture Not Uploading
**Problem**: Upload fails or hangs
**Solutions**:
1. Check Cloudinary credentials in `.env.local`
2. Ensure file is an image (jpg, png, gif, webp)
3. Check file size (< 10MB recommended)
4. Look at browser console for errors
5. Verify internet connection

### Friend Requests Not Appearing
**Problem**: Sent requests don't show up
**Solutions**:
1. Check database connection
2. Verify token is valid (JWT)
3. Refresh page to see updated status
4. Check browser console for API errors

### Discovery Page Shows No Users
**Problem**: Blank user list
**Solutions**:
1. Create more user accounts
2. Check database has users
3. Verify API endpoint works: `GET /api/users`
4. Check authentication token

### 404 Errors on Profile Update
**Problem**: PUT request fails with 404
**Solutions**:
1. Ensure you're on your own profile to edit
2. Username must match URL parameter
3. Check route file exists at correct path
4. Verify Prisma schema has bio field

## Database Schema

The following schema is used (already in prisma/schema.prisma):

```prisma
model User {
  id            String    @id @default(cuid())
  email         String    @unique
  username      String    @unique
  name          String?
  bio           String?         // NEW
  avatar        String?         // NEW
  coverImage    String?
  password      String
  posts         Post[]
  comments      Comment[]
  likes         Like[]
  friends       Friendship[]    @relation("friender")
  friendOf      Friendship[]    @relation("friendee")
  sentRequests  FriendRequest[] @relation("sender")
  receivedRequests FriendRequest[] @relation("receiver")
  messages      Message[]
  createdAt     DateTime  @default(now())
}

model FriendRequest {
  id        String   @id @default(cuid())
  sender    User     @relation("sender", fields: [senderId], references: [id])
  senderId  String
  receiver  User     @relation("receiver", fields: [receiverId], references: [id])
  receiverId String
  createdAt DateTime @default(now())

  @@unique([senderId, receiverId])
}

model Friendship {
  frienderId String
  friendee   User    @relation("friendee", fields: [friendeeId], references: [id])
  friendeeId String
  friender   User    @relation("friender", fields: [frienderId], references: [id])
  createdAt  DateTime @default(now())

  @@id([frienderId, friendeeId])
}
```

## Performance Notes

- User list is fetched once and cached client-side
- Search is performed in-browser for instant results
- Profile pictures are optimized by Cloudinary
- API calls use proper error handling and loading states

## Security Considerations

1. **Authentication**: All endpoints require valid JWT token
2. **Authorization**: Users can only edit their own profile
3. **File Upload**: Validated on both client and server
4. **Cloudinary**: Uses secure signed uploads
5. **Database**: Prisma prevents SQL injection

## Next Steps

### You can now:
- ✅ Discover and connect with users
- ✅ Upload profile pictures
- ✅ Edit your bio
- ✅ Manage friend requests
- ✅ View user profiles

### Future Features to Add:
- Block users
- User recommendations algorithm
- Search with filters
- Batch friend operations
- User verification badges
- Activity feed with friend actions

## Need Help?

1. Check console for errors: `F12 > Console tab`
2. Verify all environment variables are set
3. Ensure database is running
4. Check Cloudinary account is active
5. Review FEATURES.md for feature details

## Support

For detailed features, see `FEATURES.md`
For main setup, see `README.md`
For database help, see `SETUP_GUIDE.md`
