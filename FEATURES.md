# SocialHub Features Documentation

## New Features Added

### 1. Discover Users Page
**Location**: `/discover`

Users can now:
- Browse all available users on the platform
- Search for users by name or username
- View user profiles with stats (posts count, friends count)
- Send friend requests to non-friends
- See request status (pending, friends, or add button)

**Features**:
- Real-time search filtering
- User cards with avatars and bio
- Action buttons for friend management
- Mobile-responsive grid layout

### 2. Friend Request System Enhancements
**Features**:
- Send friend requests from discovery page or user profiles
- Accept/reject friend requests in sidebar
- Track pending request status
- Prevent duplicate requests

**API Endpoints**:
- `POST /api/friend-requests` - Send friend request
- `GET /api/friend-requests` - Get incoming requests
- `PUT /api/friend-requests/[id]` - Accept/reject request
- `GET /api/friends` - Get friends list

### 3. User Profiles with Profile Picture Upload
**Location**: `/profile/[username]`

**Features**:
- View any user's profile
- Upload/change profile picture (own profile only)
- Edit bio/about section (own profile only)
- See user stats (posts, friends)
- Send friend requests to other users
- View all user posts

**Profile Picture Upload**:
- Click the upload icon on your profile picture
- Cloudinary integration for storage
- Drag and drop or file selection support
- Real-time preview

**Bio Management**:
- Click "Edit Bio" button
- Inline editing with save/cancel
- Character limit support (optional)

### 4. User Discovery API
**Endpoint**: `GET /api/users`

Returns all platform users with counts:
```json
{
  "users": [
    {
      "id": "user-id",
      "username": "john_doe",
      "name": "John Doe",
      "avatar": "image-url",
      "bio": "I love coding",
      "_count": {
        "posts": 15,
        "friends": 32
      }
    }
  ]
}
```

## How to Use

### 1. View All Users
1. Click "Discover" in the sidebar
2. Browse user cards or search for specific users
3. Click "View Profile" or "Add Friend"

### 2. Send Friend Request
**From Discovery Page**:
- Click "Add Friend" button on any user card
- Button changes to "Pending" while request is being sent

**From User Profile**:
- Visit user profile via discovery or search
- Click "Add Friend" button
- Request is sent immediately

### 3. Manage Friend Requests
**Incoming Requests**:
- View in "Friend Requests" panel in sidebar
- Click "Accept" to add as friend
- Requests automatically disappear once acted upon

### 4. Upload Profile Picture
1. Go to your profile (click "View Profile" or `/profile/your-username`)
2. Click the upload icon on your avatar
3. Select an image from your computer
4. Wait for upload to complete
5. Image appears automatically

### 5. Edit Your Bio
1. Go to your profile
2. Click "Edit Bio" button
3. Type or paste your bio
4. Click "Save" to confirm or "Cancel" to discard

## API Integration Details

### Profile Picture Upload Flow
```
1. Client selects image
2. Image sent to /api/upload endpoint
3. Uploaded to Cloudinary
4. Secure URL returned to client
5. URL sent to /api/users/[username] PUT endpoint
6. User profile updated in database
```

### Friendship Status Checks
When viewing a profile, the API automatically checks:
- If you're already friends (`isFriend`)
- If you've sent a pending request (`hasRequestSent`)
- Request status is returned in profile response

## Environment Setup

### Cloudinary Setup (for profile pictures)
1. Create free account at [cloudinary.com](https://cloudinary.com)
2. Get your cloud name, API key, and API secret
3. Add to `.env.local`:
   ```
   NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your-cloud-name
   CLOUDINARY_API_KEY=your-api-key
   CLOUDINARY_API_SECRET=your-api-secret
   ```
4. Restart development server

### Database Update
The existing Prisma schema already supports all these features:
- `User` model with avatar and bio fields
- `FriendRequest` model for pending requests
- `Friendship` model for confirmed friends

## UI/UX Details

### Discovery Page Layout
- **Desktop**: 3-column grid of user cards
- **Tablet**: 2-column grid
- **Mobile**: 1-column list

### Responsive Components
- Sidebar collapses on mobile
- Search bar adapts to screen size
- User cards scale appropriately
- Action buttons stack on mobile

## Error Handling

### Profile Picture Upload Errors
- File type validation (images only)
- File size checks
- Network error handling with user feedback
- Upload state indicators

### Friend Request Errors
- Duplicate request prevention
- Already friends check
- User not found handling
- Permission validation

## Performance Optimizations

- User list cached with search
- Lazy load profile pictures
- Pagination ready (20 users per page in discovery)
- Efficient database queries with Prisma

## Future Enhancements

Potential additions:
- Block users
- User recommendations
- Mutual friends display
- Advanced user search filters
- User badge/verification system
- Activity status indicators
