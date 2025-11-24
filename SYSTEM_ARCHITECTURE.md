# System Architecture Overview

## 🏗️ How Everything Works Together

### High-Level Flow

```
User Opens Website
    ↓
Root Layout (app/layout.js)
    ├─→ Conditional Header (shows if NOT on dashboard/auth pages)
    ├─→ AuthProvider (manages session state)
    └─→ Page Content
         ├─→ If NOT logged in: Shows Login button in header
         └─→ If logged in: Shows User menu in header
```

### Authentication Flow Diagram

```
┌─────────────────┐
│  User Visits   │
│   /login page   │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Enter Email &  │
│    Password     │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Form Validates │
│  (email format, │
│   not empty)    │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Call login()   │
│  from context   │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  API Call to    │
│  /auth/login    │
└────────┬────────┘
         │
    ┌────┴────┐
    │         │
    ▼         ▼
Success    Error
    │         │
    │         └─→ Show error message
    │
    ▼
┌─────────────────┐
│ Store token &   │
│ user in         │
│ localStorage    │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Redirect to /   │
│ (home page)     │
└─────────────────┘
```

### Route Protection Flow

```
User Tries to Access /dashboard
    ↓
Dashboard Layout Checks: isAuthenticated?
    ├─→ NO: Redirect to /login
    └─→ YES: Show dashboard content
```

### Session Persistence

```
Page Refresh
    ↓
AuthProvider loads
    ↓
Reads localStorage
    ├─→ token exists? → Set user state
    └─→ no token? → User state = null
```

---

## 📁 File Responsibilities

### Core Files

| File | Responsibility |
|------|---------------|
| `app/layout.js` | Root layout, wraps entire app with AuthProvider |
| `contexts/auth-context.jsx` | Manages authentication state, API calls |
| `lib/api.js` | All API integration functions (ready to use) |
| `components/header.jsx` | Main website header with navigation |
| `components/user-menu.jsx` | Login button / User dropdown menu |

### Page Files

| File | What It Does |
|------|--------------|
| `app/page.js` | Home page - landing after login |
| `app/login/page.jsx` | Login form with validation |
| `app/password-reset/page.jsx` | Password reset form |
| `app/dashboard/layout.jsx` | Dashboard sidebar + header layout |
| `app/dashboard/page.jsx` | Dashboard home with summary cards |

---

## 🔄 Data Flow

### Login Data Flow

```
1. User types email/password
   ↓
2. Form validates (client-side)
   ↓
3. Calls: authContext.login(email, password)
   ↓
4. login() calls: loginAPI(email, password)
   ↓
5. API returns: { token, user }
   ↓
6. login() stores in localStorage
   ↓
7. login() updates state: setUser(user)
   ↓
8. Component re-renders with user data
   ↓
9. Redirects to home page
```

### Session Check Flow

```
1. Page loads
   ↓
2. AuthProvider initializes
   ↓
3. useEffect runs
   ↓
4. Reads: localStorage.getItem('token')
   ↓
5. If token exists:
   - Parse user from localStorage
   - setUser(user)
   ↓
6. Component uses: isAuthenticated = !!user
```

---

## 🎯 Key Concepts

### 1. Context API (React)
- **What:** Global state management for authentication
- **Where:** `contexts/auth-context.jsx`
- **Why:** Share auth state across all components
- **How:** `useAuth()` hook provides access

### 2. localStorage
- **What:** Browser storage that persists across sessions
- **Stores:** Token and user data
- **Why:** Keep user logged in after page refresh
- **Location:** Managed in `auth-context.jsx`

### 3. Route Protection
- **What:** Prevent access to pages without authentication
- **How:** Check `isAuthenticated` before rendering
- **Where:** Dashboard layout and individual pages

### 4. Conditional Rendering
- **What:** Show different content based on auth state
- **Examples:**
  - Header: Login button vs User menu
  - Home page: Welcome message vs Dashboard link
  - Routes: Show content vs Redirect to login

---

## 🔌 API Integration Points

### Where APIs Are Called

1. **Login:** `contexts/auth-context.jsx` → `login()` function
2. **Password Reset Request:** `contexts/auth-context.jsx` → `resetPasswordRequest()` function
3. **Password Reset:** `contexts/auth-context.jsx` → `resetPassword()` function
4. **Logout:** `contexts/auth-context.jsx` → `logout()` function (optional)

### API Functions Location

