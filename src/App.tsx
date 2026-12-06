/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Component, type ErrorInfo, type ReactNode } from 'react';
import { MomiProvider, useMomi } from './context/MomiContext';
import { MobileAppShell } from './components/layout/MobileAppShell';
import { OfflineIndicator } from './components/pwa/PWAInstallButton';
import { TopBar } from './components/navigation/TopBar';
import { BottomNav } from './components/navigation/BottomNav';
import { HomeScreen } from './components/home/HomeScreen';
import { ExploreScreen } from './components/explore/ExploreScreen';
import { CreatePostScreen } from './components/create/CreatePostScreen';
import { ReelsScreen } from './components/clips/ReelsScreen';
import { CreatorStudioScreen } from './components/studio/CreatorStudioScreen';
import { ProfileScreen } from './components/profile/ProfileScreen';
import { MessagesScreen } from './components/messages/MessagesScreen';
import { NotificationsScreen } from './components/notifications/NotificationsScreen';
import { MarketplaceScreen } from './components/marketplace/MarketplaceScreen';
import { CommunitiesScreen } from './components/communities/CommunitiesScreen';
import { WalletScreen } from './components/wallet/WalletScreen';
import { AdminConsole } from './components/admin/AdminConsole';
import { MomiAiAssistantBottomSheet } from './components/ai/MomiAiAssistantBottomSheet';
import { UnitTestsViewer } from './components/admin/UnitTestsViewer';
import { AuthModal } from './components/auth/AuthModal';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

class AppErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: '',
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'Unexpected startup error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Momi launch boundary caught error:', error, info);
  }

  private handleReset = () => {
    this.setState({ hasError: false, errorMessage: '' });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center p-6">
          <div className="max-w-sm w-full bg-zinc-900 border border-zinc-800 rounded-3xl p-6 text-center shadow-2xl">
            <img
              src={`${import.meta.env.BASE_URL}momigram-logo.png`}
              alt="MomiGram logo"
              className="w-14 h-14 rounded-2xl object-cover border border-amber-500/40 shadow-xl mx-auto mb-3"
            />
            <h1 className="font-serif italic font-extrabold text-3xl text-emerald-400 mb-2">MomiGram</h1>
            <p className="text-sm font-semibold text-zinc-100 mb-1">Unable to start cleanly</p>
            <p className="text-xs text-zinc-400 mb-5 break-words">{this.state.errorMessage}</p>
            <button
              type="button"
              onClick={this.handleReset}
              className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition"
            >
              Retry Launch
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

const MomiAppContent: React.FC = () => {
  const { activeScreen, isInitialized, statusNotice, clearNotice } = useMomi();

  const renderScreen = () => {
    switch (activeScreen) {
      case 'home': return <HomeScreen />;
      case 'search': return <ExploreScreen />;
      case 'create': return <CreatePostScreen />;
      case 'clips': return <ReelsScreen />;
      case 'studio': return <CreatorStudioScreen />;
      case 'profile': return <ProfileScreen />;
      case 'messages': return <MessagesScreen />;
      case 'notifications': return <NotificationsScreen />;
      case 'marketplace': return <MarketplaceScreen />;
      case 'communities': return <CommunitiesScreen />;
      case 'wallet': return <WalletScreen />;
      case 'admin': return <AdminConsole />;
      case 'ai_assistant': return <MomiAiAssistantBottomSheet />;
      case 'unit_tests': return <UnitTestsViewer />;
      default: return <HomeScreen />;
    }
  };

  if (!isInitialized) {
    return (
      <MobileAppShell>
        <div className="flex flex-col items-center justify-center flex-1 px-6 text-center">
          <img
            src={`${import.meta.env.BASE_URL}momigram-logo.png`}
            alt="MomiGram logo"
            className="w-16 h-16 rounded-2xl object-cover border border-amber-500/40 shadow-xl mb-3"
          />
          <span className="font-serif italic font-extrabold text-4xl bg-gradient-to-r from-emerald-400 via-teal-300 to-amber-300 bg-clip-text text-transparent tracking-wide mb-3">
            MomiGram
          </span>
          <div className="w-8 h-8 rounded-full border-2 border-emerald-500/30 border-t-emerald-400 animate-spin mb-3" />
          <p className="text-xs text-zinc-400">Starting MomiGram safely...</p>
        </div>
      </MobileAppShell>
    );
  }

  return (
    <MobileAppShell>
      <div className="flex flex-col min-h-full flex-1 relative">
        <TopBar />
        <OfflineIndicator />

        {statusNotice && (
          <div className="sticky top-14 z-50 mx-3 mt-2">
            <div
              className={`px-3.5 py-2.5 rounded-2xl border shadow-xl text-xs font-medium flex items-center justify-between gap-3 ${
                statusNotice.type === 'error'
                  ? 'bg-rose-950/95 border-rose-500/50 text-rose-100'
                  : statusNotice.type === 'success'
                    ? 'bg-emerald-950/95 border-emerald-500/50 text-emerald-100'
                    : 'bg-zinc-900/95 border-zinc-700 text-zinc-100'
              }`}
            >
              <span>{statusNotice.message}</span>
              <button
                type="button"
                onClick={clearNotice}
                className="text-[11px] opacity-75 hover:opacity-100 shrink-0"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        <main className="flex-1">
          {renderScreen()}
        </main>
        <BottomNav />
        <AuthModal />
      </div>
    </MobileAppShell>
  );
};

export default function App() {
  return (
    <AppErrorBoundary>
      <MomiProvider>
        <MomiAppContent />
      </MomiProvider>
    </AppErrorBoundary>
  );
}
