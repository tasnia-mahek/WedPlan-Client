import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getServerSession } from "@/lib/server-auth";

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<PaymentPageFallback />}>
      <PaymentSuccessContent />
    </Suspense>
  );
}

async function PaymentSuccessContent() {
  const session = await getServerSession();
  if (!session?.user) redirect("/sign-in");
  if (session.user.isBlocked) redirect("/blocked");

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <Card className="w-full max-w-lg rounded-3xl border border-gold/25 bg-white shadow-sm">
        <CardHeader className="items-center text-center">
          <span className="flex size-14 items-center justify-center rounded-full bg-olive/10 text-olive">
            <CheckCircle2 aria-hidden="true" className="size-7" />
          </span>
          <CardTitle className="font-serif text-3xl text-wine">Checkout complete</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5 text-center">
          <p className="text-sm leading-6 text-muted-foreground">
            Thank you. Stripe is confirming your payment. Premium access will be enabled after the verified payment notification arrives.
          </p>
          <Button nativeButton={false} render={<Link href="/dashboard/vendor" />} className="rounded-full bg-primary px-6 text-white hover:bg-wine">
            Return to dashboard
          </Button>
        </CardContent>
      </Card>
    </main>
  );
}

function PaymentPageFallback() {
  return <main className="min-h-screen bg-background px-4 py-12" aria-busy="true" />;
}
