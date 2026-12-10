import { Card } from "@/components/ui/card";

export function DashboardPlaceholder({ title }: { title: string }) {
  return (
    <main className="min-h-[70svh] bg-background px-4 py-10 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <p className="text-xs font-bold uppercase text-gold-dark">WedPlan dashboard</p>
        <h1 className="mt-2 font-serif text-3xl text-foreground sm:text-4xl">{title}</h1>
        <Card className="mt-8 rounded-3xl border border-gold/40 bg-white p-8 text-sm text-muted-foreground shadow-sm">
          Coming next
        </Card>
      </div>
    </main>
  );
}