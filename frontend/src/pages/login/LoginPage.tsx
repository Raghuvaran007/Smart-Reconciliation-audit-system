import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { authApi } from '../../api/auth.api';
import { authStore } from '../../store/auth.store';
import { useToast } from '../../components/ui/toast';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Spinner } from '../../components/loaders/spinner';
import { Badge } from '../../components/ui/badge';

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

type LoginFormData = z.infer<typeof loginSchema>;

export const LoginPage = () => {
  const navigate = useNavigate();
  const { addToast } = useToast();
  const { login } = authStore();
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true);
    try {
      const response = await authApi.login(data);
      login(response.accessToken, response.user);
      addToast({
        title: 'Login successful',
        description: `Welcome, ${response.user.name}!`,
        variant: 'success',
      });
      navigate('/dashboard');
    } catch (error: any) {
      addToast({
        title: 'Login failed',
        description: error.response?.data?.message || 'Invalid credentials',
        variant: 'error',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto flex min-h-screen max-w-7xl items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid w-full max-w-4xl grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="hidden rounded-2xl border border-gray-200 bg-gradient-to-br from-white to-gray-50 p-8 shadow-sm lg:block">
            <div className="text-sm font-semibold text-gray-900">Smart Reconciliation & Audit</div>
            <div className="mt-2 text-3xl font-bold tracking-tight text-gray-900">
              Enterprise-grade reconciliation UI
            </div>
            <div className="mt-3 text-sm text-gray-600">
              Upload transaction files, monitor async processing, review reconciliation results, apply manual corrections,
              and inspect immutable audit trails.
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              <Badge variant="info">Role-aware</Badge>
              <Badge variant="default">Server pagination</Badge>
              <Badge variant="default">Polling</Badge>
              <Badge variant="default">Immutable audit</Badge>
            </div>
          </div>

          <Card className="w-full">
            <CardHeader>
              <CardTitle>Sign in</CardTitle>
              <CardDescription>Use your email and password to authenticate.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" placeholder="admin@example.com" {...register('email')} />
                  {errors.email ? <p className="text-sm text-rose-600">{errors.email.message}</p> : null}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input id="password" type="password" placeholder="Enter your password" {...register('password')} />
                  {errors.password ? <p className="text-sm text-rose-600">{errors.password.message}</p> : null}
                </div>
                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? (
                    <>
                      <Spinner size="sm" />
                      <span className="ml-2">Signing in…</span>
                    </>
                  ) : (
                    'Sign in'
                  )}
                </Button>
              </form>

              <div className="mt-6 rounded-lg border border-gray-200 bg-gray-50 p-4 text-sm text-gray-700">
                <div className="font-semibold text-gray-900">Test credentials</div>
                <div className="mt-2 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-gray-600">Admin</span>
                    <span className="font-mono text-xs">admin@example.com / admin123</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-gray-600">Analyst</span>
                    <span className="font-mono text-xs">analyst@example.com / analyst123</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-gray-600">Viewer</span>
                    <span className="font-mono text-xs">viewer@example.com / viewer123</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
