import WebApp from '@twa-dev/sdk';
import { AppRoot } from '@telegram-apps/telegram-ui';
import { type FC, useEffect } from 'react';
import {
  Navigate,
  Route,
  BrowserRouter,
  Routes,
  useLocation,
  useNavigate,
  matchPath,
} from 'react-router-dom';

import { routes } from '@/navigation/routes.tsx';
import { Layout } from '@/components/Layout';
import { TabBarAlternative as TabBar } from '@/components/TabBar/TabBar.alternative';

function BackButtonManipulator() {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    function onClick() {
      navigate(-1);
    }
    WebApp.BackButton.onClick(onClick);

    return () => WebApp.BackButton.offClick(onClick);
  }, [navigate]);

  useEffect(() => {
    // Show back button only on detail and edit pages
    const shouldShowBackButton =
      location.pathname.match(/^\/orders\/[^/]+$/) || // /orders/:id
      location.pathname.match(/^\/orders\/[^/]+\/edit$/); // /orders/:id/edit

    if (shouldShowBackButton) {
      !WebApp.BackButton.isVisible && WebApp.BackButton.show();
    } else {
      WebApp.BackButton.isVisible && WebApp.BackButton.hide();
    }
  }, [location]);

  return null;
}

function LayoutWrapper() {
  const location = useLocation();

  // Find current route config
  const currentRoute = routes.find((route) =>
    matchPath(route.path, location.pathname)
  );

  const title = currentRoute?.title || 'Приложение';
  const showTabBar = currentRoute?.showTabBar ?? true;

  return (
    <>
      <Layout title={title} showTabBar={showTabBar}>
        <Routes>
          {routes.map((route) => (
            <Route key={route.path} path={route.path} element={<route.Component />} />
          ))}
          <Route path='*' element={<Navigate to='/' />} />
        </Routes>
      </Layout>
      {showTabBar && <TabBar />}
    </>
  );
}

export const App: FC = () => (
  <AppRoot
    appearance={WebApp.colorScheme}
    platform={['macos', 'ios'].includes(WebApp.platform) ? 'ios' : 'base'}
  >
    <BrowserRouter>
      <BackButtonManipulator />
      <LayoutWrapper />
    </BrowserRouter>
  </AppRoot>
);
