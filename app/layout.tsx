import './globals.css';
import type { ReactNode } from 'react';

export const metadata = {
  title: 'Agentic Code Creator',
  description: 'Online code creator with multi-LLM integration and live React preview',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen">
        {children}
      </body>
    </html>
  );
}
