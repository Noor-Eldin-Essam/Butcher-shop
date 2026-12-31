import { createBrowserRouter } from 'react-router'
import { StoreLayout } from './components/StoreLayout.tsx'
import { CatalogError } from './routes/catalog/CatalogError.tsx'
import { CatalogLoading } from './routes/catalog/CatalogLoading.tsx'
import { CatalogRoute } from './routes/catalog/CatalogRoute.tsx'
import { catalogLoader, shouldReloadCatalog } from './routes/catalog/loader.ts'
import { NotFoundRoute } from './routes/not-found/NotFoundRoute.tsx'

export const router = createBrowserRouter([
  {
    element: <StoreLayout />,
    children: [
      {
        // One page for both addresses, so switching the language keeps the catalog that is already loaded
        element: <CatalogRoute />,
        loader: catalogLoader,
        shouldRevalidate: shouldReloadCatalog,
        errorElement: <CatalogError />,
        hydrateFallbackElement: <CatalogLoading />,
        children: [
          { index: true, element: null },
          { path: 'en', element: null },
        ],
      },
      { path: '*', element: <NotFoundRoute /> },
    ],
  },
])
