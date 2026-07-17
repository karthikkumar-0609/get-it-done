import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Spinner() {
  return (
    <svg
      className="animate-spin h-5 w-5"
      viewBox="0 0 24 24"
      fill="none"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="3"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
      />
    </svg>
  );
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none">
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
        fill="#888"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#999"
      />
      <path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        fill="#777"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        fill="#666"
      />
    </svg>
  );
}

export default function LoginPage() {
  const { user, loading, login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user && !loading) {
      navigate('/tasks', { replace: true });
    }
  }, [user, loading, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white dark:bg-neutral-950">
        <Spinner />
      </div>
    );
  }

  if (user) return null;

  return (
    <div className="min-h-screen flex items-center justify-center bg-white dark:bg-neutral-950 px-4">
      <div className="w-full max-w-sm p-8">
        {/* Branding */}
        <div className="text-center mb-10">
          <div className="flex items-center justify-center gap-2 mb-3">
            <h1 className="text-3xl font-bold text-neutral-900 dark:text-white tracking-tight">
              Get It Done
            </h1>
            <span className="inline-block w-2 h-2 rounded-full bg-neutral-900 dark:bg-white mt-1" />
          </div>
          <p className="text-sm text-neutral-400">
            Organize your work and life
          </p>
        </div>

        {/* Google Sign In */}
        <button
          onClick={login}
          disabled={loading}
          className="w-full flex items-center justify-center gap-3 px-6 py-3 rounded-lg border border-neutral-200 dark:border-neutral-700 text-sm font-medium text-neutral-900 dark:text-white hover:bg-neutral-50 dark:hover:bg-neutral-900 transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (
            <Spinner />
          ) : (
            <>
              <GoogleIcon />
              Continue with Google
            </>
          )}
        </button>

        {/* Terms */}
        <p className="mt-8 text-center text-xs text-neutral-400 leading-relaxed">
          By continuing, you agree to our{' '}
          <span className="underline underline-offset-2 cursor-pointer hover:text-neutral-600 dark:hover:text-neutral-300 transition-colors">
            Terms of Service
          </span>{' '}
          and{' '}
          <span className="underline underline-offset-2 cursor-pointer hover:text-neutral-600 dark:hover:text-neutral-300 transition-colors">
            Privacy Policy
          </span>
        </p>
      </div>
    </div>
  );
}
