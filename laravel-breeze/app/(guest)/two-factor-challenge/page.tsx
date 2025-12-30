'use client';

import { useState, FormEvent } from 'react';
import { useAuth } from '@/contexts/auth-context';
import { GuestRoute } from '@/components/guest-route';
import { Files, Loader2, Shield } from 'lucide-react';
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from '@/components/ui/input-otp';

export default function TwoFactorChallengePage() {
  const { twoFactorChallenge } = useAuth();
  const [code, setCode] = useState('');
  const [recoveryCode, setRecoveryCode] = useState('');
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState('code');

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrors({});
    setIsSubmitting(true);
    
    try {
      if (activeTab === 'code') {
        await twoFactorChallenge({ code });
      } else {
        await twoFactorChallenge({ recovery_code: recoveryCode });
      }
    } catch (error: any) {
      if (error.response?.data?.errors) {
        setErrors(error.response.data.errors);
      } else if (error.response?.data?.message) {
        setErrors({ general: [error.response.data.message] });
      } else {
        setErrors({ general: ['Invalid code. Please try again.'] });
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
                <div className="flex justify-center mb-2">
                  <Shield className="w-8 h-8 text-primary" />
                </div>
                <CardTitle className="text-xl">Two-Factor Authentication</CardTitle>
                <CardDescription>
                  Please enter your authentication code to continue
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit}>
                  <FieldGroup>
                    {errors.general && (
                      <Field>
                        <Alert variant="destructive">
                          <AlertDescription>{errors.general[0]}</AlertDescription>
                        </Alert>
                      </Field>
                    )}

                    <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                      <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="code">Authentication Code</TabsTrigger>
                        <TabsTrigger value="recovery">Recovery Code</TabsTrigger>
                      </TabsList>
                      
                      <TabsContent value="code" className="space-y-4 mt-4">
                        <Field>
                          <FieldLabel>Authentication Code</FieldLabel>
                          <div className="flex justify-center">
                            <InputOTP
                              maxLength={6}
                              value={code}
                              onChange={(value: string) => {
                                // Only allow numbers
                                const numbersOnly = value.replace(/\D/g, '');
                                setCode(numbersOnly);
                              }}
                            >
                              <InputOTPGroup>
                                <InputOTPSlot index={0} />
                                <InputOTPSlot index={1} />
                                <InputOTPSlot index={2} />
                              </InputOTPGroup>
                              <InputOTPSeparator />
                              <InputOTPGroup>
                                <InputOTPSlot index={3} />
                                <InputOTPSlot index={4} />
                                <InputOTPSlot index={5} />
                              </InputOTPGroup>
                            </InputOTP>
                          </div>
                          <FieldDescription>
                            Enter the 6-digit code from your authenticator app
                          </FieldDescription>
                          {errors.code && (
                            <p className="text-destructive text-xs mt-1">{errors.code[0]}</p>
                          )}
                        </Field>
                      </TabsContent>

                      <TabsContent value="recovery" className="space-y-4 mt-4">
                        <Field>
                          <FieldLabel htmlFor="recovery_code">Recovery Code</FieldLabel>
                          <Input
                            id="recovery_code"
                            type="text"
                            placeholder="xxxx-xxxx-xxxx"
                            value={recoveryCode}
                            onChange={(e) => setRecoveryCode(e.target.value)}
                            required={activeTab === 'recovery'}
                          />
                          <FieldDescription>
                            Enter one of your recovery codes to access your account
                          </FieldDescription>
                          {errors.recovery_code && (
                            <p className="text-destructive text-xs mt-1">{errors.recovery_code[0]}</p>
                          )}
                        </Field>
                      </TabsContent>
                    </Tabs>

                    <Field>
                      <Button type="submit" disabled={isSubmitting} className="w-full">
                        {isSubmitting ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Verifying...
                          </>
                        ) : (
                          'Verify'
                        )}
                      </Button>
                    </Field>
                  </FieldGroup>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </GuestRoute>
  );
}

