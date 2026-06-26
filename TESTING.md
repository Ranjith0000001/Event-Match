# Testing Guide

## Issue: 401 Unauthorized Error

This means the frontend is not sending the authentication token correctly.

## Solution Steps:

### 1. Restart Backend Server
The backend needs to be restarted to load the new routes:

```bash
# Stop the current backend server (Ctrl+C)
# Then restart it:
cd backend
npm run dev
```

### 2. Clear Browser Storage
Open browser console (F12) and run:
```javascript
localStorage.clear()
location.reload()
```

### 3. Login Again
- Go to `http://localhost:3000`
- Login with: `admin@vendorai.com` / `Admin123!`
- This will store a fresh token

### 4. Test the Pages
After login, try accessing:
- `/dashboard/master/event-name` - Should show Event Names table
- `/dashboard/master/theme` - Should show Themes table
- `/dashboard/vendor-profile` - Should show Vendor Profile form

## Verify Backend is Running

Check if backend is running on port 5000:
```bash
curl http://localhost:5000/api/health
```

Should return: `{"status":"OK","message":"Vendor AI Engine API is running"}`

## Verify Token is Stored

In browser console:
```javascript
console.log(localStorage.getItem('token'))
console.log(localStorage.getItem('user'))
```

Both should show values (not null).

## Common Issues:

1. **Backend not running**: Make sure `npm run dev` is running in backend folder
2. **Token expired**: Tokens expire after 24 hours, login again
3. **Wrong port**: Backend should be on 5000, frontend on 3000
4. **CORS error**: Backend has CORS enabled, should work fine

## Quick Fix:

If still getting 401 errors:
1. Stop both frontend and backend
2. Clear browser cache and localStorage
3. Restart backend: `cd backend && npm run dev`
4. Restart frontend: `cd frontend && npm run dev`
5. Login fresh

The axios interceptor will automatically:
- Add `Authorization: Bearer <token>` header to all requests
- Redirect to login if token is invalid (401)