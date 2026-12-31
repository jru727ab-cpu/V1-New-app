import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'FrameLock | Character Continuity Studio',
  description: 'Create a reusable character identity lock and continuity prompt for image-to-video scenes — without spending generation credits.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
