'use client';
import { useEffect, useState } from 'react';
import AdminSidebar from '@/screens/admin/AdminSidebar';
import RoleGuard from '@/screens/admin/RoleGuard';
import AdminTopbar from '@/screens/admin/AdminTopbar';

export default function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  return (
    <div className="flex h-screen overflow-hidden bg-[#F5F7FB] tracking-[-0.012em] text-[#17243B]">
      <aside className="hidden w-[264px] shrink-0 lg:block">
        <AdminSidebar />
      </aside>
      {menuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-[#17243B]/25 backdrop-blur-[2px]" onClick={() => setMenuOpen(false)} aria-hidden="true" />
          <aside className="absolute left-0 top-0 h-full w-[280px] shadow-[18px_0_50px_rgba(20,34,62,0.12)]">
            <AdminSidebar onNavigate={() => setMenuOpen(false)} />
          </aside>
        </div>
      )}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <AdminTopbar onMenuClick={() => setMenuOpen(true)} />
        <div className="min-h-0 min-w-0 flex-1 overflow-y-auto"><RoleGuard>{children}</RoleGuard></div>
      </div>
    </div>
  );
}
