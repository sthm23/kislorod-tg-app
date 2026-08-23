import { FC, useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import './TabBar.alternative.css';

// Hook для отслеживания safe area inset
const useSafeAreaInset = () => {
  const [insetBottom, setInsetBottom] = useState(8);

  useEffect(() => {
    const updateInset = () => {
      const tg = (window as any).Telegram?.WebApp;
      if (tg?.safeAreaInset?.bottom) {
        setInsetBottom(tg.safeAreaInset.bottom);
      }
    };

    const tg = (window as any).Telegram?.WebApp;
    if (tg) {
      tg.onEvent?.('viewportChanged', updateInset);
      updateInset();
      tg.expand?.();
    }

    return () => {
      tg?.offEvent?.('viewportChanged', updateInset);
    };
  }, []);

  return insetBottom;
};

export const TabBarAlternative: FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const safeInset = useSafeAreaInset();

  const getActiveTab = () => {
    if (location.pathname.includes('/orders/create')) return 'create';
    if (location.pathname.includes('/reports')) return 'reports';
    return 'orders';
  };

  const activeTab = getActiveTab();

  return (
    <nav
      className="custom-tabbar"
      style={{
        padding: `${safeInset / 2}px 0px`
      }}
    >
      <button
        className={`custom-tabbar__item ${activeTab === 'orders' ? 'custom-tabbar__item--active' : ''}`}
        onClick={() => navigate('/orders')}
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path
            d="M9 3H4C3.44772 3 3 3.44772 3 4V9C3 9.55228 3.44772 10 4 10H9C9.55228 10 10 9.55228 10 9V4C10 3.44772 9.55228 3 9 3Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M20 3H15C14.4477 3 14 3.44772 14 4V9C14 9.55228 14.4477 10 15 10H20C20.5523 10 21 9.55228 21 9V4C21 3.44772 20.5523 3 20 3Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M9 14H4C3.44772 14 3 14.4477 3 15V20C3 20.5523 3.44772 21 4 21H9C9.55228 21 10 20.5523 10 20V15C10 14.4477 9.55228 14 9 14Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M20 14H15C14.4477 14 14 14.4477 14 15V20C14 20.5523 14.4477 21 15 21H20C20.5523 21 21 20.5523 21 20V15C21 14.4477 20.5523 14 20 14Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span>Заказы</span>
      </button>

      <button
        className={`custom-tabbar__item ${activeTab === 'create' ? 'custom-tabbar__item--active' : ''}`}
        onClick={() => navigate('/orders/create')}
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path
            d="M12 5V19"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M5 12H19"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span>Создать</span>
      </button>

      <button
        className={`custom-tabbar__item ${activeTab === 'reports' ? 'custom-tabbar__item--active' : ''}`}
        onClick={() => navigate('/reports')}
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path
            d="M3 3V21H21"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M18 9L13 14L9 10L3 16"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span>Отчёты</span>
      </button>
    </nav>
  );
};
