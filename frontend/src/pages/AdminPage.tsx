import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export function AdminPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Card>
        <CardHeader>
          <CardTitle>Admin Event Management</CardTitle>
          <CardDescription>
            Create, edit, delete events and add seats in Phase K.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Protected admin route active.
        </CardContent>
      </Card>
    </div>
  );
}
