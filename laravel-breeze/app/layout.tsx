import { AuthProvider } from '@/contexts/auth-context';
import './globals.css';

export const metadata = {
  title: 'Laravel Breeze + Next.js Auth',
  description: 'Authentication with Laravel Breeze API',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}