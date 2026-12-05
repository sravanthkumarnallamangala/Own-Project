import axios from 'axios'
import {
    BarElement,
    CategoryScale,
    Chart as ChartJS,
    Legend,
    LinearScale,
    Title,
    Tooltip,
} from 'chart.js'
import {
    CheckCircle,
    LayoutDashboard, Lightbulb,
    LogOut,
    Rocket,
    Settings,
    UploadCloud
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Bar } from 'react-chartjs-2'

// Import sub-components for the tabs
import DeploymentsTab from './DeploymentsTab'
import IdeasTab from './IdeasTab'
import IncubatorTab from './IncubatorTab'
import SettingsTab from './SettingsTab'
import TasksTab from './TasksTab'

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
)

const API_BASE = '/api'

export default function Dashboard({ user, token, onLogout, onUpdateUser }) {
  const [activeTab, setActiveTab] = useState('overview')
  const [data, setData] = useState({
    ideas: [],
    incubator: [],
    deployments: [],
    tasks: []
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
      loadData()
      const interval = setInterval(loadData, 5000)
      return () => clearInterval(interval)
    }
  }, [token])

  const loadData = async () => {
    try {
      const [ideas, incubator, deployments, tasks, profile] = await Promise.all([
        axios.get(`${API_BASE}/ideas`),
        axios.get(`${API_BASE}/incubator`),
        axios.get(`${API_BASE}/deployments`),
        axios.get(`${API_BASE}/tasks`),
        axios.get(`${API_BASE}/user/profile`)
      ])
      setData({
        ideas: ideas.data,
        incubator: incubator.data,
        deployments: deployments.data,
        tasks: tasks.data
      })
      // Persist user visuals for the Login Portal consistency
      if (profile.data?.photoURL) {
        localStorage.setItem('userPhoto', profile.data.photoURL)
      }
      if (onUpdateUser) onUpdateUser(profile.data)
    } catch (error) {
      console.error('Load data error:', error)
      if (error.response?.status === 401) {
        // Token expired or invalid
        onLogout()
      }
    } finally {
      setLoading(false)
    }
  }

  const tabs = [
    { id: 'overview', icon: LayoutDashboard, title: 'System Overview', subtitle: 'Live status of your innovation ecosystem.' },
    { id: 'ideas', icon: Lightbulb, title: 'Ideas Lab', subtitle: 'Register and manage new project concepts.' },
    { id: 'incubator', icon: Rocket, title: 'Incubator Hub', subtitle: 'Repository for multiple incubating projects.' },
    { id: 'tasks', icon: CheckCircle, title: 'Mission Control', subtitle: 'Track daily objectives sequentially.' },
    { id: 'uploads', icon: UploadCloud, title: 'Deployment Hub', subtitle: 'Live hosting and multi-project deployment logs.' },
    { id: 'settings', icon: Settings, title: 'System Settings', subtitle: 'Configure identity, security, and web presence.' }
  ]

  const chartData = {
    labels: ['Live (Deployed)', 'Completed (Incubating)', 'Pending (Ideas)'],
    datasets: [{
      label: 'Project Velocity',
      data: [data.deployments.length, data.incubator.length, data.ideas.length],
      backgroundColor: ['#6366f1', '#10b981', '#f59e0b'],
      borderRadius: 16,
      borderSkipped: false,
    }]
  }

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      y: { beginAtZero: true, grid: { color: 'rgba(255,255,255,0.03)' }, ticks: { color: 'rgba(255,255,255,0.3)', precision: 0 } },
      x: { grid: { display: false }, ticks: { color: 'rgba(255,255,255,0.6)' } }
    }
  }

  const renderContent = () => {
    // The App.jsx handles the global loading state, so user should always be present here.
    
    if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500"></div></div>
    
    switch (activeTab) {
      case 'overview':
        return (
          <div className="space-y-10">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="glass p-6 rounded-3xl">
                <p className="text-indigo-300 text-sm font-semibold mb-2 uppercase tracking-wider">LIVE PROJECTS</p>
                <h3 className="text-4xl font-bold">{data.deployments.length}</h3>
                <p className="text-[10px] text-white/30 mt-1">From Deployment Hub</p>
              </div>
              <div className="glass p-6 rounded-3xl">
                <p className="text-indigo-300 text-sm font-semibold mb-2 uppercase tracking-wider">COMPLETED</p>
                <h3 className="text-4xl font-bold text-green-400">{data.incubator.length}</h3>
                <p className="text-[10px] text-white/30 mt-1">From Incubator</p>
              </div>
              <div className="glass p-6 rounded-3xl">
                <p className="text-indigo-300 text-sm font-semibold mb-2 uppercase tracking-wider">PENDING</p>
                <h3 className="text-4xl font-bold text-yellow-400">{data.ideas.length}</h3>
                <p className="text-[10px] text-white/30 mt-1">From Ideas Lab</p>
              </div>
            </div>
            <div className="glass p-8 rounded-[2.5rem]">
              <div className="flex justify-between items-center mb-6">
                <h4 className="text-xl font-bold">Innovation Lifecycle Tracker</h4>
                <p className="text-xs text-indigo-300 font-bold uppercase tracking-widest">Live Sync Enabled</p>
              </div>
              <div className="h-[350px]">
                <Bar data={chartData} options={chartOptions} />
              </div>
            </div>
          </div>
        );
      case 'ideas':
        return <IdeasTab data={data.ideas} onRefresh={loadData} />;
      case 'incubator':
        return <IncubatorTab data={data.incubator} onRefresh={loadData} />
      case 'tasks':
        return <TasksTab data={data.tasks} onRefresh={loadData} />
      case 'uploads':
        return <DeploymentsTab data={data.deployments} onRefresh={loadData} />
      case 'settings':
        return <SettingsTab user={user} onRefresh={loadData} />
      default:
        return null
    }
  }

  const getTabTitle = (tabId) => tabs.find(t => t.id === tabId)?.title || 'Dashboard'
  const getTabSubtitle = (tabId) => tabs.find(t => t.id === tabId)?.subtitle || 'Innovation ecosystem'

  return (
    <div className="flex min-h-screen">
      <aside className="w-72 glass border-r border-white/10 flex flex-col p-6 fixed h-full z-20 shadow-2xl">
        <div className="flex items-center gap-3 px-2 mb-10">
          <div className="w-10 h-10 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center font-bold text-xl shadow-lg">I</div>
          <span className="font-bold text-xl tracking-tight uppercase">Ideas Lab</span>
        </div>

        <nav className="flex-1 space-y-2">
          {tabs.map(tab => (
            <button 
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all glass-hover text-sm font-medium group hover:shadow-lg ${
                activeTab === tab.id 
                  ? 'active-nav bg-gradient-to-r from-indigo-500/20 to-purple-500/20 border-l-4 border-indigo-400 text-indigo-300 shadow-indigo-500/25' 
                  : 'text-white/70 hover:text-white'
              }`}
            >
              <tab.icon className={`w-5 h-5 ${activeTab === tab.id ? 'text-indigo-400' : 'group-hover:text-indigo-400 transition-colors'}`} />
              <span>{tab.title}</span>
            </button>
          ))}
        </nav>

        <div className="mt-auto border-t border-white/10 pt-6">
          <button onClick={onLogout} className="w-full flex items-center gap-4 px-4 py-3 rounded-xl text-red-400 glass-hover hover:bg-red-500/10 hover:border-red-400/30 transition-all text-sm font-bold shadow-lg hover:shadow-red-500/20">
            <LogOut className="w-5 h-5" />
            Logout Session
          </button>
        </div>
      </aside>

      <main className="flex-1 ml-72 p-10 overflow-y-auto min-h-screen">
        <header className="flex justify-between items-center mb-10">
          <div>
            <h2 className="text-4xl font-bold tracking-tight bg-gradient-to-r from-white to-indigo-200 bg-clip-text text-transparent">
              {getTabTitle(activeTab)}
            </h2>
            <p className="text-indigo-200/50 mt-1 text-lg">{getTabSubtitle(activeTab)}</p>
          </div>
          <div className="flex items-center gap-4 glass px-6 py-3 rounded-2xl backdrop-blur-xl shadow-2xl border border-white/20">
            <div className="text-right">
              <p className="text-sm font-bold text-white">{user?.displayName || user?.email?.split('@')[0] || 'User'}</p>
              <p className="text-xs text-indigo-400 font-medium">Project Architect</p>
            </div>
            <img src={user?.photoURL || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?ixlib=rb-1.2.1&auto=format&fit=crop&w=50&q=50'} alt="Profile" className="w-12 h-12 rounded-xl object-cover border-2 border-white/20 shadow-lg ring-2 ring-indigo-500/30" />
          </div>
        </header>

        {renderContent()}
      </main>
    </div>
  )
}
