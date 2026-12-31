import { createBrowserRouter, redirect } from 'react-router'
import { DashboardError } from './routes/dashboard/DashboardError.tsx'
import { DashboardLayout } from './routes/dashboard/DashboardLayout.tsx'
import { DashboardLoading } from './routes/dashboard/DashboardLoading.tsx'
import { dashboardLoader } from './routes/dashboard/loader.ts'
import { logoutAction } from './routes/dashboard/logoutAction.ts'
import { WelcomePage } from './routes/dashboard/WelcomePage.tsx'
import { loginAction } from './routes/login/action.ts'
import { LoginRoute } from './routes/login/LoginRoute.tsx'
import { NotFoundRoute } from './routes/not-found/NotFoundRoute.tsx'

export const router = createBrowserRouter([
  { path: '/login', element: <LoginRoute />, action: loginAction },
  { path: '/logout', loader: () => redirect('/'), action: logoutAction, errorElement: <DashboardError /> },
  {
    // Every page inside needs an admin
    path: '/',
    element: <DashboardLayout />,
    loader: dashboardLoader,
    errorElement: <DashboardError />,
    hydrateFallbackElement: <DashboardLoading />,
    children: [
      { index: true, element: <WelcomePage /> },
      { path: '*', element: <NotFoundRoute /> },
    ],
  },
])
