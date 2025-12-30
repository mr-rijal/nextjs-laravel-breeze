'use client';

import { useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { useAuth } from '@/contexts/auth-context';
import { Loader2 } from 'lucide-react';

export default function AuthCallbackPage() {
  const searchParams = useSearchParams();
  const { socialiteCallback } = useAuth();

  useEffect(() => {
    // Get the provider from URL params or default to 'google'
    // Laravel Socialite typically redirects with provider in the URL
    const provider = searchParams.get('provider') || 'google';
    
    // Handle the OAuth callback
    socialiteCallback(provider);
  }, [searchParams, socialiteCallback]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <Loader2 className="w-12 h-12 text-blue-500 mx-auto mb-4 animate-spin" />
        <p className="text-gray-600">Completing authentication...</p>
      </div>
    </div>
  );
}

