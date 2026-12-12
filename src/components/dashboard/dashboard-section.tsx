import { Clock3, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { redirect } from "next/navigation";
import { dashboardForRole, type DashboardRole } from "@/lib/dashboard-navigation";
import { getServerSession } from "@/lib/server-auth";

export async function DashboardSection({
  role,
  title,
  description,
}: {
  role: DashboardRole;
  title: string;
  description: string;
}) {
  const session = await getServerSession();
  if (!session?.user) redirect("/sign-in");
  if (session.user.isBlocked) redirect("/blocked");
  if (session.user.role !== role) {
    const destination = session.user.role ? dashboardForRole(session.user.role) : "/sign-in";
    redirect(destination);
  }

  return (
    <section className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-gold-dark">
            {role} dashboard
          </p>
          <h2 className="mt-2 font-serif text-3xl leading-tight text-foreground sm:text-4xl">
            {title}
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
            {description}
          </p>
        </div>
        <Badge variant="outline" className="w-fit border-gold/50 bg-white px-3 py-1.5 text-gold-dark">
          <Clock3 aria-hidden="true" />
          Dashboard preview
        </Badge>
      </header>

      <Card className="min-h-72 justify-center rounded-3xl border border-gold/30 bg-white py-10 shadow-sm">
        <CardContent className="mx-auto flex max-w-lg flex-col items-center px-6 text-center">
          <span className="flex size-14 items-center justify-center rounded-full bg-secondary text-wine">
            <Sparkles aria-hidden="true" className="size-6" />
          </span>
          <h3 className="mt-5 font-serif text-2xl text-foreground">{title}</h3>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            This dashboard section is coming soon. Your WedPlan workspace is ready for the next features.
          </p>
        </CardContent>
      </Card>
    </section>
  );
}
