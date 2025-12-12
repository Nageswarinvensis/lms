import './globals.css'
import { ConditionalHeader } from '@/components/conditional-header'
import { ConditionalFooter } from '@/components/conditional-footer'
import { AuthProviderWrapper } from '@/components/auth-provider-wrapper'

export const metadata = {
  title: 'Invensis Learning',
  description: 'Authentication and course management system',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen flex flex-col">
        <AuthProviderWrapper>
          <ConditionalHeader />
          <main className="flex-1">
            {children}
          </main>
          <ConditionalFooter />
        </AuthProviderWrapper>
      </body>
    </html>
  )
}

