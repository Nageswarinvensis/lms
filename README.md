# Invensis Learning - Authentication & Dashboard System

A complete Next.js 15 authentication and dashboard application with login, password reset, protected routes, and course management features.

## Features

- **Authentication System**: Login, logout, and session management using localStorage
- **Password Reset**: Two-step password reset flow with email token
- **Protected Routes**: Dashboard routes require authentication
- **Course Management**: View courses, materials, PDFs, and videos
- **Responsive Design**: Works on mobile, tablet, and desktop
- **API Ready**: All API integration points prepared for backend connection
- **Modern UI**: Built with Tailwind CSS and custom components

## Tech Stack

- **Next.js 15** - React framework
- **React 19** - UI library
- **Tailwind CSS** - Styling
- **localStorage** - Session management
- **React Context** - State management

## Getting Started

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build

```bash
npm run build
npm start
```

## Documentation

### 📚 Complete Guides

1. **[COMPLETE_IMPLEMENTATION_GUIDE.md](./COMPLETE_IMPLEMENTATION_GUIDE.md)**
   - Full system documentation
   - All routes and pages explained
   - Component architecture
   - State management details
   - Troubleshooting guide

2. **[QUICK_API_INTEGRATION.md](./QUICK_API_INTEGRATION.md)**
   - Quick 3-step API integration
   - Exact code changes needed
   - Testing instructions

3. **[SYSTEM_ARCHITECTURE.md](./SYSTEM_ARCHITECTURE.md)**
   - System architecture overview
   - Data flow diagrams
   - File responsibilities
   - Key concepts explained

4. **[API_INTEGRATION.md](./API_INTEGRATION.md)**
   - API endpoint documentation
   - Request/response formats
   - Error handling

5. **[INTEGRATION_CHECKLIST.md](./INTEGRATION_CHECKLIST.md)**
   - Step-by-step testing checklist
   - Common issues and fixes

6. **[PASSWORD_RESET_FLOW.md](./PASSWORD_RESET_FLOW.md)**
   - Password reset flow details
   - URL structure
   - Validation rules

## Quick Start - API Integration

### Step 1: Create Environment File

Create `.env.local` in project root:
```env
NEXT_PUBLIC_API_BASE_URL=http://your-api-url.com/api
NEXT_PUBLIC_USE_API=true
```

### Step 2: Update Authentication Context

Open `contexts/auth-context.jsx` and:
1. Uncomment API calls in `login()`, `resetPasswordRequest()`, `resetPassword()`
2. Remove mock data code

### Step 3: Restart and Test

```bash
npm run dev
```

See `QUICK_API_INTEGRATION.md` for detailed code changes.

## Project Structure

```
login-poc/
├── app/
│   ├── layout.js                    # Root layout
│   ├── page.js                      # Home page
│   ├── login/
│   │   └── page.jsx                 # Login page
│   ├── password-reset/
│   │   └── page.jsx                 # Password reset page
│   └── dashboard/
│       ├── layout.jsx                # Dashboard layout (sidebar)
│       ├── page.jsx                 # Dashboard home
│       ├── my-courses/              # Course management
│       ├── my-training/             # Training schedule
│       ├── orders/                  # Orders & payments
│       └── ...                      # Other dashboard pages
├── components/
│   ├── header.jsx                   # Main website header
│   ├── user-menu.jsx                # User dropdown menu
│   └── ui/                          # Reusable UI components
├── contexts/
│   └── auth-context.jsx             # Authentication context
├── lib/
│   ├── api.js                       # API integration functions
│   └── utils.js                     # Utility functions
└── .env.local                       # Environment variables (create this)
```

## Routes

### Public Routes
- `/` - Home page
- `/login` - Login page
- `/password-reset` - Password reset page

### Protected Routes (Require Authentication)
- `/dashboard` - Dashboard home
- `/dashboard/my-courses` - My courses list
- `/dashboard/my-courses/[id]` - Course details
- `/dashboard/my-courses/[id]/materials/pdf/[pdfId]` - PDF viewer
- `/dashboard/my-courses/[id]/materials/video/[videoId]` - Video player
- `/dashboard/my-training` - Training schedule
- `/dashboard/orders` - Orders & payments
- `/dashboard/referrals` - Referrals
- `/dashboard/loyalty-points` - Loyalty points
- `/dashboard/settings` - Settings
- `/dashboard/support` - Support

## Authentication Flow

1. **Login**: User enters email/password → API call → Store token → Redirect to home
2. **Session**: Token stored in localStorage → Persists across page refreshes
3. **Logout**: Clear localStorage → Redirect to home
4. **Password Reset**: Request token → Enter new password → Auto-login (if API returns token)

## API Integration

All API functions are ready in `lib/api.js`:
- `loginAPI()` - Login endpoint
- `passwordResetRequestAPI()` - Request password reset token
- `passwordResetAPI()` - Reset password with token
- `logoutAPI()` - Logout (optional)
- `verifyTokenAPI()` - Verify token (optional)

**Current Status:** Using mock data for testing. Uncomment API calls in `contexts/auth-context.jsx` to enable real API integration.

## Testing

### Manual Testing
1. Test login with valid/invalid credentials
2. Test password reset flow
3. Test route protection (try accessing dashboard without login)
4. Test session persistence (refresh page after login)
5. Test logout functionality

### Browser Console Commands
```javascript
// Check token
localStorage.getItem('token')

// Check user data
localStorage.getItem('user')

// Clear storage (for testing)
localStorage.clear()
```

## Troubleshooting

### API Not Working?
1. Check `.env.local` exists and has correct values
2. Restart dev server after creating `.env.local`
3. Check browser console for errors
4. Check Network tab for API requests
5. Verify CORS settings on backend

### Token Not Persisting?
1. Check localStorage is enabled
2. Check browser console for errors
3. Verify API response includes token

### Redirect Loops?
1. Check `isAuthenticated` state
2. Verify route protection logic
3. Check `loading` state handling

See `COMPLETE_IMPLEMENTATION_GUIDE.md` for detailed troubleshooting.

## Key Files for Integration

| What You Need | File Location |
|---------------|---------------|
| Change login API | `contexts/auth-context.jsx` → `login()` |
| Change password reset API | `contexts/auth-context.jsx` → `resetPassword()` |
| Update API base URL | `.env.local` → `NEXT_PUBLIC_API_BASE_URL` |
| Add new API function | `lib/api.js` |
| Change header navigation | `components/header.jsx` |
| Change dashboard sidebar | `app/dashboard/layout.jsx` |
| Add new dashboard page | `app/dashboard/your-page/page.jsx` |

## Support

For detailed information, see:
- **Complete Guide**: `COMPLETE_IMPLEMENTATION_GUIDE.md`
- **Quick Integration**: `QUICK_API_INTEGRATION.md`
- **Architecture**: `SYSTEM_ARCHITECTURE.md`
- **API Details**: `API_INTEGRATION.md`

## License

Private project
