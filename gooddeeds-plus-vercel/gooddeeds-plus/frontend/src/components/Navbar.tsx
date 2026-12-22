import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { HeartHandshake, PlusCircle, Trophy, Users, Gift, AlertTriangle, ShieldCheck, User, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/auth');
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <NavLink to="/" className="brand">
          <HeartHandshake size={24} />
          <span>GoodDeeds<span className="brand-plus">+</span></span>
        </NavLink>

        <nav className="nav-links">
          <NavLink to="/" end className="nav-link">Feed</NavLink>
          <NavLink to="/upload" className="nav-link"><PlusCircle size={16} /> Upload</NavLink>
          <NavLink to="/leaderboard" className="nav-link"><Trophy size={16} /> Leaderboard</NavLink>
          <NavLink to="/groups" className="nav-link"><Users size={16} /> Groups</NavLink>
          <NavLink to="/rewards" className="nav-link"><Gift size={16} /> Rewards</NavLink>
          <NavLink to="/sos" className="nav-link nav-sos"><AlertTriangle size={16} /> SOS</NavLink>
          {user?.role === 'admin' && (
            <NavLink to="/admin" className="nav-link nav-admin"><ShieldCheck size={16} /> Admin</NavLink>
          )}
        </nav>

        <div className="nav-right">
          {user ? (
            <>
              <NavLink to="/profile" className="nav-profile-pill">
                <User size={15} />
                <span>{user.name.split(' ')[0]}</span>
                <span className="pts-pill">{user.points} pts</span>
              </NavLink>
              <button className="btn btn-ghost btn-sm" onClick={handleLogout} title="Sign out">
                <LogOut size={16} />
              </button>
            </>
          ) : (
            <NavLink to="/auth" className="btn btn-primary btn-sm">Sign In</NavLink>
          )}
        </div>
      </div>
    </header>
  );
};
