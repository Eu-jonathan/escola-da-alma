import React, { useState } from 'react';
import { AppShell } from './components/layout/AppShell';
import { AppProvider, useApp } from './context/AppContext';
import { AdminPage } from './pages/AdminPage';
import { BooksPage } from './pages/BooksPage';
import { CoursesPage } from './pages/CoursesPage';
import { DashboardPage } from './pages/DashboardPage';
import { ExercisesPage } from './pages/ExercisesPage';
import { LoginPage } from './pages/LoginPage';
import { ProfilePage } from './pages/ProfilePage';
import { SetPasswordPage } from './pages/SetPasswordPage';

const MainRouter: React.FC = () => {
  const { user, activeTab } = useApp();
  const [pathname, setPathname] = useState(() => window.location.pathname);

  // Rota própria de criação/redefinição de senha (funciona antes do login)
  if (pathname.startsWith('/definir-senha')) {
    return (
      <SetPasswordPage
        onDone={() => {
          setPathname('/');
        }}
      />
    );
  }

  if (!user) {
    return <LoginPage />;
  }

  return (
    <AppShell>
      {activeTab === 'inicio' && <DashboardPage />}
      {activeTab === 'cursos' && <CoursesPage />}
      {activeTab === 'livros' && <BooksPage />}
      {activeTab === 'exercicios' && <ExercisesPage />}
      {activeTab === 'perfil' && <ProfilePage />}
      {activeTab === 'admin' && <AdminPage />}
    </AppShell>
  );
};

export const App: React.FC = () => {
  return (
    <AppProvider>
      <MainRouter />
    </AppProvider>
  );
};

export default App;
