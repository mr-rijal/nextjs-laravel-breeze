'use client';

import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/auth-context';
import { GuestRoute } from '@/components/guest-route';
import { LoginForm } from '@/components/login-form';

export default function LoginPage() {
  const { login, socialiteRedirect } = useAuth();
  const router = useRouter();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    remember: false,
  });
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrors({});
    setIsSubmitting(true);
    
    try {
      const result = await login(formData);
      if (result?.requiresTwoFactor) {
        router.push('/two-factor-challenge');
        return;
      }
    } catch (error: any) {
      if (error.response?.data?.errors) {
        setErrors(error.response.data.errors);
      } else if (error.response?.data?.message) {
        setErrors({ general: [error.response.data.message] });
      } else {
        setErrors({ general: ['An error occurred. Please try again.'] });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAppleLogin = () => {
    socialiteRedirect('apple');
  };

  const handleGoogleLogin = () => {
    socialiteRedirect('google');
  };

  return (
    <GuestRoute>
      <div className="min-h-screen flex items-center justify-center bg-background px-4">
        <div className="w-full max-w-md">
          <LoginForm
            formData={formData}
            errors={errors}
            isSubmitting={isSubmitting}
            onSubmit={handleSubmit}
            onEmailChange={(value) => setFormData({ ...formData, email: value })}
            onPasswordChange={(value) => setFormData({ ...formData, password: value })}
            onRememberChange={(checked) => setFormData({ ...formData, remember: checked })}
            showSocialLogin={true}
            onAppleLogin={handleAppleLogin}
            onGoogleLogin={handleGoogleLogin}
            companyName="Acme Inc."
          />
        </div>
      </div>
    </GuestRoute>
  );
}