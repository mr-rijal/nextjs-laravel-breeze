'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/contexts/auth-context';
import { ProtectedRoute } from '@/components/protected-route';
import { authService } from '@/lib/auth';
import { Files, Loader2, Mail, CheckCircle, XCircle } from 'lucide-react';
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
  FieldGroup,
} from '@/components/ui/field';
import Link from 'next/link';

export default function VerifyEmailPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, refreshUser } = useAuth();
  const [isVerifying, setIsVerifying] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [isSent, setIsSent] = useState(false);

  useEffect(() => {
    // Check if user is already verified
    if (user?.email_verified_at) {
      setIsVerified(true);
    }

    // Check if verification link was clicked
    const id = searchParams.get('id');
    const hash = searchParams.get('hash');
    const expires = searchParams.get('expires');
    const signature = searchParams.get('signature');

    if (id && hash && expires && signature) {
      verifyEmail(id, hash, expires, signature);
    }
  }, [user, searchParams]);

  const verifyEmail = async (id: string, hash: string, expires: string, signature: string) => {
    setIsVerifying(true);
    setError(null);
    
    try {
      await authService.verifyEmail(id, hash, expires, signature);
      await refreshUser();
      setIsVerified(true);
    } catch (error: any) {
      setError(error.response?.data?.message || 'Verification failed. The link may be invalid or expired.');
    } finally {
      setIsVerifying(false);
    }
  };

  const sendVerificationEmail = async () => {
    setIsSending(true);
    setError(null);
    
    try {
      await authService.sendEmailVerification();
      setIsSent(true);
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to send verification email.');
    } finally {
      setIsSending(false);
    }
  };

  if (isVerified) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
          <div className="w-full max-w-md">
            <div className="flex flex-col">
              <div className="flex items-center gap-2 justify-center mb-6">
                <Files className="w-6 h-6 text-gray-700" />
                <span className="text-gray-700 font-medium text-lg">Acme Inc.</span>
              </div>
              <Card>
                <CardHeader className="text-center">
                  <CardTitle className="text-xl">Email Verified</CardTitle>
                  <CardDescription>
                    Your email has been successfully verified
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-6">
                    <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                    <p className="text-gray-600 mb-4">
                      Your email address <strong>{user?.email}</strong> has been verified.
                    </p>
                    <Link href="/dashboard">
                      <Button className="w-full">
                        Go to Dashboard
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="w-full max-w-md">
          <div className="flex flex-col">
            <div className="flex items-center gap-2 justify-center mb-6">
              <Files className="w-6 h-6 text-gray-700" />
              <span className="text-gray-700 font-medium text-lg">Acme Inc.</span>
            </div>
            <Card>
              <CardHeader className="text-center">
                <CardTitle className="text-xl">Verify Your Email</CardTitle>
                <CardDescription>
                  {isVerifying 
                    ? 'Verifying your email address...'
                    : isSent
                    ? 'Verification email sent! Check your inbox.'
                    : 'Please verify your email address to continue'
                  }
                </CardDescription>
              </CardHeader>
              <CardContent>
                <FieldGroup>
                  {error && (
                    <Field>
                      <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded text-sm flex items-center gap-2">
                        <XCircle className="w-4 h-4" />
                        {error}
                      </div>
                    </Field>
                  )}

                  {isVerifying ? (
                    <div className="text-center py-6">
                      <Loader2 className="w-12 h-12 text-blue-500 mx-auto mb-4 animate-spin" />
                      <p className="text-gray-600">Verifying your email...</p>
                    </div>
                  ) : (
                    <div className="text-center py-6">
                      <Mail className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-600 mb-4">
                        We've sent a verification link to <strong>{user?.email}</strong>
                      </p>
                      <p className="text-sm text-gray-500 mb-6">
                        Click the link in the email to verify your account. If you didn't receive the email, click the button below to resend it.
                      </p>
                      <Button 
                        onClick={sendVerificationEmail} 
                        disabled={isSending || isSent}
                        className="w-full"
                      >
                        {isSending ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Sending...
                          </>
                        ) : isSent ? (
                          <>
                            <CheckCircle className="w-4 h-4 mr-2" />
                            Email Sent!
                          </>
                        ) : (
                          <>
                            <Mail className="w-4 h-4 mr-2" />
                            Resend Verification Email
                          </>
                        )}
                      </Button>
                      <div className="mt-4">
                        <Link href="/dashboard">
                          <Button variant="outline" className="w-full">
                            Back to Dashboard
                          </Button>
                        </Link>
                      </div>
                    </div>
                  )}
                </FieldGroup>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}

