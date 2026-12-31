import { createBrowserRouter, redirect } from 'react-router'
import type { LoaderFunctionArgs } from 'react-router'
import { LoadError } from './components/LoadError.tsx'
import { changeListAction, saveNamesAction } from './routes/catalog-lists/actions.ts'
import { CatalogListsRoute } from './routes/catalog-lists/CatalogListsRoute.tsx'
import { catalogListsLoader } from './routes/catalog-lists/loader.ts'
import { NamesDialog } from './routes/catalog-lists/NamesDialog.tsx'
import { blockAction, resetPasswordAction } from './routes/customers/actions.ts'
import { BlockDialog } from './routes/customers/BlockDialog.tsx'
import { CUSTOMERS_ROUTE } from './routes/customers/routeId.ts'
import { CustomersRoute } from './routes/customers/CustomersRoute.tsx'
import { customersLoader } from './routes/customers/loader.ts'
import { ResetPasswordDialog } from './routes/customers/ResetPasswordDialog.tsx'
import { DashboardError } from './routes/dashboard/DashboardError.tsx'
import { DashboardLayout } from './routes/dashboard/DashboardLayout.tsx'
import { DashboardLoading } from './routes/dashboard/DashboardLoading.tsx'
import { dashboardLoader } from './routes/dashboard/loader.ts'
import { logoutAction } from './routes/dashboard/logoutAction.ts'
import { loginAction } from './routes/login/action.ts'
import { LoginRoute } from './routes/login/LoginRoute.tsx'
import { NotFoundRoute } from './routes/not-found/NotFoundRoute.tsx'
import { cancelAction, moveOrderAction, paidAction, weightsAction } from './routes/order/actions.ts'
import { CancelDialog } from './routes/order/CancelDialog.tsx'
import { orderLoader } from './routes/order/loader.ts'
import { OrderRoute } from './routes/order/OrderRoute.tsx'
import { PaidDialog } from './routes/order/PaidDialog.tsx'
import { ORDER_ROUTE } from './routes/order/routeId.ts'
import { ReceiptDialog } from './routes/order/ReceiptDialog.tsx'
import { ordersLoader } from './routes/orders/loader.ts'
import { OrdersRoute } from './routes/orders/OrdersRoute.tsx'
import { addProductAction, editProductAction, stockAction } from './routes/products/actions.ts'
import { EditProductDialog } from './routes/products/EditProductDialog.tsx'
import { ImageDialog } from './routes/products/ImageDialog.tsx'
import { productsLoader, stockLoader } from './routes/products/loader.ts'
import { NewProductDialog } from './routes/products/NewProductDialog.tsx'
import { ProductsRoute } from './routes/products/ProductsRoute.tsx'
import { StockDialog } from './routes/products/StockDialog.tsx'
import { PRODUCTS_ROUTE } from './routes/products/useProduct.ts'
import { saveSettingsAction } from './routes/settings/action.ts'
import { settingsLoader } from './routes/settings/loader.ts'
import { SettingsRoute } from './routes/settings/SettingsRoute.tsx'

/** These addresses only take forms. */
const backToOrder = ({ params }: LoaderFunctionArgs) => redirect(`/orders/${params.id}`)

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
      { index: true, loader: () => redirect('/orders') },
      {
        // An error in a page leaves the menu in place
        errorElement: <LoadError title="الصفحة ما فتحتش" />,
        children: [
          { path: 'orders', element: <OrdersRoute />, loader: ordersLoader },
          {
            id: ORDER_ROUTE,
            path: 'orders/:id',
            element: <OrderRoute />,
            loader: orderLoader,
            children: [
              { path: 'status', action: moveOrderAction, loader: backToOrder },
              { path: 'weights', action: weightsAction, loader: backToOrder },
              { path: 'paid', element: <PaidDialog />, action: paidAction },
              { path: 'receipt', element: <ReceiptDialog /> },
              { path: 'cancel', element: <CancelDialog />, action: cancelAction },
            ],
          },
          {
            id: PRODUCTS_ROUTE,
            path: 'products',
            element: <ProductsRoute />,
            loader: productsLoader,
            children: [
              { path: 'new', element: <NewProductDialog />, action: addProductAction },
              { path: ':id/edit', element: <EditProductDialog />, action: editProductAction },
              { path: ':id/image', element: <ImageDialog /> },
              { path: ':id/stock', element: <StockDialog />, loader: stockLoader, action: stockAction },
            ],
          },
          {
            id: 'catalog-lists',
            path: 'catalog-lists',
            element: <CatalogListsRoute />,
            loader: catalogListsLoader,
            action: changeListAction,
            children: [
              { path: ':list/new', element: <NamesDialog />, action: saveNamesAction },
              { path: ':list/:id', element: <NamesDialog />, action: saveNamesAction },
            ],
          },
          {
            id: CUSTOMERS_ROUTE,
            path: 'customers',
            element: <CustomersRoute />,
            loader: customersLoader,
            children: [
              { path: ':id/reset-password', element: <ResetPasswordDialog />, action: resetPasswordAction },
              { path: ':id/block', element: <BlockDialog />, action: blockAction },
            ],
          },
          { path: 'settings', element: <SettingsRoute />, loader: settingsLoader, action: saveSettingsAction },
          { path: '*', element: <NotFoundRoute /> },
        ],
      },
    ],
  },
])
