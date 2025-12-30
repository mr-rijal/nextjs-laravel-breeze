'use client';

import { useState, FormEvent, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { GuestRoute } from '@/components/guest-route';
import { authService } from '@/lib/auth';
import { Files, Loader2, Lock, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription } from '@/components/ui/alert';
import Link from 'next/link';

export default function ResetPasswordPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    password_confirmation: '',
    token: '',
  });
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    const email = searchParams.get('email');
    const token = searchParams.get('token');
    
    if (email && token) {
      setFormData(prev => ({ ...prev, email, token }));
    }
  }, [searchParams]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrors({});
    
    if (!formData.token) {
      setErrors({ general: ['Invalid or missing reset token.'] });
      return;
    }

    setIsSubmitting(true);
    
    try {
      await authService.resetPassword({
        token: formData.token,
        email: formData.email,
        password: formData.password,
        password_confirmation: formData.password_confirmation,
      });
      setIsSuccess(true);
      setTimeout(() => {
        router.push('/login');
      }, 2000);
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

  return (
    <GuestRoute>
      <div className="min-h-screen flex items-center justify-center bg-background px-4">
        <div className="w-full max-w-md">
          <div className="flex flex-col">
            <div className="flex items-center gap-2 justify-center mb-6">
              <Files className="w-6 h-6 text-foreground" />
              <span className="text-foreground font-medium text-lg">Acme Inc.</span>
            </div>
            <Card className="mb-6">
              <CardHeader className="text-center">
                <CardTitle className="text-xl">Reset Password</CardTitle>
                <CardDescription>
                  {isSuccess 
                    ? 'Password reset successful! Redirecting to login...'
                    : 'Enter your new password below'
                  }
                </CardDescription>
              </CardHeader>
              <CardContent>
                {isSuccess ? (
                  <div className="text-center py-6">
                    <CheckCircle className="w-16 h-16 text-primary mx-auto mb-4" />
                    <p className="text-foreground">
                      Your password has been reset successfully.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit}>
                    <FieldGroup>
                      {errors.general && (
                        <Field>
                          <Alert variant="destructive">
                            <AlertDescription>{errors.general[0]}</AlertDescription>
                          </Alert>
                        </Field>
                      )}

                      <Field>
                        <FieldLabel htmlFor="email">Email</FieldLabel>
                        <Input
                          id="email"
                          type="email"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          required
                          disabled
                        />
                        {errors.email && (
                          <p className="text-destructive text-xs mt-1">{errors.email[0]}</p>
                        )}
                      </Field>

                      <Field>
                        <FieldLabel htmlFor="password">New Password</FieldLabel>
                        <Input
                          id="password"
                          type="password"
                          value={formData.password}
                          onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                          required
                        />
                        {errors.password && (
                          <p className="text-destructive text-xs mt-1">{errors.password[0]}</p>
                        )}
                      </Field>

                      <Field>
                        <FieldLabel htmlFor="password_confirmation">Confirm New Password</FieldLabel>
                        <Input
                          id="password_confirmation"
                          type="password"
                          value={formData.password_confirmation}
                          onChange={(e) => setFormData({ ...formData, password_confirmation: e.target.value })}
                          required
                        />
                        {errors.password_confirmation && (
                          <p className="text-destructive text-xs mt-1">{errors.password_confirmation[0]}</p>
                        )}
                      </Field>

                      <Field>
                        <Button type="submit" disabled={isSubmitting} className="w-full">
                          {isSubmitting ? (
                            <>
                              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                              Resetting...
                            </>
                          ) : (
                            <>
                              <Lock className="w-4 h-4 mr-2" />
                              Reset Password
                            </>
                          )}
                        </Button>
                        <FieldDescription className="text-center">
                          Remember your password? <Link href="/login" className="underline-offset-4 hover:underline">Sign in</Link>
                        </FieldDescription>
                      </Field>
                    </FieldGroup>
                  </form>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </GuestRoute>
  );
}

