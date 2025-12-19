# SSO Mode Configuration Guide (LMS)

## Quick Switch Between Modes

### Option 1: Environment Variables (Recommended)

Create or update `.env.local` file in the project root:

#### For Different-Domain Mode (Current Setup)
```bash
# login-poc/.env.local
NEXT_PUBLIC_SSO_MODE=different-domain
```

#### For Subdomain Mode
```bash
# login-poc/.env.local
NEXT_PUBLIC_SSO_MODE=subdomain
NEXT_PUBLIC_ROOT_DOMAIN=example.com
```

### Option 2: Auto-Detection (Default)

If you don't set `NEXT_PUBLIC_SSO_MODE`, the system will auto-detect:
- **Subdomain mode**: If hostname has 3+ parts (e.g., `lms.example.com`)
- **Different-domain mode**: If hostname has 2 parts (e.g., `localhost`)

## Port Configuration

The system automatically detects tenant app port:
- If LMS is on port 3001 → Tenant app is on port 3000
- If LMS is on port 3000 → Tenant app is on port 3001

## Testing

### Test Different-Domain Mode
1. Set `NEXT_PUBLIC_SSO_MODE=different-domain`
2. Start LMS: `localhost:3001`
3. Tenant app should be on: `learning.com:3000`
4. SSO will use token-based authentication

### Test Subdomain Mode
1. Set `NEXT_PUBLIC_SSO_MODE=subdomain`
2. Set `NEXT_PUBLIC_ROOT_DOMAIN=example.com`
3. Configure `/etc/hosts`:
   ```
   127.0.0.1 learning.example.com
   127.0.0.1 lms.example.com
   ```
4. Start LMS: `lms.example.com:3001`
5. Tenant app should be on: `learning.example.com:3000`
6. SSO will use cookie-based authentication

## Current Mode Check

To check which mode is currently active, look at the browser console when accessing `/sync-session`:
- Different-domain: `🔐 [LMS] Different-domain mode: Validating token...`
- Subdomain: `🍪 [LMS] Subdomain mode: Reading SSO cookie...`

