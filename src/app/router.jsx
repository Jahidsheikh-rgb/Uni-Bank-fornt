import { lazy } from 'react'
import { createBrowserRouter } from 'react-router-dom'
import Layout from './Layout'
import ProtectedRoute from '../features/auth/ProtectedRoute'
import RouteError from '../pages/RouteError'
import Home from '../pages/Home'

// Everything except the landing page is code-split so a first-time visitor
// only downloads what they actually open.
const Papers = lazy(() => import('../features/papers/PapersPage'))
const PaperDetail = lazy(() => import('../features/papers/PaperDetailPage'))
const Login = lazy(() => import('../features/auth/LoginPage'))
const Register = lazy(() => import('../features/auth/RegisterPage'))
const Forgot = lazy(() => import('../features/auth/ForgotPasswordPage'))
const Upload = lazy(() => import('../features/upload/UploadPage'))
const MyUploads = lazy(() => import('../features/dashboard/MyUploadsPage'))
const Admin = lazy(() => import('../features/admin/AdminPage'))
const Resources = lazy(() => import('../features/resources/ResourcesPage'))
const ResourceDetail = lazy(() => import('../features/resources/ResourceDetailPage'))
const Otp = lazy(() => import('../features/auth/OtpPage'))
const Profile = lazy(() => import('../features/profile/ProfilePage'))
const Settings = lazy(() => import('../features/profile/SettingsPage'))
const AdminReview = lazy(() => import('../features/admin/AdminReviewPage'))
const About = lazy(() => import('../features/about/AboutPage'))
const AiSearch = lazy(() => import('../features/ai/AiSearchPage'))
const ChangePassword = lazy(() => import('../features/auth/ChangePasswordPage'))
const Moderator = lazy(() => import('../features/moderator/ModeratorPage'))
const ModeratorReview = lazy(() => import('../features/moderator/ModeratorReviewPage'))
const ModeratorUpload = lazy(() => import('../features/moderator/ModeratorUploadPage'))
const Leaderboard = lazy(() => import('../features/leaderboard/LeaderboardPage'))
const Legal = lazy(() => import('../features/legal/LegalPage'))
const NotFound = lazy(() => import('../pages/NotFound'))

export const router = createBrowserRouter([
  {
    path: '/',
    Component: Layout,
    ErrorBoundary: RouteError,
    children: [
      { index: true, Component: Home },
      { path: 'papers', Component: Papers },
      { path: 'papers/:id', Component: PaperDetail },
      { path: 'login', Component: Login },
      { path: 'register', Component: Register },
      { path: 'forgot-password', Component: Forgot },
      { path: 'verify-otp', Component: Otp },
      { path: 'about', Component: About },
      { path: 'ask', Component: AiSearch },
      { path: 'change-password', Component: ChangePassword },
      { path: 'resources', Component: Resources },
      { path: 'resources/:id', Component: ResourceDetail },
      { path: 'leaderboard', Component: Leaderboard },
      { path: 'terms', element: <Legal kind="terms" /> },
      { path: 'privacy', element: <Legal kind="privacy" /> },
      { path: 'upload', element: <ProtectedRoute><Upload /></ProtectedRoute> },
      { path: 'my-uploads', element: <ProtectedRoute><MyUploads /></ProtectedRoute> },
      { path: 'profile', element: <ProtectedRoute><Profile /></ProtectedRoute> },
      { path: 'settings', element: <ProtectedRoute><Settings /></ProtectedRoute> },
      { path: 'admin', element: <ProtectedRoute admin><Admin /></ProtectedRoute> },
      { path: 'admin/review/:id', element: <ProtectedRoute admin><AdminReview /></ProtectedRoute> },
      { path: 'moderator', element: <ProtectedRoute staff><Moderator /></ProtectedRoute> },
      { path: 'moderator/review/:taskId', element: <ProtectedRoute staff><ModeratorReview /></ProtectedRoute> },
      { path: 'moderator/upload/:taskId', element: <ProtectedRoute staff><ModeratorUpload /></ProtectedRoute> },
      { path: '*', Component: NotFound },
    ],
  },
])
