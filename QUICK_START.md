# Quick Start Guide

## Installation & Setup

1. Navigate to the project directory:
```bash
cd /home/itadmin/tenanttest/multitenantfinal/tenacepocfinal
```

2. Install dependencies:
```bash
npm install
```

3. Start development server:
```bash
npm run dev
```

4. Open your browser:
```
http://localhost:3000
```

## Features Implemented

✅ **Home Page** (`/`)
- Lists all tenants in a beautiful grid layout
- Shows tenant name, domain, page count
- Quick preview of available pages
- Modern Tailwind CSS design with shadcn/ui components

✅ **Tenant Detail Page** (`/tenant/[id]`)
- Displays tenant information
- Lists all pages for the tenant
- Click any page to view its content
- Responsive card-based layout

✅ **Page Detail View** (`/page/[id]`)
- Shows full page content
- Displays metadata (type, category, dates)
- Organization information
- Navigation breadcrumbs

## API Configuration

The app fetches data from: `http://10.80.5.254:3000/api/pages`

If the API is unavailable, fallback data is used automatically.

## Build for Production

```bash
npm run build
npm start
```

## Project Structure

- `app/page.js` - Home page with tenant listing
- `app/tenant/[id]/page.js` - Tenant detail page
- `app/page/[id]/page.js` - Individual page view
- `app/tenant-config.js` - Data fetching and management
- `app/api/tenant-data/route.js` - API route
- `components/ui/` - shadcn/ui components (Card, Button, Badge)

## Ready to Deploy

The app is fully configured and ready for deployment. All dependencies are specified in `package.json`.

