'use client';

import { useAuth } from '@/contexts/auth-context';
import { ProtectedRoute } from '@/components/protected-route';
import { DashboardLayout } from '@/components/dashboard-layout';
import { Mail } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function DashboardPage() {
  const { user } = useAuth();

  return (
    <ProtectedRoute>
      <DashboardLayout>
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Welcome back, {user?.name}!</h1>
            <p className="text-muted-foreground mt-2">Here's what's happening with your account today.</p>
          </div>

          {!user?.email_verified_at && (
            <div className="bg-muted border border-border rounded-lg p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-muted-foreground" />
                <div>
                  <p className="font-medium text-foreground">Verify your email address</p>
                  <p className="text-sm text-muted-foreground">Please verify your email to access all features.</p>
                </div>
              </div>
              <Link href="/verify-email">
                <Button variant="outline" size="sm">
                  Verify Email
                </Button>
              </Link>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="bg-white shadow rounded-lg p-6">
              <h3 className="text-sm font-medium text-muted-foreground mb-2">Email</h3>
              <p className="text-lg font-semibold text-foreground">{user?.email}</p>
            </div>
            <div className="bg-card shadow rounded-lg p-6">
              <h3 className="text-sm font-medium text-muted-foreground mb-2">Account Created</h3>
              <p className="text-lg font-semibold text-foreground">
                {user?.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}
              </p>
            </div>
            <div className="bg-card shadow rounded-lg p-6">
              <h3 className="text-sm font-medium text-muted-foreground mb-2">Email Verified</h3>
              <p className="text-lg font-semibold text-foreground">
                {user?.email_verified_at ? 'Yes' : 'No'}
              </p>
            </div>
          </div>

          <div className="bg-card shadow rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-4">Account Information</h2>
            <div className="space-y-3">
              <div className="flex justify-between py-2 border-b">
                <span className="text-muted-foreground">Name</span>
                <span className="font-medium text-foreground">{user?.name}</span>
              </div>
              <div className="flex justify-between py-2 border-b">
                <span className="text-muted-foreground">Email</span>
                <span className="font-medium text-foreground">{user?.email}</span>
              </div>
              <div className="flex justify-between py-2 border-b">
                <span className="text-muted-foreground">Email Verified</span>
                <span className="font-medium text-foreground">
                  {user?.email_verified_at 
                    ? new Date(user.email_verified_at).toLocaleDateString()
                    : 'Not verified'
                  }
                </span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-muted-foreground">Member Since</span>
                <span className="font-medium">
                  {user?.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}