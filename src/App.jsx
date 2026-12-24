import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import PublicLayout from './layouts/PublicLayout.jsx';
import DashboardLayout from './layouts/DashboardLayout.jsx';
import ProtectedRoute, { GuestRoute, AdminRoute } from './routes/ProtectedRoute.jsx';
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import ForgotPassword from './pages/ForgotPassword.jsx';
const ResetPassword = lazy(() => import('./pages/ResetPassword.jsx'));
const Overview = lazy(() => import('./pages/dashboard/Overview.jsx'));
const EventTypes = lazy(() => import('./pages/dashboard/EventTypes.jsx'));
const Availability = lazy(() => import('./pages/dashboard/Availability.jsx'));
const CalendarPage = lazy(() => import('./pages/dashboard/CalendarPage.jsx'));
const BookingPage = lazy(() => import('./pages/BookingPage.jsx'));
const Bookings = lazy(() => import('./pages/dashboard/Bookings.jsx'));
const Contacts = lazy(() => import('./pages/dashboard/Contacts.jsx'));
const Notifications = lazy(() => import('./pages/dashboard/Notifications.jsx'));
const BookingLinks = lazy(() => import('./pages/dashboard/BookingLinks.jsx'));
const Manage = lazy(() => import('./pages/Manage.jsx'));
const Integrations = lazy(() => import('./pages/dashboard/Integrations.jsx'));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard.jsx'));
const AdminUsers = lazy(() => import('./pages/admin/AdminUsers.jsx'));
const AdminBookings = lazy(() => import('./pages/admin/AdminBookings.jsx'));
const AdminPlans = lazy(() => import('./pages/admin/AdminPlans.jsx'));
import { Features, Pricing, About, Contact, Privacy, Terms } from './pages/PublicPages.jsx';
const Settings = lazy(() => import('./pages/dashboard/Settings.jsx'));
import { dashboardNav, adminNav } from './utils/nav.js';

const built = { integrations: <Integrations />, bookings: <Bookings />, contacts: <Contacts />, notifications: <Notifications />, links: <BookingLinks />, availability: <Availability />, calendar: <Suspense fallback={<div className="card h-96 animate-pulse" />}><CalendarPage /></Suspense>, 'event-types': <EventTypes />, settings: <Settings /> };

export default function App() {
  return (
    <Suspense fallback={<div className="grid min-h-screen place-items-center"><div className="h-10 w-10 animate-spin rounded-full border-4 border-hairline border-t-brand" /></div>}>
    <Routes>
      <Route element={<PublicLayout />}><Route path="/" element={<Home />} />
        <Route path="/features" element={<Features />} />
        <Route path="/pricing" element={<Pricing />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/terms" element={<Terms />} /></Route>
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password/:token" element={<ResetPassword />} />
      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<DashboardLayout />}>
          <Route index element={<Overview />} />
          {dashboardNav.filter((n) => n.path).map((n) => (
            <Route key={n.path} path={n.path} element={built[n.path]} />
          ))}
        </Route>
        <Route element={<AdminRoute />}>
          <Route path="/admin" element={<DashboardLayout nav={adminNav} title="Admin" />}>
            <Route index element={<AdminDashboard />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="bookings" element={<AdminBookings />} />
            <Route path="plans" element={<AdminPlans />} />
          </Route>
        </Route>
      </Route>
      <Route path="/manage/:token" element={<Manage />} />
      <Route path="/:username/:slug" element={<BookingPage />} />
      <Route path="*" element={<div className="grid min-h-screen place-items-center text-center"><div><h1 className="text-8xl">404</h1><p className="mt-2 text-lg">This page doesn't exist.</p><a href="/" className="btn btn-primary mt-6">Back to home</a></div></div>} />
    </Routes>
    </Suspense>
  );
}
