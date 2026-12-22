import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { ProtectedRoute } from './components/ProtectedRoute';

import { AuthPage } from './pages/AuthPage';
import { FeedPage } from './pages/FeedPage';
import { UploadDeedPage } from './pages/UploadDeedPage';
import { ProfilePage } from './pages/ProfilePage';
import { LeaderboardPage } from './pages/LeaderboardPage';
import { GroupsPage } from './pages/GroupsPage';
import { RewardsPage } from './pages/RewardsPage';
import { SosPage } from './pages/SosPage';
import { AdminDashboard } from './pages/AdminDashboard';

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="app-shell">
          <Navbar />
          <main className="main-content">
            <Routes>
              <Route path="/auth" element={<AuthPage />} />
              <Route path="/" element={<FeedPage />} />
              <Route path="/leaderboard" element={<LeaderboardPage />} />
              <Route path="/groups" element={<GroupsPage />} />
              <Route path="/rewards" element={<RewardsPage />} />
              <Route path="/upload" element={<ProtectedRoute><UploadDeedPage /></ProtectedRoute>} />
              <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
              <Route path="/sos" element={<ProtectedRoute><SosPage /></ProtectedRoute>} />
              <Route path="/admin" element={<ProtectedRoute adminOnly><AdminDashboard /></ProtectedRoute>} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <footer className="footer">
            GoodDeeds+ Prototype — “A Smarter Way to Help and Be Helped.”
          </footer>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
