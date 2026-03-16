import LoginForm from '../components/auth/LoginForm';
import { Toaster } from 'react-hot-toast';

export default function Login() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-600 via-primary-500 to-primary-800 flex items-center justify-center px-4">
      <LoginForm />
      <Toaster position="top-center" />
    </div>
  );
}
