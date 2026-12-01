import type { UserRole } from '@/types';
import {
  LayoutDashboard,
  Map,
  AlertCircle,
  Users,
  Truck,
  CloudRain,
  Brain,
  Shield,
  FileBarChart,
  ClipboardList,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export interface NavItem {
  label: string;
  to: string;
  icon: LucideIcon;
}

export const navByRole: Record<UserRole, NavItem[]> = {
  citizen: [
    { label: 'My Dashboard', to: '/citizen', icon: LayoutDashboard },
    { label: 'Report Incident', to: '/citizen/report', icon: AlertCircle },
    { label: 'My Incidents', to: '/citizen/incidents', icon: ClipboardList },
    { label: 'Emergency Alerts', to: '/citizen/alerts', icon: Shield },
    { label: 'Live Map', to: '/map', icon: Map },
    { label: 'Weather', to: '/weather', icon: CloudRain },
  ],
  responder: [
    { label: 'Dashboard', to: '/responder', icon: LayoutDashboard },
    { label: 'Assigned Incidents', to: '/responder/incidents', icon: AlertCircle },
    { label: 'My History', to: '/responder/history', icon: FileBarChart },
    { label: 'Live Map', to: '/map', icon: Map },
    { label: 'Resources', to: '/resources', icon: Truck },
    { label: 'Weather', to: '/weather', icon: CloudRain },
  ],
  admin: [
    { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
    { label: 'All Incidents', to: '/admin/incidents', icon: AlertCircle },
    { label: 'Live Map', to: '/map', icon: Map },
    { label: 'Resources', to: '/resources', icon: Truck },
    { label: 'Users & Responders', to: '/admin/users', icon: Users },
    { label: 'Analytics', to: '/admin/analytics', icon: FileBarChart },
    { label: 'Weather', to: '/weather', icon: CloudRain },
    { label: 'AI Assessment', to: '/impact-assessment', icon: Brain },
  ],
};

export const roleHome: Record<UserRole, string> = {
  citizen: '/citizen',
  responder: '/responder',
  admin: '/dashboard',
};
