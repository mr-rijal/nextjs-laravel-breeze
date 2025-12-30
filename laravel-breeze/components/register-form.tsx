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
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Alert, AlertDescription } from "@/components/ui/alert"

interface RegisterFormProps {
  formData: {
    name: string;
    email: string;
    password: string;
    password_confirmation: string;
  };
  errors?: Record<string, string[]>;
  isSubmitting?: boolean;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
  onNameChange: (value: string) => void;
  onEmailChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onPasswordConfirmationChange: (value: string) => void;
  companyName?: string;
  className?: string;
}

export function RegisterForm({
  className,
  formData,
  errors = {},
  isSubmitting = false,
  onSubmit,
  onNameChange,
  onEmailChange,
  onPasswordChange,
  onPasswordConfirmationChange,
  companyName,
}: RegisterFormProps) {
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
          <CardTitle className="text-xl">Create an account</CardTitle>
          <CardDescription>
            Enter your information to get started
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit}>
            <FieldGroup>
              {errors.general && (
                <Field>
                  <Alert variant="destructive">
                    <AlertDescription>{errors.general[0]}</AlertDescription>
                  </Alert>
                </Field>
              )}

              <Field>
                <FieldLabel htmlFor="name">Name</FieldLabel>
                <Input
                  id="name"
                  type="text"
                  placeholder="John Doe"
                  value={formData.name}
                  onChange={(e) => onNameChange(e.target.value)}
                  required
                />
                {errors.name && (
                  <p className="text-destructive text-xs mt-1">{errors.name[0]}</p>
                )}
              </Field>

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
                <FieldLabel htmlFor="password">Password</FieldLabel>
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
                <FieldLabel htmlFor="password_confirmation">Confirm Password</FieldLabel>
                <Input
                  id="password_confirmation"
                  type="password"
                  value={formData.password_confirmation}
                  onChange={(e) => onPasswordConfirmationChange(e.target.value)}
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
                      Registering...
                    </>
                  ) : (
                    'Register'
                  )}
                </Button>
                <FieldDescription className="text-center">
                  Already have an account? <Link href="/login" className="underline-offset-4 hover:underline">Sign in</Link>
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

