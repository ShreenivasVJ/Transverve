import React, { useState } from 'react';
import { AppView, User } from '../types';
import { 
  LayoutDashboard, 
  Languages, 
  MessageSquare, 
  GraduationCap, 
  Mic, 
  Video, 
  Settings,
  LogOut,
  Menu,
  X,
  Globe
} from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  currentView: AppView;
  onChangeView: (view: AppView) => void;
  currentUser: User;
}

const Layout: React.FC<LayoutProps> = ({ children, currentView, onChangeView, currentUser }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const NavItem = ({ view, icon: Icon, label }: { view: AppView, icon: any, label: string }) => (
    <button
      onClick={() => {
        onChangeView(view);
        setIsSidebarOpen(false);
      }}
      className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors duration-200 ${
        currentView === view 
          ? 'bg-blue-600 text-white' 
          : 'text-slate-600 hover:bg-slate-100 hover:text-blue-600'
      }`}
    >
      <Icon size={20} />
      <span className="font-medium">{label}</span>
    </button>
  );

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-20 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-30 w-64 bg-white border-r border-slate-200 transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:flex flex-col
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="h-16 flex items-center px-6 border-b border-slate-100">
          <Globe className="text-blue-600 mr-2" size={28} />
          <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">
            TransVerve
          </span>
        </div>

        <div className="flex-1 overflow-y-auto py-6 px-3 space-y-1">
          <NavItem view={AppView.DASHBOARD} icon={LayoutDashboard} label="Dashboard" />
          <NavItem view={AppView.TRANSLATE} icon={Languages} label="Translator" />
          <NavItem view={AppView.CHAT} icon={MessageSquare} label="Global Chat" />
          <NavItem view={AppView.TUTOR} icon={GraduationCap} label="AI Tutor" />
          <NavItem view={AppView.LIVE_VOICE} icon={Mic} label="Live Conversation" />
          <NavItem view={AppView.MEDIA} icon={Video} label="Media Lab" />
          {currentUser.role === 'ADMIN' && (
             <NavItem view={AppView.ADMIN} icon={Settings} label="Admin Panel" />
          )}
        </div>

        <div className="p-4 border-t border-slate-100">
          <div className="flex items-center space-x-3 mb-4 px-2">
            <img 
              src={currentUser.avatar} 
              alt="User" 
              className="w-10 h-10 rounded-full bg-slate-200"
            />
            <div>
              <p className="text-sm font-semibold text-slate-800">{currentUser.name}</p>
              <p className="text-xs text-slate-500 capitalize">{currentUser.role.toLowerCase()}</p>
            </div>
          </div>
          <button className="w-full flex items-center justify-center space-x-2 p-2 text-slate-500 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
            <LogOut size={18} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-full overflow-hidden w-full">
        {/* Mobile Header */}
        <header className="h-16 lg:hidden flex items-center justify-between px-4 bg-white border-b border-slate-200">
          <div className="flex items-center">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="p-2 -ml-2 text-slate-600"
            >
              <Menu size={24} />
            </button>
            <span className="ml-3 font-bold text-lg text-slate-800">TransVerve</span>
          </div>
          <img 
            src={currentUser.avatar} 
            alt="User" 
            className="w-8 h-8 rounded-full"
          />
        </header>

        {/* View Area */}
        <main className="flex-1 overflow-y-auto bg-slate-50 p-4 lg:p-8">
          <div className="max-w-6xl mx-auto h-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;
