# Quick Start Guide - New Features

## 5-Minute Setup

### Step 1: Install & Run
```bash
pnpm install
pnpm dev
```

### Step 2: Setup Cloudinary (2 minutes)
1. Go to https://cloudinary.com (free account)
2. Get your Cloud Name, API Key, and API Secret
3. Add to `.env.local`:
```env
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
```
4. Restart dev server (`Ctrl+C`, then `pnpm dev`)

### Step 3: Create Test Accounts
1. Go to http://localhost:3000
2. Sign up with first account
3. Sign up with second account in incognito window

### Step 4: Try New Features
1. Click "Discover" in sidebar
2. See all users (should see test user)
3. Click "Add Friend" button
4. Switch to other account
5. See friend request in sidebar
6. Click "Accept"
7. Go to profile, click upload icon
8. Upload a profile picture

## Features Quick Reference

### 🔍 Discover Users
- **Location**: Click "Discover" in sidebar
- **What it does**: Shows all users on platform
- **Search**: Type name to filter
- **Actions**: View Profile, Add Friend

### 👤 View Profiles
- **Location**: Click user card or "View Profile"
- **What you see**: Posts, stats, bio
- **Other user profile**: Shows "Add Friend" or "Friends"
- **Your profile**: Shows "Edit Bio" and upload button

### 📸 Upload Profile Picture
- **Location**: Click upload icon on your avatar
- **Files**: Images only (jpg, png, gif, webp)
- **Size**: Under 10MB
- **Result**: Instant display on profile

### ✍️ Edit Your Bio
- **Location**: "Edit Bio" button on your profile
- **How to save**: Click "Save" button
- **How to cancel**: Click "Cancel" button

### 👥 Friend Requests
- **Incoming**: Sidebar "Friend Requests" panel
- **Accept**: Click "Accept" button
- **Pending**: Shows in "Pending" status on discovery

## Key Files to Know

```
/discover              → User discovery page
/profile/[username]    → User profiles
/api/upload           → Image upload
/api/users            → User list & profile data
/api/friend-requests  → Friend requests
```

## Troubleshooting

### Profile Picture Won't Upload
- Check Cloudinary credentials in `.env.local`
- Ensure file is an image
- File must be under 10MB

### No Users Showing in Discover
- Create more accounts (need 2+)
- Refresh the page
- Check browser console (F12) for errors

### Friend Requests Not Working
- Ensure you're logged in
- Check JWT token is valid
- Refresh to see latest status

## Keyboard Shortcuts

- `Ctrl+K` or `Cmd+K` - Search users (if implemented)
- `Escape` - Close modals

## Mobile Tips

- Swipe sidebar from left to open menu
- Tap user card to view profile
- Long-press "Add Friend" for more options

## Performance Tips

- First load may take a moment
- Images are cached by browser
- Search works instantly (client-side)
- Refresh for latest data

## Account Management

### Create Account
1. Go to /signup
2. Fill in details
3. Create account

### Login
1. Go to /login
2. Enter credentials
3. Auto-redirected to feed

### Logout
1. Click logout button in sidebar

### Delete Account
Not yet implemented - use database directly if needed

## Social Features

### Post (From Feed)
1. Click "Feed" in sidebar
2. Write in text box
3. Add image (optional)
4. Post appears instantly

### Like Post
1. Find post in feed
2. Click heart icon
3. Like count increases

### Comment
1. Click comment icon
2. Type comment
3. Comment appears below post

### Chat
1. Click "Messages" in sidebar
2. Select friend
3. Type message
4. Send (real-time with Socket.IO)

## Navigation Guide

```
Sidebar Menu:
├── Home (Feed)
├── Messages (Chat)
├── Friends (Friend list)
└── Discover (New users)

Profile Menu:
├── View Profile (Your profile)
├── Logout
```

## Common Tasks

### Send Friend Request
1. Click "Discover"
2. Find user
3. Click "Add Friend"
Done! ✓

### Accept Friend Request
1. Check sidebar notifications
2. Click "Accept" on request
Done! ✓

### Change Profile Picture
1. Go to profile
2. Click upload icon
3. Select image
4. Wait for upload
Done! ✓

### Update Bio
1. Go to profile
2. Click "Edit Bio"
3. Type bio
4. Click "Save"
Done! ✓

### Find Specific User
1. Click "Discover"
2. Use search box
3. Type name/username
4. Results filter instantly
Done! ✓

## API Testing

### Test User List
```bash
curl -H "Cookie: token=YOUR_JWT" \
  http://localhost:3000/api/users
```

### Test Profile Upload
```bash
curl -X POST \
  -H "Cookie: token=YOUR_JWT" \
  -F "file=@image.jpg" \
  http://localhost:3000/api/upload
```

## FAQ

**Q: Can I upload videos?**
A: Currently images only. Videos can be added with Cloudinary support.

**Q: How many users can I have?**
A: Unlimited. Database scales with Prisma.

**Q: Is this real-time?**
A: Chat is real-time (Socket.IO). Posts/friends update on refresh.

**Q: Can I edit posts?**
A: Not yet. Can delete and repost.

**Q: How do I block users?**
A: Not implemented yet. Coming soon!

**Q: Can I see who viewed my profile?**
A: Not implemented yet. Coming soon!

## Next Steps

1. Create your account
2. Explore Discover page
3. Connect with friends
4. Upload profile picture
5. Write posts
6. Start chatting!

## Getting Help

1. **Check docs**: FEATURES.md, INTEGRATION_GUIDE.md
2. **Check console**: F12 → Console tab
3. **Check errors**: Look for red error messages
4. **Restart server**: Ctrl+C, then `pnpm dev`
5. **Clear cache**: Hard refresh (Ctrl+Shift+R)

## What's Included

✅ User discovery
✅ Friend management
✅ Profile pictures
✅ Bio editing
✅ Posts & feed
✅ Comments
✅ Likes
✅ Real-time chat
✅ Notifications
✅ Authentication

## What's Coming

🔜 User blocking
🔜 Advanced search
🔜 User recommendations
🔜 Stories/status
🔜 Group chats
🔜 Video calls
🔜 Dark mode
🔜 Themes

## Database

Data stored in PostgreSQL via Prisma ORM:
- Users & profiles
- Posts & comments
- Friend relationships
- Messages
- Notifications

## Code Quality

- ✅ Full TypeScript
- ✅ Error handling
- ✅ Form validation
- ✅ Loading states
- ✅ Mobile responsive
- ✅ Accessible UI

## Production Checklist

Before deploying:
- [ ] Update environment variables
- [ ] Setup PostgreSQL (production)
- [ ] Setup Cloudinary
- [ ] Enable HTTPS
- [ ] Setup monitoring
- [ ] Configure backups
- [ ] Test all features
- [ ] Performance test

## Support

📖 Documentation: See .md files in root
🐛 Bug reports: Check console (F12)
💬 Questions: Review FEATURES.md & INTEGRATION_GUIDE.md

---

**Happy building! 🚀**

Need help? Start with INTEGRATION_GUIDE.md for detailed setup instructions.
