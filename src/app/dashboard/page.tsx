import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getApiUrl } from "@/lib/api-url";

type AuthSession = {
  user?: {
    name: string;
    role?: string;
  };
} | null;

export default async function DashboardPage() {
  const cookieHeader = (await cookies()).getAll().map(({ name, value }) => `${name}=${value}`).join("; ");
  const response = await fetch(`${getApiUrl()}/api/auth/get-session`, {
    headers: { cookie: cookieHeader },
    cache: "no-store",
  });

  if (!response.ok) redirect("/sign-in");

  const session = await response.json() as AuthSession;
  if (!session?.user) redirect("/sign-in");

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl items-center px-4 py-10">
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Welcome</CardTitle>
        </CardHeader>
        <CardContent>
          Signed in as {session.user.name} ({session.user.role})
        </CardContent>
      </Card>
    </main>
  );
}
