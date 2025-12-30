'use client';

import React, { useState, FormEvent, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/auth-context';
import { ProtectedRoute } from '@/components/protected-route';
import { DashboardLayout } from '@/components/dashboard-layout';
import { authService } from '@/lib/auth';
import { 
  User, 
  Lock, 
  Shield, 
  Trash2, 
  Loader2, 
  CheckCircle, 
  AlertCircle,
  Eye,
  EyeOff,
  Copy,
  Download
} from 'lucide-react';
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

export default function ProfilePage() {
  const { user, refreshUser, logout } = useAuth();
  const router = useRouter();
  
  // Profile edit state
  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    email: user?.email || '',
  });
  const [profileErrors, setProfileErrors] = useState<Record<string, string[]>>({});
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState(false);

  // Password change state
  const [passwordData, setPasswordData] = useState({
    current_password: '',
    password: '',
    password_confirmation: '',
  });
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });
  const [passwordErrors, setPasswordErrors] = useState<Record<string, string[]>>({});
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState(false);

  // 2FA state
  const [twoFactorCode, setTwoFactorCode] = useState('');
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [recoveryCodes, setRecoveryCodes] = useState<string[]>([]);
  const [isEnabling2FA, setIsEnabling2FA] = useState(false);
  const [isConfirming2FA, setIsConfirming2FA] = useState(false);
  const [isDisabling2FA, setIsDisabling2FA] = useState(false);
  const [showRecoveryCodes, setShowRecoveryCodes] = useState(false);
  const [twoFactorErrors, setTwoFactorErrors] = useState<Record<string, string[]>>({});

  // Delete account state
  const [deletePassword, setDeletePassword] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  // Update profile data when user changes
  React.useEffect(() => {
    if (user) {
      setProfileData({ name: user.name, email: user.email });
    }
  }, [user]);

  const handleUpdateProfile = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setProfileErrors({});
    setProfileSuccess(false);
    setIsUpdatingProfile(true);

    try {
      await authService.updateProfile(profileData);
      await refreshUser();
      setProfileSuccess(true);
      setTimeout(() => setProfileSuccess(false), 3000);
    } catch (error: any) {
      if (error.response?.data?.errors) {
        setProfileErrors(error.response.data.errors);
      } else {
        setProfileErrors({ general: ['Failed to update profile.'] });
      }
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  const handleChangePassword = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setPasswordErrors({});
    setPasswordSuccess(false);
    setIsChangingPassword(true);

    try {
      await authService.updatePassword(passwordData);
      setPasswordSuccess(true);
      setPasswordData({
        current_password: '',
        password: '',
        password_confirmation: '',
      });
      setTimeout(() => setPasswordSuccess(false), 3000);
    } catch (error: any) {
      if (error.response?.data?.errors) {
        setPasswordErrors(error.response.data.errors);
      } else {
        setPasswordErrors({ general: ['Failed to change password.'] });
      }
    } finally {
      setIsChangingPassword(false);
    }
  };

  const handleEnable2FA = async () => {
    setIsEnabling2FA(true);
    setTwoFactorErrors({});
    try {
      const response = await authService.enableTwoFactor();
      setQrCode(response.qr_code_svg);
      setRecoveryCodes(response.recovery_codes);
    } catch (error: any) {
      setTwoFactorErrors({ general: ['Failed to enable 2FA.'] });
    } finally {
      setIsEnabling2FA(false);
    }
  };

  const handleConfirm2FA = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setTwoFactorErrors({});
    setIsConfirming2FA(true);

    try {
      const response = await authService.confirmTwoFactor(twoFactorCode);
      setRecoveryCodes(response.recovery_codes);
      setShowRecoveryCodes(true);
      await refreshUser();
    } catch (error: any) {
      if (error.response?.data?.errors) {
        setTwoFactorErrors(error.response.data.errors);
      } else {
        setTwoFactorErrors({ general: ['Invalid code. Please try again.'] });
      }
    } finally {
      setIsConfirming2FA(false);
    }
  };

  const handleDisable2FA = async () => {
    setIsDisabling2FA(true);
    try {
      await authService.disableTwoFactor();
      setQrCode(null);
      setTwoFactorCode('');
      setRecoveryCodes([]);
      setShowRecoveryCodes(false);
      await refreshUser();
    } catch (error: any) {
      setTwoFactorErrors({ general: ['Failed to disable 2FA.'] });
    } finally {
      setIsDisabling2FA(false);
    }
  };

  const handleGetRecoveryCodes = async () => {
    try {
      const response = await authService.getTwoFactorRecoveryCodes();
      setRecoveryCodes(response.recovery_codes);
      setShowRecoveryCodes(true);
    } catch (error) {
      setTwoFactorErrors({ general: ['Failed to retrieve recovery codes.'] });
    }
  };

  const handleDeleteAccount = async () => {
    setIsDeleting(true);
    try {
      await authService.deleteAccount(deletePassword);
      await logout();
      router.push('/login');
    } catch (error: any) {
      if (error.response?.data?.errors) {
        setTwoFactorErrors(error.response.data.errors);
      } else {
        setTwoFactorErrors({ general: ['Failed to delete account.'] });
      }
    } finally {
      setIsDeleting(false);
    }
  };

  const copyRecoveryCodes = () => {
    navigator.clipboard.writeText(recoveryCodes.join('\n'));
  };

  const downloadRecoveryCodes = () => {
    const blob = new Blob([recoveryCodes.join('\n')], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'recovery-codes.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <ProtectedRoute>
      <DashboardLayout>
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Profile Settings</h1>
            <p className="text-muted-foreground mt-2">Manage your account settings and preferences.</p>
          </div>

          <Tabs defaultValue="profile" className="space-y-4">
            <TabsList>
              <TabsTrigger value="profile">
                <User className="w-4 h-4 mr-2" />
                Profile
              </TabsTrigger>
              <TabsTrigger value="password">
                <Lock className="w-4 h-4 mr-2" />
                Password
              </TabsTrigger>
              <TabsTrigger value="two-factor">
                <Shield className="w-4 h-4 mr-2" />
                Two-Factor Auth
              </TabsTrigger>
              <TabsTrigger value="danger" className="text-destructive">
                <Trash2 className="w-4 h-4 mr-2" />
                Danger Zone
              </TabsTrigger>
            </TabsList>

            {/* Profile Tab */}
            <TabsContent value="profile">
              <Card>
                <CardHeader>
                  <CardTitle>Profile Information</CardTitle>
                  <CardDescription>
                    Update your account's profile information and email address.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleUpdateProfile}>
                    <FieldGroup>
                      {profileSuccess && (
                        <Field>
                          <Alert className="bg-primary/10 border-primary/20">
                            <CheckCircle className="w-4 h-4 text-primary" />
                            <AlertDescription className="text-primary">
                              Profile updated successfully!
                            </AlertDescription>
                          </Alert>
                        </Field>
                      )}

                      {profileErrors.general && (
                        <Field>
                          <Alert variant="destructive">
                            <AlertDescription>{profileErrors.general[0]}</AlertDescription>
                          </Alert>
                        </Field>
                      )}

                      <Field>
                        <FieldLabel htmlFor="name">Name</FieldLabel>
                        <Input
                          id="name"
                          type="text"
                          value={profileData.name}
                          onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                          required
                        />
                        {profileErrors.name && (
                          <p className="text-destructive text-xs mt-1">{profileErrors.name[0]}</p>
                        )}
                      </Field>

                      <Field>
                        <FieldLabel htmlFor="email">Email</FieldLabel>
                        <Input
                          id="email"
                          type="email"
                          value={profileData.email}
                          onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                          required
                        />
                        {profileErrors.email && (
                          <p className="text-destructive text-xs mt-1">{profileErrors.email[0]}</p>
                        )}
                      </Field>

                      <Field>
                        <Button type="submit" disabled={isUpdatingProfile}>
                          {isUpdatingProfile ? (
                            <>
                              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                              Updating...
                            </>
                          ) : (
                            'Update Profile'
                          )}
                        </Button>
                      </Field>
                    </FieldGroup>
                  </form>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Password Tab */}
            <TabsContent value="password">
              <Card>
                <CardHeader>
                  <CardTitle>Change Password</CardTitle>
                  <CardDescription>
                    Ensure your account is using a strong, unique password.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleChangePassword}>
                    <FieldGroup>
                      {passwordSuccess && (
                        <Field>
                          <Alert className="bg-primary/10 border-primary/20">
                            <CheckCircle className="w-4 h-4 text-primary" />
                            <AlertDescription className="text-primary">
                              Password changed successfully!
                            </AlertDescription>
                          </Alert>
                        </Field>
                      )}

                      {passwordErrors.general && (
                        <Field>
                          <Alert variant="destructive">
                            <AlertDescription>{passwordErrors.general[0]}</AlertDescription>
                          </Alert>
                        </Field>
                      )}

                      <Field>
                        <FieldLabel htmlFor="current_password">Current Password</FieldLabel>
                        <div className="relative">
                          <Input
                            id="current_password"
                            type={showPasswords.current ? 'text' : 'password'}
                            value={passwordData.current_password}
                            onChange={(e) => setPasswordData({ ...passwordData, current_password: e.target.value })}
                            required
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="absolute right-0 top-0 h-full"
                            onClick={() => setShowPasswords({ ...showPasswords, current: !showPasswords.current })}
                          >
                            {showPasswords.current ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </Button>
                        </div>
                        {passwordErrors.current_password && (
                          <p className="text-destructive text-xs mt-1">{passwordErrors.current_password[0]}</p>
                        )}
                      </Field>

                      <Field>
                        <FieldLabel htmlFor="password">New Password</FieldLabel>
                        <div className="relative">
                          <Input
                            id="password"
                            type={showPasswords.new ? 'text' : 'password'}
                            value={passwordData.password}
                            onChange={(e) => setPasswordData({ ...passwordData, password: e.target.value })}
                            required
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="absolute right-0 top-0 h-full"
                            onClick={() => setShowPasswords({ ...showPasswords, new: !showPasswords.new })}
                          >
                            {showPasswords.new ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </Button>
                        </div>
                        {passwordErrors.password && (
                          <p className="text-destructive text-xs mt-1">{passwordErrors.password[0]}</p>
                        )}
                      </Field>

                      <Field>
                        <FieldLabel htmlFor="password_confirmation">Confirm New Password</FieldLabel>
                        <div className="relative">
                          <Input
                            id="password_confirmation"
                            type={showPasswords.confirm ? 'text' : 'password'}
                            value={passwordData.password_confirmation}
                            onChange={(e) => setPasswordData({ ...passwordData, password_confirmation: e.target.value })}
                            required
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="absolute right-0 top-0 h-full"
                            onClick={() => setShowPasswords({ ...showPasswords, confirm: !showPasswords.confirm })}
                          >
                            {showPasswords.confirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </Button>
                        </div>
                        {passwordErrors.password_confirmation && (
                          <p className="text-destructive text-xs mt-1">{passwordErrors.password_confirmation[0]}</p>
                        )}
                      </Field>

                      <Field>
                        <Button type="submit" disabled={isChangingPassword}>
                          {isChangingPassword ? (
                            <>
                              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                              Changing...
                            </>
                          ) : (
                            'Change Password'
                          )}
                        </Button>
                      </Field>
                    </FieldGroup>
                  </form>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Two-Factor Auth Tab */}
            <TabsContent value="two-factor">
              <Card>
                <CardHeader>
                  <CardTitle>Two-Factor Authentication</CardTitle>
                  <CardDescription>
                    Add an additional layer of security to your account.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <FieldGroup>
                    {twoFactorErrors.general && (
                      <Field>
                        <Alert variant="destructive">
                          <AlertDescription>{twoFactorErrors.general[0]}</AlertDescription>
                        </Alert>
                      </Field>
                    )}

                    {user?.two_factor_enabled && user?.two_factor_confirmed ? (
                      <div className="space-y-4">
                        <Alert className="bg-primary/10 border-primary/20">
                          <Shield className="w-4 h-4 text-primary" />
                          <AlertDescription className="text-primary">
                            Two-factor authentication is enabled.
                          </AlertDescription>
                        </Alert>

                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            onClick={handleGetRecoveryCodes}
                          >
                            <Download className="w-4 h-4 mr-2" />
                            Show Recovery Codes
                          </Button>
                          <Button
                            variant="destructive"
                            onClick={handleDisable2FA}
                            disabled={isDisabling2FA}
                          >
                            {isDisabling2FA ? (
                              <>
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                Disabling...
                              </>
                            ) : (
                              'Disable 2FA'
                            )}
                          </Button>
                        </div>

                        {showRecoveryCodes && recoveryCodes.length > 0 && (
                          <div className="space-y-2">
                            <Alert>
                              <AlertCircle className="w-4 h-4" />
                              <AlertDescription>
                                Store these recovery codes in a safe place. You can use them to access your account if you lose your device.
                              </AlertDescription>
                            </Alert>
                            <div className="bg-muted p-4 rounded-lg font-mono text-sm space-y-1">
                              {recoveryCodes.map((code, index) => (
                                <div key={index}>{code}</div>
                              ))}
                            </div>
                            <div className="flex gap-2">
                              <Button variant="outline" onClick={copyRecoveryCodes}>
                                <Copy className="w-4 h-4 mr-2" />
                                Copy
                              </Button>
                              <Button variant="outline" onClick={downloadRecoveryCodes}>
                                <Download className="w-4 h-4 mr-2" />
                                Download
                              </Button>
                            </div>
                          </div>
                        )}
                      </div>
                    ) : qrCode ? (
                      <form onSubmit={handleConfirm2FA} className="space-y-4">
                        <div>
                          <p className="text-sm text-muted-foreground mb-2">
                            Scan this QR code with your authenticator app:
                          </p>
                          <div 
                            className="bg-white p-4 rounded-lg inline-block"
                            dangerouslySetInnerHTML={{ __html: qrCode }}
                          />
                        </div>
                        <Field>
                          <FieldLabel>Enter Code</FieldLabel>
                          <div className="flex justify-center">
                            <InputOTP
                              maxLength={6}
                              value={twoFactorCode}
                              onChange={(value: string) => {
                                // Only allow numbers
                                const numbersOnly = value.replace(/\D/g, '');
                                setTwoFactorCode(numbersOnly);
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
                            Enter the 6-digit code from your authenticator app to confirm setup.
                          </FieldDescription>
                          {twoFactorErrors.code && (
                            <p className="text-destructive text-xs mt-1">{twoFactorErrors.code[0]}</p>
                          )}
                        </Field>
                        <Button type="submit" disabled={isConfirming2FA}>
                          {isConfirming2FA ? (
                            <>
                              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                              Confirming...
                            </>
                          ) : (
                            'Confirm Setup'
                          )}
                        </Button>
                      </form>
                    ) : (
                      <div>
                        <p className="text-sm text-muted-foreground mb-4">
                          Two-factor authentication adds an additional layer of security to your account by requiring more than just a password to sign in.
                        </p>
                        <Button onClick={handleEnable2FA} disabled={isEnabling2FA}>
                          {isEnabling2FA ? (
                            <>
                              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                              Enabling...
                            </>
                          ) : (
                            <>
                              <Shield className="w-4 h-4 mr-2" />
                              Enable Two-Factor Authentication
                            </>
                          )}
                        </Button>
                      </div>
                    )}
                  </FieldGroup>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Danger Zone Tab */}
            <TabsContent value="danger">
              <Card>
                <CardHeader>
                  <CardTitle className="text-destructive">Delete Account</CardTitle>
                  <CardDescription>
                    Once you delete your account, there is no going back. Please be certain.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
                    <DialogTrigger asChild>
                      <Button variant="destructive">
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete Account
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Are you absolutely sure?</DialogTitle>
                        <DialogDescription>
                          This action cannot be undone. This will permanently delete your account and remove all of your data from our servers.
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4">
                        <Field>
                          <FieldLabel htmlFor="delete_password">Enter your password to confirm</FieldLabel>
                          <Input
                            id="delete_password"
                            type="password"
                            value={deletePassword}
                            onChange={(e) => setDeletePassword(e.target.value)}
                            placeholder="Your password"
                          />
                          {twoFactorErrors.password && (
                            <p className="text-destructive text-xs mt-1">{twoFactorErrors.password[0]}</p>
                          )}
                        </Field>
                      </div>
                      <DialogFooter>
                        <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>
                          Cancel
                        </Button>
                        <Button variant="destructive" onClick={handleDeleteAccount} disabled={isDeleting || !deletePassword}>
                          {isDeleting ? (
                            <>
                              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                              Deleting...
                            </>
                          ) : (
                            'Delete Account'
                          )}
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}

