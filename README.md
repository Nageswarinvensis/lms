# Tenant Management System

A modern Next.js 15 application for managing and viewing tenant organizations and their content pages.

## Features

- **Tenant Listing**: Browse all available tenant organizations
- **Tenant Details**: View detailed information about each tenant and their pages
- **Page Content**: Access individual page content with full details
- **API Integration**: Fetches data from external API with fallback support
- **Modern UI**: Built with Tailwind CSS and shadcn/ui components

## Tech Stack

- **Next.js 15** - React framework
- **React 19** - UI library
- **Tailwind CSS** - Styling
- **shadcn/ui** - UI components
- **JavaScript** - Programming language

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

## Project Structure

```
tenacepocfinal/
├── app/
│   ├── api/
│   │   └── tenant-data/
│   │       └── route.js          # API route for tenant data
│   ├── page/
│   │   └── [id]/
│   │       └── page.js           # Individual page detail view
│   ├── tenant/
│   │   └── [id]/
│   │       └── page.js           # Tenant detail page
│   ├── globals.css               # Global styles
│   ├── layout.js                 # Root layout
│   ├── page.js                   # Home page (tenant listing)
│   └── tenant-config.js          # Tenant data management
├── components/
│   └── ui/                       # shadcn/ui components
│       ├── badge.jsx
│       ├── button.jsx
│       └── card.jsx
└── lib/
    └── utils.js                  # Utility functions
```

## API Configuration

The app fetches tenant data from an external API. Update the API endpoint in:
- `app/tenant-config.js` - Main data fetching logic
- `app/api/tenant-data/route.js` - API route

Default API endpoint: `http://10.80.5.254:3000/api/pages`

## Flow

1. **Home Page** (`/`) - Lists all tenants
2. **Tenant Detail** (`/tenant/[id]`) - Shows tenant info and list of pages
3. **Page Detail** (`/page/[id]`) - Displays individual page content

## Fallback Data

If the external API is unavailable, the app uses fallback data defined in `app/tenant-config.js`.

## License

Private project

