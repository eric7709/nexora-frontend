'use client';
import { useEffect, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  BarChart3,
  Banknote,
  CreditCard,
  Layers,
  Boxes,
  Building2,
  ClipboardList,
  Factory,
  Package,
  ShoppingCart,
  Tags,
  Truck,
  Users,
  UserCog,
  Settings,
  Sparkles,
  HandCoins,
  LogOut,
  HelpCircle,
  KeyRound,
  type LucideIcon,
} from 'lucide-react';
import ChangePasswordModal from './ChangePasswordModal';
import { useSignOut } from './useSignOut';
import { canVisit } from '@/features/auth/access';
import { useCurrentStaff } from '@/features/auth/hooks/useCurrentStaff';
import type { StaffRole } from '@/features/enums/types';
import { useSidebarCounts } from './useSidebarCounts';

// Items without an href have no page yet. Add the href when the route exists.
// `roles` is only for items without a page; the rest follow the page rules.
const NAV: { label: string; icon: LucideIcon; href?: string; roles?: StaffRole[] }[] = [
  { label: 'Dashboard', icon: LayoutDashboard, href: '/dashboard' },
  { label: 'Statistics', icon: BarChart3, href: '/statistics' },
  { label: 'Insights', icon: Sparkles, href: '/insights' },
  // The path of an order, from creation to delivery.
  { label: 'Orders', icon: ShoppingCart, href: '/orders' },
  { label: 'Payments', icon: CreditCard, href: '/payments' },
  { label: 'Work orders', icon: ClipboardList, href: '/work-orders' },
  { label: 'Batches', icon: Boxes, href: '/batches' },
  { label: 'Bill of materials', icon: ClipboardList, href: '/bom' },
  { label: 'Fund releases', icon: Banknote, href: '/funds' },
  { label: 'Materials', icon: Layers, href: '/materials' },
  { label: 'Productions', icon: Factory, href: '/productions' },
  { label: 'Deliveries', icon: Truck, roles: ['OPERATIONS', 'DELIVERY'] },
  { label: 'Fund requests', icon: HandCoins, href: '/fund-requests' },
  // Records and settings.
  { label: 'Products', icon: Package, href: '/products' },
  { label: 'Categories', icon: Tags, href: '/categories' },
  { label: 'Companies', icon: Building2, href: '/companies' },
  { label: 'Customers', icon: Users, href: '/customers' },
  { label: 'Material prices', icon: Tags, href: '/material-prices' },
  { label: 'Staff', icon: UserCog, href: '/staff' },
  { label: 'Setup', icon: Settings, href: '/setup' },
];

const noChanges = () => () => {};

const ITEM =
  'group relative flex min-h-[42px] w-full items-center gap-3 rounded-xl px-3.5 text-[13px] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/25';
const IDLE = 'font-medium text-[#69768C] hover:bg-[#F4F6FA] hover:text-[#263650]';

