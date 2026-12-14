"use client";

import { useCallback, useEffect, useState } from "react";
import { CreditCard, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { apiRequest } from "@/lib/api-client";

type AdminTransaction = {
  id: string;
  vendor: {
    id: string;
    name: string;
    email: string;
    businessName: string | null;
  } | null;
  subscriptionPlan: string | null;
  amount: number | null;
  currency: string | null;
  paymentStatus: string | null;
  transactionDate: string | null;
};

export default function AdminTransactionsPage() {
  const [transactions, setTransactions] = useState<AdminTransaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const loadTransactions = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      const result = await apiRequest<{ transactions: AdminTransaction[] }>("/api/admin/transactions");
      setTransactions(result.transactions);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load transactions.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    apiRequest<{ transactions: AdminTransaction[] }>("/api/admin/transactions")
      .then((result) => { if (active) setTransactions(result.transactions); })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : "Could not load transactions.");
      })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, []);

  return (
    <section className="space-y-6">
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-gold-dark">Admin dashboard</p>
        <h2 className="mt-2 font-serif text-3xl text-foreground sm:text-4xl">Transactions</h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">Review vendor subscription payment records.</p>
      </header>

      {isLoading ? (
        <div className="space-y-3" aria-label="Loading transactions">
          {Array.from({ length: 4 }, (_, index) => <div key={index} className="h-16 animate-pulse rounded-xl bg-white/70" />)}
        </div>
      ) : error ? (
        <Card className="rounded-2xl border border-destructive/20 bg-white">
          <CardContent className="space-y-4 p-6">
            <p role="alert" className="text-sm text-destructive">{error}</p>
            <Button type="button" variant="outline" onClick={() => void loadTransactions()} className="rounded-full">
              <RefreshCw aria-hidden="true" /> Try again
            </Button>
          </CardContent>
        </Card>
      ) : transactions.length === 0 ? (
        <Card className="rounded-2xl border border-gold/25 bg-white py-12 text-center">
          <CardContent>
            <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-blush text-wine">
              <CreditCard aria-hidden="true" className="size-5" />
            </span>
            <h3 className="mt-4 font-serif text-2xl text-wine">No transactions yet</h3>
            <p className="mt-2 text-sm text-muted-foreground">Vendor subscription payments will appear here.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-gold/25 bg-white shadow-sm">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-blush/70 text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th scope="col" className="px-4 py-3">Vendor</th>
                <th scope="col" className="px-4 py-3">Subscription plan</th>
                <th scope="col" className="px-4 py-3">Payment amount</th>
                <th scope="col" className="px-4 py-3">Payment status</th>
                <th scope="col" className="px-4 py-3">Transaction date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gold/15">
              {transactions.map((transaction) => (
                <tr key={transaction.id}>
                  <td className="px-4 py-4">
                    <p className="font-semibold text-foreground">{transaction.vendor?.businessName || transaction.vendor?.name || "Vendor unavailable"}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">{transaction.vendor?.email || "—"}</p>
                  </td>
                  <td className="px-4 py-4 capitalize">{transaction.subscriptionPlan || "—"}</td>
                  <td className="px-4 py-4">{formatAmount(transaction.amount, transaction.currency)}</td>
                  <td className="px-4 py-4">
                    {transaction.paymentStatus
                      ? <span className="inline-flex rounded-full border border-gold/35 bg-blush/40 px-2.5 py-1 text-xs capitalize text-wine">{transaction.paymentStatus}</span>
                      : "—"}
                  </td>
                  <td className="px-4 py-4">{formatDate(transaction.transactionDate)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function formatAmount(amount: number | null, currency: string | null) {
  if (amount === null) return "—";
  if (currency && /^[A-Z]{3}$/i.test(currency)) {
    return new Intl.NumberFormat("en-BD", {
      style: "currency",
      currency: currency.toUpperCase(),
    }).format(amount);
  }
  return new Intl.NumberFormat("en-BD", { maximumFractionDigits: 2 }).format(amount);
}

function formatDate(value: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString();
}