All API functions are in: `lib/api.js`

- `loginAPI()` - Ready to use
- `passwordResetRequestAPI()` - Ready to use
- `passwordResetAPI()` - Ready to use
- `logoutAPI()` - Ready to use (optional)
- `verifyTokenAPI()` - Ready to use (optional)

---

## 🎨 UI Components

### Reusable Components

Located in: `components/ui/`

- `button.jsx` - Styled buttons
- `card.jsx` - Card containers
- `badge.jsx` - Badge labels
- `text.jsx` - Typography components
- `box.jsx` - Container component

### Custom Components

- `header.jsx` - Main website header
- `user-menu.jsx` - User dropdown menu
- `conditional-header.jsx` - Shows header conditionally
- `conditional-footer.jsx` - Shows footer conditionally

---

## 📱 Responsive Design

### Breakpoints Used

- **Mobile:** Default (no prefix)
- **Tablet:** `sm:` (640px+)
- **Desktop:** `lg:` (1024px+)

### Responsive Patterns

```jsx
// Hide on mobile, show on desktop
className="hidden lg:flex"

// Different sizes
className="text-2xl sm:text-3xl"

// Stack on mobile, row on desktop
className="flex flex-col md:flex-row"

// Different padding
className="px-4 sm:px-6 lg:px-8"
```

---

## 🛡️ Security Considerations

### Client-Side Security

1. **Token Storage:** localStorage (accessible to JavaScript)
   - ⚠️ Not 100% secure, but works for most use cases
   - ✅ Persists across sessions
   - ✅ Easy to implement

2. **Validation:** Client-side validation (can be bypassed)
   - ✅ Improves UX (instant feedback)
   - ⚠️ Always validate on backend too

3. **Route Protection:** Client-side checks
   - ⚠️ Can be bypassed by direct URL access
   - ✅ Good UX (prevents accidental access)
   - ⚠️ Backend should also protect API endpoints

### Best Practices

- ✅ Always validate on backend
- ✅ Use HTTPS in production
- ✅ Set token expiration
- ✅ Implement refresh tokens (if needed)
- ✅ Sanitize user inputs
- ✅ Handle errors gracefully

---

## 🚀 Deployment Checklist

Before deploying to production:

- [ ] Set `NEXT_PUBLIC_API_BASE_URL` to production API
- [ ] Enable HTTPS
- [ ] Test all API integrations
- [ ] Test on multiple browsers
- [ ] Test responsive design
- [ ] Check error handling
- [ ] Verify CORS settings
- [ ] Test logout functionality
- [ ] Verify token expiration handling
- [ ] Check console for errors

---

## 📚 Additional Resources

### Documentation Files

1. **COMPLETE_IMPLEMENTATION_GUIDE.md** - Full detailed guide
2. **QUICK_API_INTEGRATION.md** - Quick 3-step integration
3. **API_INTEGRATION.md** - API endpoint documentation
4. **INTEGRATION_CHECKLIST.md** - Testing checklist
5. **PASSWORD_RESET_FLOW.md** - Password reset details

### Key Technologies

- **Next.js 15** - React framework
- **React 19** - UI library
- **Tailwind CSS** - Styling
- **localStorage** - Session storage
- **React Context** - State management

---

## 💡 Tips for Integration

1. **Start Small:** Integrate login first, then password reset
2. **Test Each Step:** Don't integrate everything at once
3. **Use Browser DevTools:** Check Network tab for API calls
4. **Check Console:** Look for errors
5. **Test Error Cases:** Invalid credentials, network failures
6. **Verify Response Format:** Make sure API returns expected structure
7. **Test on Different Browsers:** Ensure compatibility

---

## 🎓 Understanding the Code

### How to Find What You Need

**Want to change login behavior?**
→ Look in `contexts/auth-context.jsx` → `login()` function

**Want to add new API endpoint?**
→ Add function in `lib/api.js`
→ Use it in `contexts/auth-context.jsx`

**Want to change header navigation?**
→ Look in `components/header.jsx`

**Want to add new dashboard page?**
→ Create `app/dashboard/your-page/page.jsx`
→ Add link in `app/dashboard/layout.jsx`

**Want to change styling?**
→ Modify Tailwind classes in component files
→ Or update `app/globals.css`

---

This architecture is designed to be simple, maintainable, and easy to integrate with any backend API. All the structure is ready - you just need to connect your API endpoints!

