# Login Debug Guide

## Test Credentials
- **Managing Director 1**: `md@lunatech.co.ke` / `password123`
- **Managing Director 2**: `md2@lunatech.co.ke` / `password123`
- **Branch Manager**: `manager@lunatech.co.ke` / `password123`
- **Cashier**: `cashier@lunatech.co.ke` / `password123`

## Expected Redirects by Role
- `MANAGING_DIRECTOR` → `/management/admin/dashboard`
- `BRANCH_MANAGER` → `/management/branchmanager/dashboard`
- `CASHIER` → `/sales`
- `ACCOUNTANT` → `/reports`
- `HR` → `/employees`
- `ADMIN` → `/admin`

## Debug Steps

### 1. Clear Browser Data
Before testing:
1. Open DevTools (F12)
2. Go to Application tab
3. Clear all cookies for localhost
4. Clear localStorage
5. Refresh the page

### 2. Check Console Logs
After submitting login form, you should see these logs **in order**:

#### Browser Console:
```
🔐 Login attempt started { email: "..." }
📡 Response received { status: 200, ok: true }
📦 Response data { hasUser: true, hasToken: true, error: undefined }
💾 Data stored in localStorage { role: "..." }
🚀 Redirecting to /management/admin/dashboard
```

#### Terminal (Server):
```
🔐 [LOGIN] Attempt for: md@lunatech.co.ke
✅ [LOGIN] User found: { id: '...', email: '...', role: 'MANAGING_DIRECTOR' }
✅ [LOGIN] Password verified
🍪 [LOGIN] Cookie set for: md@lunatech.co.ke
✅ [LOGIN] Success! Returning response
🔍 [MIDDLEWARE] Checking: /management/admin/dashboard
🍪 [AUTH] Cookie check: Token found
✅ [AUTH] Session verified: { email: '...', role: 'MANAGING_DIRECTOR' }
✅ [MIDDLEWARE] Allowing request to: /management/admin/dashboard
```

### 3. Common Issues

#### Issue: "User not found"
- **Cause**: Database not seeded or wrong email
- **Fix**: Run `npm run db:seed`

#### Issue: "Invalid password"
- **Cause**: Wrong password or bcrypt mismatch
- **Fix**: Use `password123` or re-seed database

#### Issue: Login succeeds but stays on login page
- **Causes**:
  1. Cookie not being set
  2. Middleware rejecting the request
  3. JavaScript redirect not working

**Check These:**
```javascript
// In browser console after login:
localStorage.getItem('token') // Should show JWT
localStorage.getItem('user') // Should show user object
document.cookie // Should contain auth_token
```

#### Issue: Redirects to /login immediately after login
- **Cause**: Middleware not reading cookie
- **Fix**: Check middleware logs for "No token" message

### 4. Manual Cookie Check
After login, in DevTools:
1. Go to Application → Cookies → http://localhost:3000
2. Look for cookie named `auth_token`
3. Should have:
   - HttpOnly: ✓
   - SameSite: Lax
   - Path: /

### 5. Test Without Middleware
Temporarily bypass middleware to test if the issue is there:

1. Navigate directly to dashboard URL after login
2. Check if page loads or redirects

## Quick Fix Checklist

- [ ] Database is seeded (`npm run db:seed`)
- [ ] Dev server is running (`npm run dev`)
- [ ] Browser cookies/localStorage are cleared
- [ ] Using correct email/password
- [ ] Console shows no errors
- [ ] Network tab shows 200 response from /api/auth/login
- [ ] Response includes `token` and `user` fields
- [ ] Cookie is set (check Application tab)

## If Still Not Working

1. **Stop the dev server** (Ctrl+C)
2. **Clear .next folder**: `rm -rf .next` (or delete manually)
3. **Reinstall dependencies if needed**: `npm install`
4. **Restart server**: `npm run dev`
5. **Hard refresh browser**: Ctrl+Shift+R
6. **Try in incognito/private window**

## Expected Flow
```
1. User enters credentials
2. POST /api/auth/login
3. API validates credentials
4. API generates JWT token
5. API sets auth_token cookie (HttpOnly)
6. API returns user data + token
7. Frontend stores token in localStorage
8. Frontend redirects with window.location.href
9. Middleware intercepts new request
10. Middleware reads auth_token cookie
11. Middleware verifies JWT
12. Middleware allows access to dashboard
13. Dashboard page loads
```
