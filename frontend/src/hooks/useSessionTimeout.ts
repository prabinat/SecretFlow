import { useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const DEFAULT_TIMEOUT_MINS = 15;
const WARNING_THRESHOLD_SECONDS = 60; // Show warning 60 seconds before session expires

export interface SessionTimeoutState {
  isWarningVisible: boolean;
  secondsRemaining: number;
  totalTimeoutMins: number;
  resetTimer: () => void;
  logoutNow: () => void;
}

export const useSessionTimeout = (): SessionTimeoutState => {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [totalTimeoutMins, setTotalTimeoutMins] = useState<number>(() => {
    const saved = localStorage.getItem('portal_session_timeout_mins');
    return saved ? parseInt(saved, 10) : DEFAULT_TIMEOUT_MINS;
  });

  const [isWarningVisible, setIsWarningVisible] = useState<boolean>(false);
  const [secondsRemaining, setSecondsRemaining] = useState<number>(WARNING_THRESHOLD_SECONDS);

  const lastActivityRef = useRef<number>(Date.now());
  const warningActiveRef = useRef<boolean>(false);

  // Sync timeout setting if changed in localStorage
  useEffect(() => {
    const handleStorageChange = () => {
      const saved = localStorage.getItem('portal_session_timeout_mins');
      if (saved) {
        setTotalTimeoutMins(parseInt(saved, 10));
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const resetTimer = useCallback(() => {
    lastActivityRef.current = Date.now();
    warningActiveRef.current = false;
    setIsWarningVisible(false);
    setSecondsRemaining(WARNING_THRESHOLD_SECONDS);
  }, []);

  const logoutNow = useCallback(() => {
    setIsWarningVisible(false);
    logout();
    navigate('/login?reason=timeout', { replace: true });
  }, [logout, navigate]);

  // Activity tracking listener
  useEffect(() => {
    if (!token) return;

    let throttleTimer: NodeJS.Timeout | null = null;

    const handleUserActivity = () => {
      // Don't reset if warning modal is actively prompting the user to click "Stay Logged In"
      if (warningActiveRef.current) return;

      if (!throttleTimer) {
        throttleTimer = setTimeout(() => {
          lastActivityRef.current = Date.now();
          throttleTimer = null;
        }, 3000); // Throttle activity updates to once every 3 seconds
      }
    };

    const events = ['mousemove', 'keydown', 'click', 'scroll', 'touchstart', 'pointerdown'];
    events.forEach((event) => window.addEventListener(event, handleUserActivity, { passive: true }));

    return () => {
      if (throttleTimer) clearTimeout(throttleTimer);
      events.forEach((event) => window.removeEventListener(event, handleUserActivity));
    };
  }, [token]);

  // Periodic ticker checking elapsed idle time
  useEffect(() => {
    if (!token) {
      setIsWarningVisible(false);
      return;
    }

    const interval = setInterval(() => {
      const now = Date.now();
      const timeoutMs = totalTimeoutMins * 60 * 1000;
      const elapsedMs = now - lastActivityRef.current;
      const remainingSeconds = Math.max(0, Math.ceil((timeoutMs - elapsedMs) / 1000));

      if (remainingSeconds <= 0) {
        // Session timed out completely
        logoutNow();
      } else if (remainingSeconds <= WARNING_THRESHOLD_SECONDS) {
        // Warning threshold reached
        warningActiveRef.current = true;
        setIsWarningVisible(true);
        setSecondsRemaining(remainingSeconds);
      } else {
        if (warningActiveRef.current) {
          warningActiveRef.current = false;
          setIsWarningVisible(false);
        }
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [token, totalTimeoutMins, logoutNow]);

  return {
    isWarningVisible,
    secondsRemaining,
    totalTimeoutMins,
    resetTimer,
    logoutNow
  };
};
