# Token Authentication Fix

## Problem You Had
The application wasn't sending the authentication token with API requests, causing profile updates and other authenticated endpoints to fail with "no token" errors.

## What Was Fixed

### 1. Cookie Name Consistency
- **Before**: Auth utilities used cookie name `authToken`, but API endpoints looked for `token`
- **After**: Standardized to `token` across all files

**Files Updated:**
- `lib/auth.ts` - Changed `COOKIE_NAME` from `'authToken'` to `'token'`

### 2. Token Cookie Setting in Responses
- **Before**: Used `setAuthCookie()` function which sometimes didn't work properly
- **After**: Now setting the token directly in the response object with proper configuration

**Files Updated:**
- `app/api/auth/login/route.ts` - Set token in response cookie
- `app/api/auth/signup/route.ts` - Set token in response cookie

### 3. Axios Configuration
Already correct - `withCredentials: true` in `lib/api-client.ts` ensures cookies are automatically sent with every request.

## How It Works Now

```
User Login/Signup
    ↓
Server generates JWT token
    ↓
Server sets httpOnly cookie with token name "token"
    ↓
Browser stores cookie (secure, httpOnly, 7-day expiry)
    ↓
Axios automatically sends cookie with every request
    ↓
Server reads "token" from request.cookies.get('token')
    ↓
Profile updates, friend requests, uploads all work!
```

## Testing the Fix

1. **Clear Browser Cookies**
   - Open DevTools → Application → Cookies → Delete all

2. **Sign Up or Login**
   - Create new account or login
   - Check DevTools → Application → Cookies → See "token" cookie

3. **Try Profile Update**
   - Go to your profile
   - Upload avatar or edit bio
   - Should work without errors!

4. **Try Other Protected Actions**
   - Add friend from Discover page
   - Accept friend request
   - Create a post
   - All should work with token

## If Issues Persist

### Check 1: Browser Cookies
```
DevTools → Application → Cookies → localhost:3000
Look for: "token" cookie with httpOnly, Secure flags
```

### Check 2: Network Tab
```
DevTools → Network
Make a request (upload avatar, edit bio)
Click the request
Look for: Cookie header includes "token=..."
```

### Check 3: Server Logs
```
pnpm dev
Make a request
Check console for: "token: [actual-token-value]"
```

### Check 4: JWT Secret
```
.env.local must have:
JWT_SECRET=your-32-character-secret

Generate with:
openssl rand -base64 32
```

## Key Changes Summary

| File | Change | Reason |
|------|--------|--------|
| `lib/auth.ts` | `COOKIE_NAME = 'token'` | Consistency with API expectations |
| `app/api/auth/login/route.ts` | Set token in response cookie | Ensures cookie is set properly |
| `app/api/auth/signup/route.ts` | Set token in response cookie | Ensures cookie is set properly |

## No Breaking Changes
- All existing functionality preserved
- Backwards compatible
- No frontend changes needed
- Axios already configured correctly

Everything should work now! If you still have issues:
1. Clear cookies and login again
2. Check DevTools for "token" cookie
3. Verify JWT_SECRET in .env.local
