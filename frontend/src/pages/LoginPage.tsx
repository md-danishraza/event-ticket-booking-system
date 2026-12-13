import { Link } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export function LoginPage() {
  return (
    <div className="mx-auto flex max-w-md justify-center px-4 py-16">
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Sign In</CardTitle>
          <CardDescription>
            Authentication form will be wired in Phase H.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Need an account?{' '}
          <Link to="/register" className="text-primary hover:underline">
            Register
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
