import './globals.css'

export const metadata = {
  title: 'Tenant Management System',
  description: 'Manage and view tenant organizations and their pages',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}

