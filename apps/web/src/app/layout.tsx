import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Workroom — Agency Workspace',
  description: 'AI-powered CRM and agency operating system.'
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
