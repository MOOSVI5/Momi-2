/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { MomiProvider, useMomi } from './context/MomiContext';
import { AndroidFrame } from './components/android/AndroidFrame';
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

const MomiAppContent: React.FC = () => {
  const { activeScreen } = useMomi();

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

  return (
    <AndroidFrame>
      <div className="flex flex-col min-h-full">
        <TopBar />
        <main className="flex-1">
          {renderScreen()}
        </main>
        <BottomNav />
      </div>
    </AndroidFrame>
  );
};

export default function App() {
  return (
    <MomiProvider>
      <MomiAppContent />
    </MomiProvider>
  );
}
