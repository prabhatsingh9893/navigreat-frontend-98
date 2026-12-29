import './inside.css';
import './mentor-performance.css';
import { updateHead } from './seo.js';
import React, { Suspense, useEffect } from 'react';
import { Routes, Route, useLocation, Navigate } from 'react-router-dom';
import toast, { Toaster } from 'react-hot-toast'; // 👉 1. IMPORT ADDED
import { AnimatePresence } from 'framer-motion';
import { API_BASE_URL } from './config';

import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import Loader from './components/Loader';
import ScrollToTop from './components/ScrollToTop';
// ✅ LAZY LOAD ALL PAGES TO REDUCE BUNDLE SIZE
const NaviAI = React.lazy(() => import('./components/NaviAI.jsx'));
const LazyHome = React.lazy(() => import('./pages/HomePage.jsx'));
const AboutPage = React.lazy(() => import('./pages/AboutPage.jsx'));
const ContactPage = React.lazy(() => import('./pages/ContactPage.jsx'));
const LoginPage = React.lazy(() => import('./pages/LoginPage.jsx'));
const SignupPage = React.lazy(() => import('./pages/SignupPage.jsx'));
const LazyMentors = React.lazy(() => import('./pages/MentorsPage.jsx'));
const MentorSignupPage = React.lazy(() => import('./pages/MentorSignupPage.jsx'));
const DashboardPage = React.lazy(() => import('./pages/DashboardPage.jsx'));
const MentorProfile = React.lazy(() => import('./pages/MentorProfile.jsx'));
const AdminMessagesPage = React.lazy(() => import('./pages/AdminMessagesPage.jsx'));
const AdminPage = React.lazy(() => import('./pages/AdminPage.jsx'));
const ChatPage = React.lazy(() => import('./pages/ChatPage.jsx'));
const ForgotPasswordPage = React.lazy(() => import('./pages/ForgotPasswordPage.jsx'));
const ResetPasswordPage = React.lazy(() => import('./pages/ResetPasswordPage.jsx'));
const AppPrivacy = React.lazy(() => import('./pages/AppPrivacy'));
const AppTerms = React.lazy(() => import('./pages/AppTerms'));
const NotFoundPage = React.lazy(() => import('./pages/NotFoundPage'));
const SessionEndedPage = React.lazy(() => import('./pages/SessionEndedPage'));
const LiveSession = React.lazy(() => import('./pages/LiveSession.jsx'));
const ZoomEventPage = React.lazy(() => import('./pages/ZoomEventPage.jsx'));
const NaviMatch = React.lazy(() => import('./pages/NaviMatch.jsx'));
const StudentDashboard = React.lazy(() => import('./pages/StudentDashboard.jsx'));
const MentorDashboard = React.lazy(() => import('./pages/MentorDashboard.jsx'));
import RoleBasedRoute from './components/guards/RoleBasedRoute';

// 🔒 Protected Route Component
const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

