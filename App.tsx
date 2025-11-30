import React, { useState } from 'react';
import { AppView, User } from './types';
import Layout from './components/Layout';
import TranslationModule from './components/TranslationModule';
import ChatSystem from './components/ChatSystem';
import Dashboard from './components/Dashboard';
import LanguageTutor from './components/LanguageTutor';
import LiveConversation from './components/LiveConversation';
import MediaLab from './components/MediaLab';

// Mock User for Demo
const MOCK_USER: User = {
  id: 'u1',
  name: 'Alex Chen',
  role: 'STUDENT',
  email: 'alex@transverve.com',
  avatar: 'https://picsum.photos/200/200'
};

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>(AppView.DASHBOARD);
  const [user, setUser] = useState<User>(MOCK_USER);

  const renderView = () => {
    switch (currentView) {
      case AppView.DASHBOARD:
        return <Dashboard />;
      case AppView.TRANSLATE:
        return <TranslationModule />;
      case AppView.CHAT:
        return <ChatSystem currentUser={user} />;
      case AppView.TUTOR:
        return <LanguageTutor />;
      case AppView.LIVE_VOICE:
        return <LiveConversation />;
      case AppView.MEDIA:
        return <MediaLab />;
      default:
        return <div className="p-10 text-center">Work in Progress</div>;
    }
  };

  return (
    <Layout 
      currentView={currentView} 
      onChangeView={setCurrentView}
      currentUser={user}
    >
      {renderView()}
    </Layout>
  );
};

export default App;
