# Understanding the Friendship System

## What is "Friendship"?

Friendship in your SocialHub application is a **connection between two users**. It works in two stages:

### 1. Friend Request Stage
When you add someone as a friend, a `FriendRequest` record is created with status `'pending'`.

### 2. Acceptance Stage
When the other user accepts the request, two things happen:
- The `FriendRequest` status changes to `'accepted'`
- Both users are added to each other's `friends` list

## Database Models

### The Friendship Flow Uses Two Database Concepts:

#### A. FriendRequest Model (Tracks Requests)
```prisma
model FriendRequest {
  id        String     @id
  status    String     @default("pending")  // pending, accepted, rejected
  senderId  String     // Who sent the request
  receiverId String    // Who received the request
}
```

#### B. User Friends Relationship (Tracks Connections)
```prisma
model User {
  friends    User[]  @relation("Friends")  // Users this person is friends with
  friendOf   User[]  @relation("Friends")  // Users who are friends with this person
}
```

## How It Works

### Scenario 1: User A wants to be friends with User B

**Step 1: Send Friend Request**
```typescript
// Creates a FriendRequest with status "pending"
await prisma.friendRequest.create({
  data: {
    senderId: "userA_id",
    receiverId: "userB_id",
    status: "pending"
  }
});
```

**Step 2: User B Accepts**
```typescript
// Updates status to "accepted"
await prisma.friendRequest.update({
  where: { id: "requestId" },
  data: { status: "accepted" }
});

// Adds both to each other's friends list
await prisma.user.update({
  where: { id: "userA_id" },
  data: { friends: { connect: { id: "userB_id" } } }
});

await prisma.user.update({
  where: { id: "userB_id" },
  data: { friends: { connect: { id: "userA_id" } } }
});
```

## API Endpoints

### 1. Send Friend Request
**Endpoint:** `POST /api/friend-requests`
**Payload:**
```json
{
  "receiverId": "otherUserId"
}
```

### 2. View Pending Requests
**Endpoint:** `GET /api/friend-requests`
**Returns:** List of pending friend requests

### 3. Accept/Reject Request
**Endpoint:** `POST /api/friend-requests/{id}`
**Payload:**
```json
{
  "action": "accept" // or "reject"
}
```

## Checking Friendship Status

### In the User Profile:

```typescript
// Check if they are friends (accepted request in either direction)
const acceptedRequest = await prisma.friendRequest.findFirst({
  where: {
    status: 'accepted',
    OR: [
      {
        senderId: currentUserId,
        receiverId: otherUserId,
      },
      {
        senderId: otherUserId,
        receiverId: currentUserId,
      },
    ],
  },
});

const isFriend = !!acceptedRequest;

// Check if request is pending
const pendingRequest = await prisma.friendRequest.findFirst({
  where: {
    status: 'pending',
    senderId: currentUserId,
    receiverId: otherUserId,
  },
});

const hasRequestSent = !!pendingRequest;
```

## Three Possible States for Any User Relationship

1. **Not Connected**
   - No FriendRequest record exists
   - Not in each other's `friends` lists
   - Show "Add Friend" button

2. **Pending Request**
   - FriendRequest exists with status `'pending'`
   - User A sent it to User B
   - Show "Request Sent" button (disabled)

3. **Friends**
   - FriendRequest exists with status `'accepted'`
   - Both users are in each other's `friends` lists
   - Show "Friends" button

## Issues Fixed

### Issue 1: Non-existent Friendship Model ❌
The old code tried to use `prisma.friendship.findFirst()` but this model doesn't exist in the schema.

**Solution:** Use `prisma.friendRequest.findFirst()` to check if users are connected.

### Issue 2: Token Not Being Sent ❌
The authentication wasn't working properly.

**Solution:** Fixed cookie name from `authToken` to `token` throughout the codebase.

### Issue 3: jsonwebtoken Version Error ❌
Package.json specified `^9.1.2` but max available version is `9.0.3`.

**Solution:** Updated to `^9.0.3` in package.json.

## Summary

- **FriendRequest** = The request/invitation record
- **User.friends** = The actual friendship connection
- **Status** = Determines if it's pending or accepted
- **Bidirectional** = Both users must be added to each other's friends list

This creates a simple, intuitive friendship system similar to Facebook!
