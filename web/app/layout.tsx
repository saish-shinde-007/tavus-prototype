import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Mirra — Conversational Video AI',
  description: 'Build human-like AI video agents. Tavus-style prototype powered by open-source Wav2Lip.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
