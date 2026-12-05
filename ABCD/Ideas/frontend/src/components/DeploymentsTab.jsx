import axios from 'axios'
import { useState } from 'react'

const API_BASE = '/api'

export default function DeploymentsTab({ data, onRefresh }) {
  const [formData, setFormData] = useState({
    name: '',
    url: '',
    github: '',
    engine: 'Frontend',
    arch: 'Dynamic',
    assetName: ''
  })

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      await axios.post(`${API_BASE}/deployments`, formData)
      setFormData({ name: '', url: '', github: '', engine: 'Frontend', arch: 'Dynamic', assetName: '' })
      e.target.reset()
      onRefresh()
    } catch (error) {
      alert('Error adding deployment')
    }
  }

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API_BASE}/deployments/${id}`)
      onRefresh()
    } catch (error) {
      alert('Error deleting deployment')
    }
  }

  return (
    <div className="space-y-8">
      <div className="glass p-8 rounded-[2.5rem]">
        <h3 className="text-2xl font-bold mb-8">New Deployment Protocol</h3>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2 md:col-span-2">
            <label className="text-xs font-bold text-indigo-200 uppercase tracking-widest">Target Project Name</label>
            <input 
              type="text" 
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              required 
              className="custom-input" 
              placeholder="Identifier for this release..." 
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold text-indigo-200 uppercase tracking-widest">Public Deployed URL</label>
            <input 
              type="url" 
              value={formData.url}
              onChange={(e) => setFormData({...formData, url: e.target.value})}
              required 
              className="custom-input" 
              placeholder="https://app.example.com" 
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold text-indigo-200 uppercase tracking-widest">GitHub Repository</label>
            <input 
              type="url" 
              value={formData.github}
              onChange={(e) => setFormData({...formData, github: e.target.value})}
              className="custom-input" 
              placeholder="https://github.com/user/project" 
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-bold text-indigo-200 uppercase tracking-widest">Engine Type</label>
              <select 
                value={formData.engine}
                onChange={(e) => setFormData({...formData, engine: e.target.value})}
                className="custom-input"
                required
              >
                <option>Frontend</option>
                <option>Backend</option>
                <option>Full-Stack</option>
                <option>Mobile App</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-indigo-200 uppercase tracking-widest">Architecture</label>
              <select 
                value={formData.arch}
                onChange={(e) => setFormData({...formData, arch: e.target.value})}
                className="custom-input"
                required
              >
                <option>Dynamic</option>
                <option>Static</option>
                <option>Serverless</option>
              </select>
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold text-indigo-200 uppercase tracking-widest">Asset Uploads (Photos/Videos)</label>
            <input 
              type="file" 
              onChange={(e) => setFormData({...formData, assetName: e.target.files[0]?.name || ''})}
              className="custom-input file:bg-white/5 file:border-0 file:text-white file:text-xs" 
            />
          </div>
          <div className="md:col-span-2 text-right pt-4">
            <button type="submit" className="bg-indigo-600 px-10 py-3.5 rounded-2xl font-bold hover:bg-indigo-500 shadow-xl shadow-indigo-600/10 transition-all">
              Execute Deployment
            </button>
          </div>
        </form>
      </div>

      <div className="card-grid pb-20">
        {data.map(deployment => (
          <div key={deployment._id} className="glass p-8 rounded-[2.5rem] relative animate-fade-in hover:shadow-indigo-500/10 transition-all border-b-2 border-indigo-500/20 group">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h4 className="text-xl font-bold">{deployment.name}</h4>
                <p className="text-[10px] text-indigo-300 font-bold uppercase tracking-widest mt-1">
                  {deployment.engine} • {deployment.arch}
                </p>
              </div>
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
            </div>
            <div className="space-y-3 mb-8">
              <a href={deployment.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 glass-hover p-3 rounded-xl text-xs font-bold text-white/70 hover:text-white transition-all">
                <svg className="w-4 h-4 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
                Open Deployment
              </a>
            </div>
            <div className="flex gap-2">
              <div className="flex-1 h-1 bg-white/5 rounded-full overflow-hidden">
                <div className="bg-indigo-500 w-full h-full"></div>
              </div>
            </div>
            <button 
              onClick={() => handleDelete(deployment._id)}
              className="absolute -top-2 -right-2 w-8 h-8 bg-red-500 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all shadow-lg"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
