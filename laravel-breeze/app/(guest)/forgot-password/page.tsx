'use client';

import { useState, FormEvent } from 'react';
import { GuestRoute } from '@/components/guest-route';
import { authService } from '@/lib/auth';
import { Files, Loader2, Mail, CheckCircle } from 'lucide-react';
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

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrors({});
    setIsSubmitting(true);
    
    try {
      await authService.forgotPassword(email);
      setIsSuccess(true);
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
                <CardTitle className="text-xl">Forgot Password</CardTitle>
                <CardDescription>
                  {isSuccess 
                    ? 'Check your email for password reset instructions'
                    : 'Enter your email address and we\'ll send you a link to reset your password'
                  }
                </CardDescription>
              </CardHeader>
              <CardContent>
                {isSuccess ? (
                  <div className="text-center py-6">
                    <CheckCircle className="w-16 h-16 text-primary mx-auto mb-4" />
                    <p className="text-foreground mb-4">
                      We've sent a password reset link to <strong>{email}</strong>
                    </p>
                    <Link href="/login">
                      <Button variant="outline" className="w-full">
                        Back to Login
                      </Button>
                    </Link>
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
                          placeholder="m@example.com"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          required
                        />
                        {errors.email && (
                          <p className="text-destructive text-xs mt-1">{errors.email[0]}</p>
                        )}
                      </Field>

                      <Field>
                        <Button type="submit" disabled={isSubmitting} className="w-full">
                          {isSubmitting ? (
                            <>
                              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                              Sending...
                            </>
                          ) : (
                            <>
                              <Mail className="w-4 h-4 mr-2" />
                              Send Reset Link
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

