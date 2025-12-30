'use client';

import { useState, FormEvent } from 'react';
import { useAuth } from '@/contexts/auth-context';
import { GuestRoute } from '@/components/guest-route';
import { RegisterForm } from '@/components/register-form';

export default function RegisterPage() {
  const { register } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
  });
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrors({});
    setIsSubmitting(true);
    
    try {
      await register(formData);
    } catch (error: any) {
      if (error.response?.data?.errors) {
        setErrors(error.response.data.errors);
      } else {
        setErrors({ general: ['An error occurred. Please try again.'] });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <GuestRoute>
      <div className="min-h-screen flex items-center justify-center bg-background px-4">
        <div className="w-full max-w-md">
          <RegisterForm
            formData={formData}
            errors={errors}
            isSubmitting={isSubmitting}
            onSubmit={handleSubmit}
            onNameChange={(value) => setFormData({ ...formData, name: value })}
            onEmailChange={(value) => setFormData({ ...formData, email: value })}
            onPasswordChange={(value) => setFormData({ ...formData, password: value })}
            onPasswordConfirmationChange={(value) => setFormData({ ...formData, password_confirmation: value })}
            companyName="Acme Inc."
          />
        </div>
      </div>
    </GuestRoute>
  );
}