import {Link} from 'react-router-dom';
import {useForm} from 'react-hook-form';
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from '@/components/ui/card';
import {Input} from '@/components/ui/input';
import {Label} from '@/components/ui/label';
import {Button} from '@/components/ui/button';
import {useLogin} from '@/hooks/mutations/useLogin';
import type {LoginRequest} from '@/types/auth.types';

type LoginFormData = LoginRequest;

export function LoginPage() {
    const login = useLogin();

    const {register, handleSubmit} = useForm<LoginFormData>();

    const onSubmit = (data: LoginFormData) => {
        login.mutate(data);
    };

    return (
        <div className="min-h-dvh flex flex-col items-center justify-center bg-background px-4">
            <div className="flex flex-row items-center gap-3 mb-6">
                <img
                    src="/safetransfer-logo.svg"
                    alt="SafeTransfer"
                    className="h-10 w-auto"
                />
                <span className="text-xl font-semibold">SafeTransfer</span>
            </div>
            <Card className="w-full max-w-md">
                <CardHeader className="space-y-2">
                    <div className="space-y-1 text-center">
                        <CardTitle className="text-2xl">Sign in</CardTitle>
                        <CardDescription>Enter your credentials to continue</CardDescription>
                    </div>
                </CardHeader>
                <form onSubmit={handleSubmit(onSubmit)}>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                            <Input
                                id="email"
                                type="email"
                                autoComplete="username"
                                className="py-5"
                                placeholder="you@example.com"
                                {...register('email')}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="password">Password</Label>
                            <Input
                                className="py-5"
                                id="password"
                                type="password"
                                autoComplete="current-password"
                                placeholder="••••••••"
                                {...register('password')}
                            />
                        </div>
                        {login.isError && (
                            <div className="text-sm text-destructive text-center">
                                Invalid email or password
                            </div>
                        )}
                        <Button type="submit" className="w-full p-5" disabled={login.isPending}>
                            {login.isPending ? 'Signing in...' : 'Sign in'}
                        </Button>
                        <div className="flex justify-center pt-3">
                            <p className="text-sm text-muted-foreground">
                                No account yet?{' '}
                                <Link to="/register"
                                      className="text-foreground underline underline-offset-4 hover:text-primary">
                                    Create one
                                </Link>
                            </p>
                        </div>
                    </CardContent>
                </form>
            </Card>
        </div>
    );
}