export default function AdminSidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const signOut = useSignOut();
  const live = useCurrentStaff().data?.role;
  // The last known role fills the menu at once after a refresh, while the server is still answering.
  const remembered = useSyncExternalStore(
    noChanges,
    () => localStorage.getItem('role') as StaffRole | null,
    () => null,
  );
  const role = live ?? remembered ?? undefined;
  useEffect(() => {
    if (live) localStorage.setItem('role', live);
  }, [live]);
  const counts = useSidebarCounts();
  const [changing, setChanging] = useState(false);

  return (
    <aside className="flex h-full flex-col border-r border-[#E5EAF3] bg-white shadow-[0_8px_24px_-16px_rgba(38,54,80,0.16)]">
      {/* Pinned header: logo & portal label */}
      <div className="flex h-[74px] shrink-0 items-center gap-3 border-b border-[#EDF0F5] px-5">
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-blue-50 text-[12px] font-extrabold text-[#2563EB] ring-1 ring-blue-200/80 shadow-[0_6px_14px_-8px_rgba(37,99,235,0.35)]">
          NX
        </div>
        <div className="min-w-0">
          <p className="truncate text-[13px] font-bold leading-tight text-[#263650]">Nexora</p>
          <p className="mt-0.5 text-[10px] font-medium text-[#8A94A6]">Admin portal</p>
        </div>
      </div>

      {/* Scrollable region: nav + support + change password */}
      <div className="min-h-0 flex-1 overflow-y-auto">
        <nav aria-label="Main" className="space-y-1 px-3.5 py-5">
          <p className="mb-2.5 px-3 text-[10px] font-bold uppercase tracking-[0.14em] text-[#8A94A6]">
            Workspace
          </p>
          {!role &&
            Array.from({ length: 7 }, (_, i) => (
              <div key={i} aria-hidden="true" className="flex min-h-[42px] items-center gap-3 px-3.5">
                <span className="h-4 w-4 rounded-md bg-[#EEF1F6]" />
                <span className="h-3 w-28 rounded-md bg-[#EEF1F6]" />
              </div>
            ))}
          {NAV.filter(
            ({ href, roles }) =>
              !!role && (href ? canVisit(role, href) : role === 'MD' || !!roles?.includes(role)),
          ).map(({ label, icon: Icon, href }) => {
            if (!href) {
              return (
                <span
                  key={label}
                  aria-disabled="true"
                  title="Coming soon"
                  className={`${ITEM} ${IDLE} cursor-default opacity-75`}
                >
                  <Icon size={17} strokeWidth={1.8} className="shrink-0 text-[#98A3B5]" />
                  <span className="truncate">{label}</span>
                </span>
              );
            }
            const active = pathname.startsWith(href);
            return (
              <Link
                key={label}
                href={href}
                onClick={onNavigate}
                aria-current={active ? 'page' : undefined}
                className={`${ITEM} ${
                  active
                    ? 'bg-gradient-to-r from-blue-50 to-[#EEF3FF] font-semibold text-[#2563EB] shadow-[0_6px_14px_-10px_rgba(37,99,235,0.35)] ring-1 ring-blue-200/70'
                    : IDLE
                }`}
              >
                {active && (
                  <span
                    aria-hidden
                    className="absolute bottom-2 left-0 top-2 w-[3px] rounded-r-full bg-[#2563EB]"
                  />
                )}
                <Icon
                  size={17}
                  strokeWidth={active ? 2.2 : 1.8}
                  className={`shrink-0 ${active ? 'text-[#2563EB]' : 'text-[#98A3B5] group-hover:text-[#475569]'}`}
                />
                <span className="truncate">{label}</span>
                {counts[href] > 0 && (
                  <span
                    aria-label={`${counts[href]} pending`}
                    className="ml-auto min-w-5 rounded-full bg-[#2563EB] px-1.5 text-center text-[10px] font-bold leading-5 text-white shadow-[0_4px_10px_-4px_rgba(37,99,235,0.5)]"
                  >
                    {counts[href]}
                  </span>
                )}
              </Link>
            );
          })}

          <div className="mt-5 border-t border-[#EDF0F5] pt-4">
            <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.14em] text-[#8A94A6]">
              Support
            </p>
            <span
              aria-disabled="true"
              title="Coming soon"
              className={`${ITEM} ${IDLE} cursor-default opacity-75`}
            >
              <HelpCircle size={17} className="shrink-0 text-[#98A3B5]" />
              <span className="truncate">Help &amp; Support</span>
            </span>
            <button type="button" onClick={() => setChanging(true)} className={`${ITEM} ${IDLE} mt-1`}>
              <KeyRound size={17} aria-hidden="true" className="shrink-0 text-[#98A3B5] group-hover:text-[#475569]" />
              <span className="truncate">Change password</span>
            </button>
          </div>
        </nav>
      </div>

      {/* Pinned footer: Sign out only */}
      <div className="shrink-0 border-t border-[#EDF0F5] bg-[#FAFBFD] p-3.5">
        <button
          type="button"
          onClick={signOut}
          className={`${ITEM} font-medium text-[#69768C] hover:bg-rose-50 hover:text-[#B42318]`}
        >
          <LogOut size={17} aria-hidden="true" className="shrink-0 text-[#98A3B5] group-hover:text-[#B42318]" />
          <span className="truncate">Sign out</span>
        </button>
      </div>

      {changing && <ChangePasswordModal onClose={() => setChanging(false)} />}
    </aside>
  );
}