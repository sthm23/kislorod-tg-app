import { FC, ReactNode } from 'react';
import './Layout.css';

interface LayoutProps {
  title: string;
  children: ReactNode;
  showTabBar?: boolean;
}

export const Layout: FC<LayoutProps> = ({ title, children, showTabBar = true }) => {
  return (
    <div className="layout">
      <div className="layout__safe-area-top" />

      <header className="layout__header">
        <h1 className="layout__title">{title}</h1>
      </header>

      <main className={`layout__content ${showTabBar ? 'layout__content--with-tabs' : ''}`}>
        {children}
      </main>
    </div>
  );
};
