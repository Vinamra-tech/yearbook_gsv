import { useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../lib/api';

export const OAuthSuccess = ({ onNavigate }) => {
  const { updateProfile } = useAuth();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');

    if (token) {
      localStorage.setItem('token', token);
      
      // Fetch user details immediately
      api.getMe().then(userData => {
        updateProfile(userData);
        onNavigate('home');
      }).catch(err => {
        console.error(err);
        onNavigate('login');
      });
    } else {
      onNavigate('login');
    }
  }, []);

  return <div className="min-h-screen flex items-center justify-center">Signing you in...</div>;
};