import { ReactNode } from 'react';
import { Sidebar } from './Sidebar';
import { DashboardHeader } from './DashboardHeader';

interface DashboardLayoutProps {
  children: ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar />
      <div className="ml-0 md:ml-64 transition-all duration-300">
        <DashboardHeader />
        <main className="p-4 md:p-8 mt-16">
          {children}
        </main>
      </div>
    </div>
  );
}
