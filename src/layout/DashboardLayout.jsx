import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import VivahaLogo from '../components/VivahaLogo';

const DashboardLayout = ({ children, title, activeTab, tabs = [] }) => {
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  return (
    <div className="min-h-screen flex flex-col grain-overlay bg-bg-primary">
      {/* Top Navigation */}
      <nav className="royal-nav sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div className="flex items-center gap-6">
              <VivahaLogo size="sm" showText={false} />
              {title && (
                <div>
                  <h1 className="text-lg font-display font-bold text-gray-900 tracking-tight">{title}</h1>
                </div>
              )}
            </div>

            {/* User menu */}
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-3">
                <div className="hidden sm:block text-right">
                  <p className="text-sm font-bold text-gray-900">{user?.displayName || 'User'}</p>
                </div>
                <button
                  onClick={handleLogout}
                  className="royal-btn-outline py-2 px-4 text-sm"
                >
                  Logout
                </button>
              </div>
            </div>
          </div>

          {/* Tabs */}
          {tabs.length > 0 && (
            <div className="flex gap-1.5 mt-1 overflow-x-auto pb-3">
              {tabs.map((tab) => (
                <Link
                  key={tab.id}
                  to={tab.to || '#'}
                  className={`px-5 py-2 rounded-full text-sm font-semibold transition-all duration-200 whitespace-nowrap no-underline ${
                    activeTab === tab.id
                      ? '!bg-[#5C1622] !text-white shadow-md shadow-accent-main/25'
                      : 'text-gray-700 hover:text-maroon-dark hover:bg-maroon-soft/60 border border-gray-300/50 hover:border-accent-main/15'
                  }`}
                >
                  {tab.label}
                </Link>
              ))}
            </div>
          )}
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 gradient-bg relative overflow-hidden">
        {/* Gradient blobs */}
        <div className="gradient-blob gradient-blob-1"></div>
        <div className="gradient-blob gradient-blob-2"></div>
        <div className="gradient-blob gradient-blob-3"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10">
          {children}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t-2 border-accent-main/10 bg-maroon-soft/40 backdrop-blur-xl py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-center text-accent-glow/70 text-sm font-medium">
            Vivaha Wedding OS • Powered by AI • Built for Indian Weddings
          </p>
        </div>
      </footer>
    </div>
  );
};

export default DashboardLayout;
