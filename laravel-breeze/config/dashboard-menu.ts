import { 
  LayoutDashboard, 
  User, 
  Settings, 
  LogOut,
  FileText,
  BarChart3,
  Mail,
  Shield
} from 'lucide-react';

export interface MenuItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  href: string;
  badge?: string | number;
  children?: MenuItem[];
}

export const dashboardMenu: MenuItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
    href: '/dashboard',
  },
  {
    id: 'profile',
    label: 'Profile',
    icon: User,
    href: '/dashboard/profile',
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: Settings,
    href: '/dashboard/settings',
  },
  {
    id: 'documents',
    label: 'Documents',
    icon: FileText,
    href: '/dashboard/documents',
  },
  {
    id: 'analytics',
    label: 'Analytics',
    icon: BarChart3,
    href: '/dashboard/analytics',
  },
];

export const dashboardMenuFooter: MenuItem[] = [
  {
    id: 'verify-email',
    label: 'Verify Email',
    icon: Mail,
    href: '/verify-email',
  },
  {
    id: 'security',
    label: 'Security',
    icon: Shield,
    href: '/dashboard/security',
  },
];

