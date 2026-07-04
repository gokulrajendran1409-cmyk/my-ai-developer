import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'AI Developer',
  description: 'Personal AI developer stage 1',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
