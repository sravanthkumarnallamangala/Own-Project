import axios from 'axios'
import { useState } from 'react'

const API_BASE = '/api'

export default function IdeasTab({ data, onRefresh }) {
  const [formData, setFormData] = useState({
    name: '',
    problem: '',
    description: '',
    deadline: '',
    type: 'Software',
    status: 'Drafting',
    youtube: '',
    insta: '',
    google: ''
  })

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      await axios.post(`${API_BASE}/ideas`, formData)
      setFormData({ name: '', problem: '', description: '', deadline: '', type: 'Software', status: 'Drafting', youtube: '', insta: '', google: '' })
      onRefresh()
    } catch (error) {
      alert('Error adding idea')
    }
  }

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API_BASE}/ideas/${id}`)
      onRefresh()
    } catch (error) {
      alert('Error deleting idea')
    }
  }

  return (
    <div className="space-y-8">
      <div className="glass p-8 rounded-[2.5rem]">
        <h3 className="text-2xl font-bold mb-6">Manifest New Idea</h3>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-xs font-bold text-indigo-200 uppercase tracking-widest">Project Name</label>
            <input 
              type="text" 
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              required 
              className="custom-input" 
              placeholder="e.g. Neural Nexus" 
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold text-indigo-200 uppercase tracking-widest">Deadline</label>
            <input 
              type="date" 
              value={formData.deadline}
              onChange={(e) => setFormData({...formData, deadline: e.target.value})}
              required 
              className="custom-input" 
            />
          </div>
          <div className="space-y-2 md:col-span-2">
            <label className="text-xs font-bold text-indigo-200 uppercase tracking-widest">Problem Statement & Vision</label>
            <textarea 
              value={formData.problem}
              onChange={(e) => setFormData({...formData, problem: e.target.value})}
              rows="2" 
              className="custom-input resize-none" 
              placeholder="Define the core challenge..."
            />
          </div>
          <div className="space-y-2 md:col-span-2">
            <label className="text-xs font-bold text-indigo-200 uppercase tracking-widest">Detailed Description</label>
            <textarea 
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              rows="4" 
              className="custom-input resize-none" 
              placeholder="Elaborate on the project details..."
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-bold text-indigo-200 uppercase tracking-widest">Type</label>
              <select 
                value={formData.type}
                onChange={(e) => setFormData({...formData, type: e.target.value})}
                className="custom-input"
                required
              >
                <option>Software</option>
                <option>Hardware</option>
                <option>Hybrid</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-indigo-200 uppercase tracking-widest">Initial Status</label>
              <select 
                value={formData.status}
                onChange={(e) => setFormData({...formData, status: e.target.value})}
                className="custom-input"
                required
              >
                <option>Drafting</option>
                <option>Researching</option>
                <option>Reviewing</option>
              </select>
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold text-indigo-200 uppercase tracking-widest">Resource Links (URLs)</label>
            <div className="grid grid-cols-3 gap-2">
              <input 
                type="url" 
                value={formData.youtube}
                onChange={(e) => setFormData({...formData, youtube: e.target.value})}
                className="custom-input text-[10px]" 
                placeholder="YouTube" 
              />
              <input 
                type="url" 
                value={formData.insta}
                onChange={(e) => setFormData({...formData, insta: e.target.value})}
                className="custom-input text-[10px]" 
                placeholder="Insta" 
              />
              <input 
                type="url" 
                value={formData.google}
                onChange={(e) => setFormData({...formData, google: e.target.value})}
                className="custom-input text-[10px]" 
                placeholder="Cloud" 
              />
            </div>
          </div>
          <div className="md:col-span-2 text-right">
            <button type="submit" className="bg-indigo-600 px-10 py-3.5 rounded-2xl font-bold hover:bg-indigo-500 transition-all shadow-lg shadow-indigo-600/20">
              Manifest Concept
            </button>
          </div>
        </form>
      </div>

      <div className="card-grid pb-20">
        {data.map(idea => (
          <div key={idea._id} className="glass p-8 rounded-[2.5rem] relative group hover:-translate-y-2 transition-all animate-fade-in">
            <span className="absolute top-6 right-8 bg-indigo-500/20 text-indigo-400 text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest border border-indigo-500/20">
              {idea.status}
            </span>
            <h3 className="text-xl font-bold mb-2">{idea.name}</h3>
            <div className="flex items-center gap-2 mb-4">
              <span className="text-xs font-bold text-white/30 uppercase">{idea.type}</span>
              <span className="text-xs text-indigo-400 font-bold">• Due {new Date(idea.deadline).toLocaleDateString()}</span>
            </div>
            <div className="space-y-4 mb-8">
              <div>
                <p className="text-[10px] font-bold text-indigo-200 uppercase tracking-widest mb-1 opacity-50">Vision Statement</p>
                <p className="text-white/70 text-sm leading-relaxed">{idea.problem}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-indigo-200 uppercase tracking-widest mb-1 opacity-50">Detailed Brief</p>
                <p className="text-white/40 text-sm leading-relaxed line-clamp-3">{idea.description}</p>
              </div>
            </div>
            <div className="flex gap-3 border-t border-white/5 pt-6">
              <button 
                onClick={() => handleDelete(idea._id)}
                className="ml-auto text-white/10 hover:text-red-400 transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
