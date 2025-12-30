'use client';

import { useEffect } from 'react';
import { useParams } from 'next/navigation';
import { useAuth } from '@/contexts/auth-context';
import { Loader2 } from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export default function AuthCallbackPage() {
  const params = useParams();
  const { socialiteCallback } = useAuth();
  const provider = (params?.provider as string) || 'google';

  useEffect(() => {
    // Handle the OAuth callback
    socialiteCallback(provider);
  }, [provider, socialiteCallback]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle>Completing Authentication</CardTitle>
          <CardDescription>
            Please wait while we complete your login...
          </CardDescription>
        </CardHeader>
        <CardContent className="text-center py-6">
          <Loader2 className="w-12 h-12 text-primary mx-auto mb-4 animate-spin" />
          <p className="text-muted-foreground">Completing authentication...</p>
        </CardContent>
      </Card>
    </div>
  );
}

