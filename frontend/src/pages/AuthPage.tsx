import { useAuth } from '../context/AuthContext';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthInput from '../components/AuthInput';
import LoadingButton from '../components/LoadingButton'; // ✅ Import LoadingButton
import { motion } from 'framer-motion';
import { pageVariants, pageTransition } from '../lib/animations';

type View = 'signin' | 'register';

export default function AuthPage() {
  const [view, setView] = useState<View>('signin');
  const [error, setError] = useState<string | null>(null);
  const [signInLoading, setSignInLoading] = useState(false); // ✅
  const [registerLoading, setRegisterLoading] = useState(false); // ✅
  const navigate = useNavigate();
  const { login } = useAuth();

  // --- Sign In Logic ---
  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSignInLoading(true); // ✅ show loader
    const formData = new FormData(e.currentTarget as HTMLFormElement);
    const email = formData.get('email');
    const password = formData.get('password');

    try {
      const apiUrl = `${import.meta.env.VITE_API_BASE_URL}/api/auth/login`;
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Login failed');

      login(data.token);
      navigate('/');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSignInLoading(false);
    }
  };

  // --- Register Logic ---
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setRegisterLoading(true); // ✅ show loader
    const formData = new FormData(e.currentTarget as HTMLFormElement);

    const dob = `${formData.get('dob-year')}-${formData.get('dob-month')}-${formData.get('dob-day')}`;

    const data = {
      email: formData.get('email'),
      password: formData.get('password'),
      title: formData.get('title'),
      firstName: formData.get('firstName'),
      lastName: formData.get('lastName'),
      countryCode: '+91',
      phone: formData.get('phone'),
      dob: dob,
    };

    try {
      const apiUrl = `${import.meta.env.VITE_API_BASE_URL}/api/auth/register`;
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const resData = await response.json();
      if (!response.ok) throw new Error(resData.error || 'Registration failed');

      setView('signin'); // success
    } catch (err: any) {
      setError(err.message);
    } finally {
      setRegisterLoading(false);
    }
  };

  return (
    <motion.div
      initial="initial"
      animate="in"
      exit="out"
      variants={pageVariants}
      transition={pageTransition}
    >
      <div className="max-w-xl mx-auto p-8">
        <h1 className="text-3xl font-medium text-center uppercase tracking-widest my-8">
          Account
        </h1>

        {/* --- Tab Toggles --- */}
        <div className="flex justify-center gap-12 mb-12">
          <button
            onClick={() => setView('signin')}
            className={`text-sm uppercase tracking-widest pb-2 ${
              view === 'signin' ? 'border-b-2 border-black' : 'text-gray-500'
            }`}
          >
            Sign In
          </button>
          <button
            onClick={() => setView('register')}
            className={`text-sm uppercase tracking-widest pb-2 ${
              view === 'register' ? 'border-b-2 border-black' : 'text-gray-500'
            }`}
          >
            Register
          </button>
        </div>

        {/* --- Render Forms --- */}
        {view === 'signin' ? (
          <SignInForm onSubmit={handleSignIn} error={error} loading={signInLoading} />
        ) : (
          <RegisterForm onSubmit={handleRegister} error={error} loading={registerLoading} />
        )}
      </div>
    </motion.div>
  );
}

// --- Sign In Form Component ---
const SignInForm = ({
  onSubmit,
  error,
  loading,
}: {
  onSubmit: (e: React.FormEvent) => void;
  error: string | null;
  loading: boolean;
}) => (
  <form onSubmit={onSubmit} className="space-y-10">
    <AuthInput label="Email" id="email" name="email" type="email" required />
    <AuthInput label="Password" id="password" name="password" type="password" required />
    {error && <p className="text-red-500 text-sm">{error}</p>}

    {/* ✅ LoadingButton replaces normal button */}
    <LoadingButton
      type="submit"
      loading={loading}
      className="w-full bg-black text-white py-3 uppercase text-sm tracking-widest hover:bg-gray-800"
    >
      Sign In
    </LoadingButton>
  </form>
);

// --- Register Form Component ---
const RegisterForm = ({
  onSubmit,
  error,
  loading,
}: {
  onSubmit: (e: React.FormEvent) => void;
  error: string | null;
  loading: boolean;
}) => (
  <form onSubmit={onSubmit} className="space-y-10">
    <AuthInput label="Email" id="email" name="email" type="email" required />
    <AuthInput label="Title" id="title" name="title" type="text" />
    <AuthInput label="First Name" id="firstName" name="firstName" type="text" required />
    <AuthInput label="Last Name" id="lastName" name="lastName" type="text" required />

    <div className="flex gap-4">
      <div className="w-1/3">
        <AuthInput
          label="Country code"
          id="countryCode"
          name="countryCode"
          type="text"
          value="+91 (IN)"
          readOnly
        />
      </div>
      <div className="w-2/3">
        <AuthInput label="Telephone (optional)" id="phone" name="phone" type="tel" />
      </div>
    </div>

    <div>
      <label className="text-xs text-gray-500">Date of birth (optional)</label>
      <div className="flex gap-4 mt-2">
        <AuthInput label="Day" id="dob-day" name="dob-day" type="text" />
        <AuthInput label="Month" id="dob-month" name="dob-month" type="text" />
        <AuthInput label="Year" id="dob-year" name="dob-year" type="text" />
      </div>
    </div>

    <AuthInput label="Password" id="password" name="password" type="password" required />
    {error && <p className="text-red-500 text-sm">{error}</p>}

    {/* ✅ LoadingButton replaces normal button */}
    <LoadingButton
      type="submit"
      loading={loading}
      className="w-full bg-black text-white py-3 uppercase text-sm tracking-widest hover:bg-gray-800"
    >
      Create Account
    </LoadingButton>
  </form>
);
