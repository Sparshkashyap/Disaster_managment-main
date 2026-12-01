import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Navbar } from './Navbar';
import { Breadcrumbs, type BreadcrumbItem } from './Breadcrumbs';
import { Phone } from 'lucide-react';

function deriveBreadcrumbs(pathname: string): BreadcrumbItem[] {
  const segments = pathname.split('/').filter(Boolean);
  if (segments.length === 0) return [];
  const items: BreadcrumbItem[] = [];
  let path = '';
  for (let i = 0; i < segments.length - 1; i++) {
    path += `/${segments[i]}`;
    items.push({ label: segments[i].replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()), to: path });
  }
  const last = segments[segments.length - 1];
  items.push({ label: last.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) });
  return items;
}

export function AppLayout({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const breadcrumbs = deriveBreadcrumbs(location.pathname);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  return (
    <div className="flex h-screen overflow-hidden bg-slate-950">
      <Sidebar mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Navbar onOpenMobile={() => setMobileOpen(true)} />
        <main className="flex-1 overflow-y-auto">
          <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
            {breadcrumbs.length > 0 && (
              <div className="mb-4">
                <Breadcrumbs items={breadcrumbs} />
              </div>
            )}
            {children}
          </div>
          <footer className="border-t border-slate-800 bg-slate-900/50 px-4 py-4 text-center text-xs text-slate-500">
            <p>
              DisasterCloud is an academic demonstration. In a real emergency call{' '}
              <a href="tel:112" className="inline-flex items-center gap-1 font-semibold text-critical hover:underline">
                <Phone className="h-3 w-3" /> 112
              </a>
              . Demo data shown throughout.
            </p>
          </footer>
        </main>
      </div>
    </div>
  );
}
