import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Sports Data Admin',
  description: 'Manage fixtures, competitions, teams, players, mappings and pricing',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-50 text-gray-900">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <header className="mb-6 flex items-center justify-between">
            <h1 className="text-2xl font-semibold">Sports Data Admin</h1>
            <nav className="flex gap-3 text-sm">
              <a className="hover:underline" href="/">Dashboard</a>
              <a className="hover:underline" href="/sports">Sports</a>
              <a className="hover:underline" href="/bookmakers">Bookmakers</a>
              <a className="hover:underline" href="/competitions">Competitions</a>
              <a className="hover:underline" href="/teams">Teams</a>
              <a className="hover:underline" href="/players">Players</a>
              <a className="hover:underline" href="/fixtures">Fixtures</a>
              <a className="hover:underline" href="/mappings">Mappings</a>
              <a className="hover:underline" href="/markets">Markets</a>
              <a className="hover:underline" href="/audits">Audits</a>
            </nav>
          </header>
          {children}
        </div>
      </body>
    </html>
  );
}
