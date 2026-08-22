import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Phone, 
  FileText, 
  MessageSquare, 
  Settings, 
  BarChart3, 
  PhoneCall,
  Bot,
  Calculator,
  Landmark,
  Headphones,
  Building
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { cn } from '@/lib/utils';

export default function Sidebar() {
  const { t } = useLanguage();

  const navItems = [
    { path: '/', icon: LayoutDashboard, label: t('nav.dashboard') },
    { path: '/calls', icon: Phone, label: t('nav.calls') },
    { path: '/logs', icon: FileText, label: t('nav.logs') },
    { path: '/prompts', icon: MessageSquare, label: t('nav.prompts') },
    { path: '/twilio', icon: PhoneCall, label: t('nav.twilio') },
    { path: '/analytics', icon: BarChart3, label: t('nav.analytics') },
    { path: '/singapore-finance', icon: Calculator, label: 'SG Finance & Tax' },
    { path: '/smart-accounting', icon: Landmark, label: 'Smart Accounting' },
    { path: '/voice', icon: Headphones, label: 'Voice Calls' },
    { path: '/departments', icon: Building, label: 'Department Hub' },
    { path: '/settings', icon: Settings, label: t('nav.settings') },
  ];

  return (
    <aside className="fixed left-0 top-0 h-full w-64 bg-card border-r border-border z-50">
      <div className="p-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
            <Bot className="w-6 h-6 text-primary-foreground" />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight">AI Algo</h1>
            <p className="text-xs text-muted-foreground">Virtual Department</p>
          </div>
        </div>
      </div>

      <nav className="px-4 py-2">
        <ul className="space-y-1">
          {navItems.map((item) => (
            <li key={item.path}>
              <NavLink
                to={item.path}
                className={({ isActive }: { isActive: boolean }) =>
                  cn(
                    'flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-primary/10 text-primary'
                      : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                  )
                }
              >
                <item.icon className="w-5 h-5" />
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-border">
        <div className="flex items-center gap-3 px-4 py-2">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
          <span className="text-sm text-muted-foreground">System Online</span>
        </div>
      </div>
    </aside>
  );
}
