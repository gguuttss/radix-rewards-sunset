import { useEffect, useState } from "react";
import { CONFIG } from "./config";
import { buildRedeemManifest } from "./manifest";
import { getAccountLpBalance, rdt } from "./radix";

type Account = { address: string; label: string };
type AccountBalance = Account & { balance: string };

export const App = () => {
  const [accounts, setAccounts] = useState<AccountBalance[]>([]);
  const [isLoadingBalances, setIsLoadingBalances] = useState(false);
  const [redeemingAccount, setRedeemingAccount] = useState<string | null>(null);
  const [redeemResult, setRedeemResult] = useState<{
    success: boolean;
    txHash?: string;
    error?: string;
  } | null>(null);

  useEffect(() => {
    const sub = rdt.walletApi.walletData$.subscribe(async (walletData) => {
      const connected = walletData.accounts;
      if (connected.length === 0) {
        setAccounts([]);
        setRedeemResult(null);
        return;
      }

      setIsLoadingBalances(true);
      try {
        const withBalances = await Promise.all(
          connected.map(async (acc) => ({
            address: acc.address,
            label: acc.label ?? "",
            balance: await getAccountLpBalance(acc.address),
          })),
        );
        setAccounts(withBalances);
      } catch {
        setAccounts(
          connected.map((acc) => ({
            address: acc.address,
            label: acc.label ?? "",
            balance: "0",
          })),
        );
      } finally {
        setIsLoadingBalances(false);
      }
    });

    return () => sub.unsubscribe();
  }, []);

  const handleRedeem = async (account: AccountBalance) => {
    setRedeemingAccount(account.address);
    setRedeemResult(null);

    const manifest = buildRedeemManifest({
      accountAddress: account.address,
      poolAddress: CONFIG.poolAddress,
      lpTokenAddress: CONFIG.lpTokenAddress,
      amount: account.balance,
    });

    const result = await rdt.walletApi.sendTransaction({
      transactionManifest: manifest,
      message: "Redeem Radix Rewards Season 1 LP tokens for XRD",
    });

    if (result.isErr()) {
      setRedeemResult({ success: false, error: result.error.message });
    } else {
      setRedeemResult({
        success: true,
        txHash: result.value.transactionIntentHash,
      });

      try {
        const newBalance = await getAccountLpBalance(account.address);
        setAccounts((prev) =>
          prev.map((a) =>
            a.address === account.address ? { ...a, balance: newBalance } : a,
          ),
        );
      } catch {
        // Balance refresh failed, not critical
      }
    }

    setRedeemingAccount(null);
  };

  const accountsWithBalance = accounts.filter(
    (a) => parseFloat(a.balance) > 0,
  );

  return (
    <div className="mx-auto min-h-screen max-w-2xl px-6 py-16">
      {/* Header */}
      <header className="mb-16 flex items-center justify-between">
        <span className="gradient-text text-xl font-bold tracking-tight">
          Radix Rewards
        </span>
        <radix-connect-button />
      </header>

      {/* Hero */}
      <section className="mb-16">
        <h1 className="mb-6 text-5xl font-bold tracking-tight text-white">
          Season 1 has concluded.
        </h1>
        <p className="mb-3 text-lg leading-relaxed text-white/60">
          The Radix Rewards incentive program run by the Radix Foundation has
          ended. Future seasons may be community hosted.
        </p>
        <p className="text-white/40">
          The source code is available on{" "}
          <a
            href={CONFIG.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--brand-cyan)] underline underline-offset-2 transition-colors hover:text-white"
          >
            GitHub
          </a>
          .
        </p>
      </section>

      {/* Redeem Section */}
      <section className="glass-card rounded-2xl p-6">
        <h2 className="mb-2 text-lg font-semibold text-white">
          Redeem Season 1 Tokens
        </h2>
        <p className="mb-6 text-sm leading-relaxed text-white/50">
          If you have Season 1 LP tokens in your wallet, you can redeem them for
          XRD below. Connect your Radix wallet to check your balance.
        </p>

        {isLoadingBalances && (
          <div className="flex items-center gap-3 py-4">
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/20 border-t-[var(--brand-cyan)]" />
            <p className="text-sm text-white/40">Checking balances...</p>
          </div>
        )}

        {!isLoadingBalances && accounts.length === 0 && (
          <p className="py-4 text-center text-sm text-white/30">
            No wallet connected. Use the connect button above to get started.
          </p>
        )}

        {!isLoadingBalances && accounts.length > 0 && (
          <div className="space-y-3">
            {accountsWithBalance.length === 0 ? (
              <p className="py-4 text-center text-sm text-white/40">
                No Season 1 LP tokens found in your connected accounts.
              </p>
            ) : (
              accountsWithBalance.map((account) => (
                <div
                  key={account.address}
                  className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-white/[0.03] p-4 transition-colors hover:border-white/15"
                >
                  <div className="min-w-0 flex-1">
                    {account.label && (
                      <p className="text-sm font-medium text-white">
                        {account.label}
                      </p>
                    )}
                    <p className="truncate font-mono text-xs text-white/30">
                      {account.address}
                    </p>
                    <p className="mt-1.5 text-sm text-white/60">
                      <span className="font-semibold text-white">
                        {formatAmount(account.balance)}
                      </span>{" "}
                      LP tokens
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRedeem(account)}
                    disabled={redeemingAccount !== null}
                    className="btn-gradient ml-4 shrink-0 rounded-xl px-5 py-2.5 text-sm"
                  >
                    {redeemingAccount === account.address
                      ? "Confirming..."
                      : "Redeem for XRD"}
                  </button>
                </div>
              ))
            )}
          </div>
        )}

        {/* Result */}
        {redeemResult && (
          <div
            className={`mt-4 rounded-xl p-4 text-sm ${
              redeemResult.success
                ? "border border-[var(--brand-cyan)]/20 bg-[var(--brand-cyan)]/10 text-[var(--brand-cyan)]"
                : "border border-red-500/20 bg-red-500/10 text-red-300"
            }`}
          >
            {redeemResult.success ? (
              <p>
                Redemption submitted.{" "}
                <a
                  href={`https://dashboard.radixdlt.com/transaction/${redeemResult.txHash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-2"
                >
                  View transaction
                </a>
              </p>
            ) : (
              <p>Redemption failed: {redeemResult.error}</p>
            )}
          </div>
        )}
      </section>

      {/* Footer */}
      <footer className="mt-16 text-center text-xs text-white/20">
        Radix Rewards &middot; Season 1
      </footer>
    </div>
  );
};

const formatAmount = (amount: string): string => {
  const num = parseFloat(amount);
  if (isNaN(num)) return "0";
  return num.toLocaleString(undefined, { maximumFractionDigits: 6 });
};
