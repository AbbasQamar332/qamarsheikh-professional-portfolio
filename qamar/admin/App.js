const { useState, useEffect } = React;

const API_BASE = 'http://localhost:3000/api';

const App = () => {
  const [currentView, setCurrentView] = useState('login');
  const [token, setToken] = useState(localStorage.getItem('adminToken') || '');
  const [user, setUser] = useState(null);
  const [alert, setAlert] = useState('');

  const showAlert = (msg, type = 'success') => {
    setAlert({ msg, type });
    setTimeout(() => setAlert(''), 3000);
  };

  useEffect(() => {
    if (token) {
      // Validate token
      setCurrentView('dashboard');
    }
  }, [token]);

  if (currentView === 'login') {
    return <Login onLogin={(userData) => {
      setToken(userData.token);
      localStorage.setItem('adminToken', userData.token);
      setUser(userData.user);
      setCurrentView('dashboard');
    }} showAlert={showAlert} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 text-white">
      {alert.msg && (
        <div className={`fixed top-4 right-4 p-4 rounded-lg shadow-lg z-50 ${
          alert.type === 'success' ? 'bg-green-500' : 'bg-red-500'
        }`}>
          {alert.msg}
        </div>
      )}
      
      {/* Sidebar */}
      <div className="flex">
        <div className="w-64 bg-slate-900 border-r border-slate-700 min-h-screen p-6">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-cyan-400">Admin Panel</h1>
            <p className="text-slate-400">Qamar Portfolio</p>
          </div>
          <nav className="space-y-2">
            <button onClick={() => setCurrentView('dashboard')} className="w-full text-left p-3 rounded-lg hover:bg-slate-800 transition">
              📊 Dashboard
            </button>
            <button onClick={() => setCurrentView('projects')} className="w-full text-left p-3 rounded-lg hover:bg-slate-800 transition">
              🛠️ Projects
            </button>
            <button onClick={() => setCurrentView('messages')} className="w-full text-left p-3 rounded-lg hover:bg-slate-800 transition">
              📧 Messages
            </button>
            <button onClick={() => setCurrentView('profile')} className="w-full text-left p-3 rounded-lg hover:bg-slate-800 transition">
              👤 Profile/CV
            </button>
            <button onClick={() => setCurrentView('settings')} className="w-full text-left p-3 rounded-lg hover:bg-slate-800 transition">
              ⚙️ Settings
            </button>
            <div className="mt-8 pt-8 border-t border-slate-700">
              <button onClick={() => {
                localStorage.removeItem('adminToken');
                setToken('');
                setCurrentView('login');
              }} className="w-full text-left p-3 rounded-lg hover:bg-red-600 transition">
                🚪 Logout
              </button>
            </div>
          </nav>
        </div>

        {/* Main Content */}
        <div className="flex-1 p-8 overflow-auto">
          {currentView === 'dashboard' && <Dashboard />}
          {currentView === 'projects' && <Projects />}
          {currentView === 'messages' && <Messages />}
          {currentView === 'profile' && <Profile />}
          {currentView === 'settings' && <Settings />}
        </div>
      </div>
    </div>
  );
};

const Login = ({ onLogin, showAlert }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (data.success) {
        onLogin({ token: data.token, user: { email } });
        showAlert('Login successful!');
      } else {
        showAlert(data.error || 'Login failed', 'error');
      }
    } catch (error) {
      showAlert('Server error. Is backend running?', 'error');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 to-slate-800">
      <div className="bg-slate-800 p-8 rounded-2xl shadow-2xl w-full max-w-md border border-slate-700">
        <h1 className="text-3xl font-bold text-center text-cyan-400 mb-8">Admin Login</h1>
        <form onSubmit={handleSubmit}>
          <div className="mb-6">
            <label className="block text-slate-300 mb-2">Email</label>
            <input 
              type="email" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)}
              className="w-full p-3 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
              placeholder="admin@portfolio.com"
              required 
            />
          </div>
          <div className="mb-8">
            <label className="block text-slate-300 mb-2">Password</label>
            <input 
              type="password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-3 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
              placeholder="admin123"
              required 
            />
          </div>
          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white font-bold py-3 px-4 rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50"
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>
        <p className="text-center text-slate-400 mt-4 text-sm">
          Demo: admin@portfolio.com / admin123
        </p>
      </div>
    </div>
  );
};

// Placeholder Components
const Dashboard = () => (
  <div>
    <h2 className="text-3xl font-bold mb-8 text-white">Dashboard</h2>
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
        <h3 className="text-xl font-semibold text-slate-300 mb-2">Projects</h3>
        <p className="text-3xl font-bold text-cyan-400">3</p>
      </div>
      <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
        <h3 className="text-xl font-semibold text-slate-300 mb-2">Messages</h3>
        <p className="text-3xl font-bold text-green-400">0</p>
      </div>
      <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
        <h3 className="text-xl font-semibold text-slate-300 mb-2">Views</h3>
        <p className="text-3xl font-bold text-purple-400">127</p>
      </div>
      <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
        <h3 className="text-xl font-semibold text-slate-300 mb-2">Online</h3>
        <p className="text-3xl font-bold text-emerald-400">1</p>
      </div>
    </div>
  </div>
);

const Projects = () => <div><h2 className="text-3xl font-bold mb-8 text-white">Projects Management</h2><p>CRUD form + table coming soon...</p></div>;
const Messages = () => <div><h2 className="text-3xl font-bold mb-8 text-white">Messages</h2><p>Messages table coming...</p></div>;
const Profile = () => <div><h2 className="text-3xl font-bold mb-8 text-white">Profile</h2><p>Upload forms coming...</p></div>;
const Settings = () => <div><h2 className="text-3xl font-bold mb-8 text-white">Settings</h2><p>Settings panel coming...</p></div>;

ReactDOM.render(<App />, document.getElementById('root'));