function App({ HomePage = LazyHome, MentorsPage = LazyMentors }) {
  const location = useLocation();

  const [mounted, setMounted] = React.useState(false);
  useEffect(() => setMounted(true), []);
  React.useLayoutEffect(() => updateHead(location.pathname), [location.pathname]);

  // Auth pages render as a full-screen branded shell — hide the marketing chrome.
  const authRoutes = ['/login', '/signup', '/become-mentor', '/signup/mentor', '/forgot-password'];
  const isAuthRoute = authRoutes.includes(location.pathname) || location.pathname.startsWith('/reset-password');

  // Chat is a full-screen app view — keep the header for nav, but drop the
  // marketing footer so it doesn't dangle below the conversation.
  const hideFooter = isAuthRoute || location.pathname.startsWith('/chat');

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      const setupNotifications = async () => {
        try {
          if (!('Notification' in window)) return;
          const permission = await Notification.requestPermission();
          if (permission === 'granted') {
            const [{ getToken }, { messaging }] = await Promise.all([
              import('firebase/messaging'),
              import('./firebaseConfig'),
            ]);
            const vapidKey = import.meta.env.VITE_FIREBASE_VAPID_KEY || undefined;
            const fcmToken = await getToken(messaging, { vapidKey });

            if (fcmToken) {
              await fetch(`${API_BASE_URL}/users/save-fcm-token`, {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ fcmToken })
              });
              console.log("FCM Token registered successfully!");
            }
          }
        } catch (error) {
          console.warn("FCM push registration skipped or failed:", error);
        }
      };

      const timer = setTimeout(setupNotifications, 3000);
      return () => clearTimeout(timer);
    }
  }, []);

  // Note: Google Auth redirect result is handled by LoginPage.jsx — no global check needed here.

  return (
    <div data-view={location.pathname === "/" ? undefined : location.pathname.split("/")[1]} className="w-full max-w-full overflow-x-hidden min-h-screen flex flex-col">

      {/* 👉 2. TOASTER COMPONENT ADDED HERE */}
      <Toaster position="top-center" reverseOrder={false} />
      <ScrollToTop />


      {!isAuthRoute && <Suspense fallback={null}><Header /></Suspense>}
      <main className="flex-grow">
        <AnimatePresence initial={false} mode="wait">
          <Suspense fallback={<div className="h-screen flex items-center justify-center"><Loader text="Loading..." /></div>}>
            <Routes location={location} key={location.pathname}>
              {/* Public Routes */}
              <Route path="/navimatch" element={<NaviMatch />} />
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignupPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
              <Route path="/become-mentor" element={<MentorSignupPage />} />
              <Route path="/signup/mentor" element={<MentorSignupPage />} />
              <Route path="/privacy" element={<AppPrivacy />} />
              <Route path="/terms" element={<AppTerms />} />

              <Route path="/mentors" element={<MentorsPage />} />
              <Route path="/events/:id" element={<ZoomEventPage />} />
              <Route path="/campus" element={<Navigate to="/" replace />} />
              <Route path="/buddies" element={<Navigate to="/" replace />} />
              <Route path="/ask-seniors" element={<Navigate to="/" replace />} />
              {/* Protected routes */}
              <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
              <Route path="/dashboard/student" element={<ProtectedRoute><RoleBasedRoute requiredRole="student"><StudentDashboard /></RoleBasedRoute></ProtectedRoute>} />
              <Route path="/dashboard/mentor" element={<ProtectedRoute><RoleBasedRoute requiredRole="mentor"><MentorDashboard /></RoleBasedRoute></ProtectedRoute>} />
              <Route path="/mentor/:id" element={<ProtectedRoute><MentorProfile /></ProtectedRoute>} />
              <Route path="/chat" element={<ProtectedRoute><ChatPage /></ProtectedRoute>} />
              <Route path="/chat/:userId" element={<ProtectedRoute><ChatPage /></ProtectedRoute>} />
              <Route path="/admin" element={<ProtectedRoute><AdminPage /></ProtectedRoute>} /> {/* ✅ Admin Panel Route */}
              <Route path="/admin/messages" element={<ProtectedRoute><AdminMessagesPage /></ProtectedRoute>} />

              {/* ✅ ZOOM LIVE SESSION ROUTE WITH SUSPENSE (Nested Suspense handled by generic wrapper now, but keeping for safety) */}
              <Route
                path="/session"
                element={
                  <ProtectedRoute>
                    <LiveSession />
                  </ProtectedRoute>
                }
              />
              <Route path="/session-ended" element={<ProtectedRoute><SessionEndedPage /></ProtectedRoute>} />

              {/* 404 PAGE */}
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </AnimatePresence>
      </main>
      {mounted && !hideFooter && !/^\/(admin|session)/.test(location.pathname) && <Suspense fallback={null}><NaviAI /></Suspense>}
      {!hideFooter && <Suspense fallback={null}><Footer /></Suspense>}
    </div >
  );
}

export default App;
