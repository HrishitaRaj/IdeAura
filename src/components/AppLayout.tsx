import { NavLink, useLocation } from 'react-router-dom';
import { LayoutDashboard, Lightbulb, Calendar, FileText, Zap, LogOut } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '@/lib/auth-context';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Home' },
  { to: '/ideas', icon: Lightbulb, label: 'Ideas' },
  { to: '/calendar', icon: Calendar, label: 'Calendar' },
  { to: '/notes', icon: FileText, label: 'Notes' },
  { to: '/energy', icon: Zap, label: 'Energy' },
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Top bar */}
      <header className="sticky top-0 z-30 bg-background/80 backdrop-blur-md border-b border-border/50 px-4 py-3 flex items-center justify-between">
        <h1 className="font-display text-xl font-semibold text-foreground tracking-tight">
          Ide<span className="text-primary">Aura</span>
        </h1>
        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center gap-1">
            {navItems.map(item => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `nav-item flex-row gap-2 text-sm font-medium ${isActive ? 'active' : ''}`
                }
              >
                <item.icon size={16} />
                {item.label}
              </NavLink>
            ))}
          </div>
          {user && (
            <div className="flex items-center gap-2">
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-secondary">
                <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-xs font-semibold text-primary">
                  {user.displayName.charAt(0).toUpperCase()}
                </div>
                <span className="text-xs font-medium text-secondary-foreground">{user.displayName}</span>
              </div>
              <button onClick={logout} className="p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors" title="Sign out">
                <LogOut size={16} />
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 pb-20 md:pb-6">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="max-w-4xl mx-auto px-4 py-6"
        >
          {children}
        </motion.div>
      </main>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-background/90 backdrop-blur-md border-t border-border/50 flex justify-around py-1 px-2 safe-area-bottom">
        {navItems.map(item => {
          const isActive = item.to === '/' ? location.pathname === '/' : location.pathname.startsWith(item.to);
          return (
            <NavLink key={item.to} to={item.to} end={item.to === '/'} className={`nav-item text-xs ${isActive ? 'active' : ''}`}>
              <item.icon size={20} />
              {item.label}
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}
