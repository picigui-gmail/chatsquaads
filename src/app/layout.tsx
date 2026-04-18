import './globals.css';
import { ChatProvider } from '@/components/chat/ChatProvider';

export const metadata = {
  title: 'ChatSquaads - Enterprise Messaging',
  description: 'High-performance messaging for elite teams',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body className="bg-[#1e1f22] text-slate-300 antialiased dark">
        <ChatProvider>
          {children}
        </ChatProvider>
      </body>
    </html>
  );
}
// Force redeploy Thu Apr 16 22:19:07 WEST 2026
