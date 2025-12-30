'use client';

import { FormEvent } from 'react';
import Link from 'next/link';
import { Files, Loader2 } from 'lucide-react';
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Alert, AlertDescription } from "@/components/ui/alert"

interface LoginFormProps {
  formData: {
    email: string;
    password: string;
    remember: boolean;
  };
  errors?: Record<string, string[]>;
  isSubmitting?: boolean;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
  onEmailChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onRememberChange: (checked: boolean) => void;
  showSocialLogin?: boolean;
  onAppleLogin?: () => void;
  onGoogleLogin?: () => void;
  companyName?: string;
  className?: string;
}

export function LoginForm({
  className,
  formData,
  errors = {},
  isSubmitting = false,
  onSubmit,
  onEmailChange,
  onPasswordChange,
  onRememberChange,
  showSocialLogin = false,
  onAppleLogin,
  onGoogleLogin,
  companyName,
}: LoginFormProps) {
  return (
    <div className={cn("flex flex-col", className)}>
      {companyName && (
        <div className="flex items-center gap-2 justify-center mb-6">
          <Files className="w-6 h-6 text-foreground" />
          <span className="text-foreground font-medium text-lg">{companyName}</span>
        </div>
      )}
      <Card className="mb-6">
        <CardHeader className="text-center">
          <CardTitle className="text-xl">Welcome back</CardTitle>
          <CardDescription>
            {showSocialLogin ? 'Login with your Apple or Google account' : 'Enter your credentials to login'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit}>
            <FieldGroup>
              {showSocialLogin && (
                <>
                  <Field className="flex-col gap-3">
                    <Button 
                      variant="outline" 
                      type="button"
                      onClick={onAppleLogin}
                      className="w-full justify-center"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="w-5 h-5 mr-2">
                        <path
                          d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701"
                          fill="currentColor"
                        />
                      </svg>
                      Login with Apple
                    </Button>
                    <Button 
                      variant="outline" 
                      type="button"
                      onClick={onGoogleLogin}
                      className="w-full justify-center"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="w-5 h-5 mr-2">
                        <path
                          d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z"
                          fill="currentColor"
                        />
                      </svg>
                      Login with Google
                    </Button>
                  </Field>
                  <FieldSeparator className="*:data-[slot=field-separator-content]:bg-card">
                    Or continue with
                  </FieldSeparator>
                </>
              )}
              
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
                  value={formData.email}
                  onChange={(e) => onEmailChange(e.target.value)}
                  required
                />
                {errors.email && (
                  <p className="text-destructive text-xs mt-1">{errors.email[0]}</p>
                )}
              </Field>
              
              <Field>
                <div className="flex items-center">
                  <FieldLabel htmlFor="password">Password</FieldLabel>
                  <Link
                    href="/forgot-password"
                    className="ml-auto text-sm underline-offset-4 hover:underline"
                  >
                    Forgot your password?
                  </Link>
                </div>
                <Input
                  id="password"
                  type="password"
                  value={formData.password}
                  onChange={(e) => onPasswordChange(e.target.value)}
                  required
                />
                {errors.password && (
                  <p className="text-destructive text-xs mt-1">{errors.password[0]}</p>
                )}
              </Field>

              <Field>
                <Button type="submit" disabled={isSubmitting} className="w-full">
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Logging in...
                    </>
                  ) : (
                    'Login'
                  )}
                </Button>
                <FieldDescription className="text-center">
                  Don&apos;t have an account? <Link href="/register" className="underline-offset-4 hover:underline">Sign up</Link>
                </FieldDescription>
              </Field>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
      <FieldDescription className="text-center text-sm text-muted-foreground">
        By clicking continue, you agree to our <a href="#" className="underline-offset-4 hover:underline">Terms of Service</a>{" "}
        and <a href="#" className="underline-offset-4 hover:underline">Privacy Policy</a>.
      </FieldDescription>
    </div>
  )
}
