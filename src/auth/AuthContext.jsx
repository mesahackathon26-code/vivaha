import React, { createContext, useContext, useState, useEffect } from 'react';
import { signInWithPopup, signOut, onAuthStateChanged } from 'firebase/auth';
import { auth, googleProvider } from './firebase';
import { supabase } from '../services/supabaseClient';

const AuthContext = createContext({});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      console.log('Auth state changed. User:', firebaseUser?.email || 'Not logged in');

      if (firebaseUser) {
        setUser(firebaseUser);
        console.log('Firebase user detected:', firebaseUser.email);
        await fetchUserRole(firebaseUser.email);
      } else {
        console.log('No Firebase user');
        setUser(null);
        setUserRole(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const fetchUserRole = async (email) => {
    try {
      console.log('🔍 Fetching role for email:', email);

      const { data, error } = await supabase
        .from('users')
        .select('role, id')
        .eq('email', email)
        .single();

      if (error) {
        console.error('❌ Error fetching user role:', error);
        console.error('❌ Error details:', error.message, error.code);
        setUserRole(null);
        return;
      }

      console.log('✅ User data from Supabase:', data);
      setUserRole(data?.role || null);
      console.log('✅ Role set to:', data?.role);
    } catch (err) {
      console.error('❌ Catch error:', err);
      setUserRole(null);
    }
  };

  const loginWithGoogle = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      console.log('Login successful:', result.user.email);
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
      setUser(null);
      setUserRole(null);
    } catch (error) {
      console.error('Logout error:', error);
      throw error;
    }
  };

  const value = {
    user,
    userRole,
    loading,
    loginWithGoogle,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
