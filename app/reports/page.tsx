'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Localize } from '@deriv-com/translations';
import { ArrowLeft } from 'lucide-react';
import { useDigitsTrading } from '../../hooks/use-digits-trading';
import { useDerivWSContext } from '@/components/custom/deriv-ws-provider';
import { useLogoSrc } from '@/components/custom/logo-src-provider';
import { Header } from '@/components/custom/header';
import { ThemeToggle } from '@/components/custom/theme-toggle';
import { FooterBar } from '@/components/custom/footer';
import { useAppTranslations } from '@/components/custom/i18n-provider';
import Link from 'next/link';
import { PositionsTable } from '@/components/custom/positions-table';
import { WorkspaceIntro } from '@/components/trading-workspace';

const DIGIT_CONTRACT_TYPES = [
  'DIGITMATCH',
  'DIGITDIFF',
  'DIGITOVER',
  'DIGITUNDER',
  'DIGITEVEN',
  'DIGITODD',
] as const;

function getDigitContractLabels(
  localize: (text: string) => string
): Record<string, string> {
  return {
    DIGITMATCH: localize('Digit Match'),
    DIGITDIFF: localize('Digit Differs'),
    DIGITOVER: localize('Digit Over'),
    DIGITUNDER: localize('Digit Under'),
    DIGITEVEN: localize('Digit Even'),
    DIGITODD: localize('Digit Odd'),
  };
}

export default function ReportsPage() {
  const logoSrc = useLogoSrc();
  const router = useRouter();
  const { localize } = useAppTranslations();
  const { ws, isConnected, isExhausted, auth } = useDerivWSContext();
  const { authState, accounts, activeAccount, login, signUp, logout, switchAccount } = auth;
  const trading = useDigitsTrading({ ws, isConnected, isExhausted, isAuthenticated: !!auth.wsUrl, onAuthWSFailed: logout });
  const digitContractLabels = getDigitContractLabels(localize);

  useEffect(() => {
    if (authState === 'unauthenticated' || authState === 'error') {
      router.replace('/');
    }
  }, [authState, router]);

  if (authState !== 'authenticated') {
    return (
      <main className="flex flex-col bg-background items-center justify-center min-h-dvh">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </main>
    );
  }

  return (
    <main className="terminal-shell terminal">
      <Header
        authState={authState}
        accounts={accounts}
        activeAccount={activeAccount}
        onLogin={login}
        onSignUp={signUp}
        onLogout={logout}
        onSwitchAccount={switchAccount}
        logoSrc={logoSrc}
        section="reports"
        actions={<ThemeToggle />}
      />

      <div className="terminal-scroll">
        <div className="terminal-workspace">
          <Link href="/" className="mb-4 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground lg:hidden">
            <ArrowLeft className="size-4" aria-hidden="true" />
            <Localize i18n_default_text="Back" />
          </Link>
          <WorkspaceIntro title={localize('Positions')} description={localize('Review your open and closed digit contracts.')} />
          <PositionsTable
            openPositions={trading.openPositions.filter(position =>
              (DIGIT_CONTRACT_TYPES as readonly string[]).includes(position.contract_type)
            )}
            closedPositions={trading.closedPositions.filter(position =>
              (DIGIT_CONTRACT_TYPES as readonly string[]).includes(position.contract_type)
            )}
            onSell={trading.sellContract}
            sellingId={trading.sellingId}
            sellError={trading.sellError}
            onClearSellError={trading.clearSellError}
            contractTypeLabels={digitContractLabels}
            className="mt-0"
          />
        </div>
      </div>

      <FooterBar />
    </main>
  );
}
