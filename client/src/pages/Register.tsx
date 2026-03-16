import RegisterForm from '../components/auth/RegisterForm';
import { Toaster } from 'react-hot-toast';

export default function Register() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-600 via-primary-500 to-primary-800 flex items-center justify-center px-4 py-8">
      <RegisterForm />
      <Toaster position="top-center" />
    </div>
  );
}
