import { Shield, Users as UsersIcon, BookOpen as BookIcon, Tag, LayoutDashboard, CalendarClock, Clock, CalendarDays, BookOpen, Users, Link2, Plug, Bell, Settings } from 'lucide-react';

export const dashboardNav = [
  { label: 'Overview', to: '/dashboard', icon: LayoutDashboard, end: true },
  { label: 'Event Types', path: 'event-types', to: '/dashboard/event-types', icon: CalendarClock },
  { label: 'Availability', path: 'availability', to: '/dashboard/availability', icon: Clock },
  { label: 'Calendar', path: 'calendar', to: '/dashboard/calendar', icon: CalendarDays },
  { label: 'Bookings', path: 'bookings', to: '/dashboard/bookings', icon: BookOpen },
  { label: 'Contacts', path: 'contacts', to: '/dashboard/contacts', icon: Users },
  { label: 'Booking Links', path: 'links', to: '/dashboard/links', icon: Link2 },
  { label: 'Integrations', path: 'integrations', to: '/dashboard/integrations', icon: Plug },
  { label: 'Notifications', path: 'notifications', to: '/dashboard/notifications', icon: Bell },
  { label: 'Settings', path: 'settings', to: '/dashboard/settings', icon: Settings },
];

export const adminNav = [
  { label: 'Platform', to: '/admin', icon: Shield, end: true },
  { label: 'Users', path: 'users', to: '/admin/users', icon: UsersIcon },
  { label: 'All bookings', path: 'bookings', to: '/admin/bookings', icon: BookIcon },
  { label: 'Plans', path: 'plans', to: '/admin/plans', icon: Tag },
];
