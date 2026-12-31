import { createBrowserRouter, redirect } from 'react-router'
import type { NonIndexRouteObject } from 'react-router'
import { LoadError } from './components/LoadError.tsx'
import { Loading } from './components/Loading.tsx'
import { StoreFrame } from './components/StoreFrame.tsx'
import { INFO_PAGES } from './i18n/info.ts'
import { getHomePath } from './i18n/language.ts'
import {
  forgotPasswordAction,
  loginAction,
  logoutAction,
  registerAction,
  resetPasswordAction,
} from './routes/account/actions.ts'
import { ForgotPasswordRoute } from './routes/account/ForgotPasswordRoute.tsx'
import { forgotPasswordLoader, guestLoader } from './routes/account/loader.ts'
import { LoginRoute } from './routes/account/LoginRoute.tsx'
import { RegisterRoute } from './routes/account/RegisterRoute.tsx'
import { ResetPasswordRoute } from './routes/account/ResetPasswordRoute.tsx'
import { cartLoader } from './routes/cart/loader.ts'
import { CartRoute } from './routes/cart/CartRoute.tsx'
import { CatalogRoute } from './routes/catalog/CatalogRoute.tsx'
import { catalogLoader } from './routes/catalog/loader.ts'
import { checkoutAction, reloadUnlessServerDown } from './routes/checkout/action.ts'
import { CheckoutRoute } from './routes/checkout/CheckoutRoute.tsx'
import { checkoutLoader } from './routes/checkout/loader.ts'
import { InfoRoute } from './routes/info/InfoRoute.tsx'
import { infoLoader } from './routes/info/loader.ts'
import { layoutLoader } from './routes/layout/loader.ts'
import { StoreLayout } from './routes/layout/StoreLayout.tsx'
import { NotFoundRoute } from './routes/not-found/NotFoundRoute.tsx'
import { backToOrder, cancelOrderAction, receiptAction } from './routes/order/action.ts'
import { orderLoader } from './routes/order/loader.ts'
import { OrderRoute } from './routes/order/OrderRoute.tsx'
import { ordersLoader } from './routes/orders/loader.ts'
import { OrdersRoute } from './routes/orders/OrdersRoute.tsx'
import { reloadUnlessFiltering } from './routes/shouldReload.ts'

/** The same page twice: "/login" and "/en/login". */
const inBothLanguages = (path: string, route: NonIndexRouteObject): NonIndexRouteObject[] => [
  { ...route, path },
  { ...route, path: `en/${path}` },
]

export const router = createBrowserRouter([
  {
    element: <StoreLayout />,
    loader: layoutLoader,
    shouldRevalidate: reloadUnlessFiltering,
    hydrateFallbackElement: (
      <StoreFrame>
        <Loading />
      </StoreFrame>
    ),
    children: [
      {
        // An error in a page leaves the header in place
        errorElement: <LoadError />,
        children: [
          {
            // One page for both addresses, so switching the language keeps the catalog that is already loaded
            element: <CatalogRoute />,
            loader: catalogLoader,
            shouldRevalidate: reloadUnlessFiltering,
            children: [
              { index: true, element: null },
              { path: 'en', element: null },
            ],
          },
          ...inBothLanguages('cart', { element: <CartRoute />, loader: cartLoader }),
          ...inBothLanguages('checkout', {
            element: <CheckoutRoute />,
            loader: checkoutLoader,
            action: checkoutAction,
            shouldRevalidate: reloadUnlessServerDown,
          }),
          ...inBothLanguages('orders', { element: <OrdersRoute />, loader: ordersLoader }),
          ...inBothLanguages('orders/:id', { element: <OrderRoute />, loader: orderLoader, action: cancelOrderAction }),
          ...inBothLanguages('orders/:id/receipt', { loader: backToOrder, action: receiptAction }),
          ...inBothLanguages('login', { element: <LoginRoute />, loader: guestLoader, action: loginAction }),
          ...inBothLanguages('register', { element: <RegisterRoute />, loader: guestLoader, action: registerAction }),
          ...inBothLanguages('forgot-password', {
            element: <ForgotPasswordRoute />,
            loader: forgotPasswordLoader,
            action: forgotPasswordAction,
          }),
          ...inBothLanguages('reset-password', { element: <ResetPasswordRoute />, action: resetPasswordAction }),
          ...INFO_PAGES.flatMap((page) =>
            // The key makes each one a page of its own, that starts at the top
            inBothLanguages(page, { element: <InfoRoute key={page} page={page} />, loader: infoLoader }),
          ),
          { path: 'logout', loader: () => redirect(getHomePath('ar')), action: logoutAction },
          { path: 'en/logout', loader: () => redirect(getHomePath('en')), action: logoutAction },
          { path: '*', element: <NotFoundRoute /> },
        ],
      },
    ],
  },
])
