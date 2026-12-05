import axios from 'axios'
import { useState } from 'react'

const API_BASE = '/api'

export default function SettingsTab({ user, onRefresh }) {
  const [displayName, setDisplayName] = useState(user.displayName || '')
  const [photoPreview, setPhotoPreview] = useState(user.photoURL)
  const [links, setLinks] = useState(user.links || [])
  const [newLink, setNewLink] = useState({ title: '', url: '' })

  const handleSaveProfile = async () => {
    try {
      await axios.put(`${API_BASE}/user/profile`, { 
        displayName,
        photoURL: photoPreview,
        links 
      })
      onRefresh()
      alert('Profile updated!')
    } catch (error) {
      alert('Error updating profile')
    }
  }

  const addLink = () => {
    if (newLink.title && newLink.url) {
      setLinks([...links, { ...newLink }])
      setNewLink({ title: '', url: '' })
    }
  }

  const removeLink = (index) => {
    setLinks(links.filter((_, i) => i !== index))
  }

  const handlePhotoChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (event) => setPhotoPreview(event.target.result)
      reader.readAsDataURL(file)
    }
  }

  return (
    <div className="space-y-8 pb-20">
      <div className="glass p-10 rounded-[2.5rem]">
        <h3 className="text-2xl font-bold mb-10">System Configuration</h3>
        
        <div className="space-y-12">
          {/* Profile */}
          <div className="flex flex-col md:flex-row items-center gap-10">
            <div className="relative group">
              <img 
                src={photoPreview} 
                alt="Profile" 
                className="w-32 h-32 rounded-[2.5rem] object-cover border-4 border-indigo-500/20 group-hover:border-indigo-500 transition-all" 
              />
              <label className="absolute inset-0 bg-black/60 rounded-[2.5rem] opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center transition-opacity cursor-pointer text-white">
                <svg className="w-6 h-6 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                  <path d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <span className="text-[10px] font-bold">CHANGE PHOTO</span>
                <input type="file" onChange={handlePhotoChange} className="hidden" accept="image/*" />
              </label>
            </div>
            <div className="flex-1 space-y-6 w-full">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-white/40 tracking-widest uppercase">Display Name</label>
                  <input 
                    type="text" 
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="custom-input" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-white/40 tracking-widest uppercase">System Email</label>
                  <input type="email" value={user.email} className="custom-input" readOnly />
                </div>
              </div>
              <button onClick={handleSaveProfile} className="bg-indigo-600 px-10 py-4 rounded-2xl font-bold hover:bg-indigo-500 shadow-xl shadow-indigo-600/20 transition-all">
                Apply Global Changes
              </button>
            </div>
          </div>

          {/* Connected Platforms */}
          <div className="pt-10 border-t border-white/5">
            <h4 className="text-lg font-bold mb-2">Connected Platforms & Portfolio</h4>
            <p className="text-xs text-white/30 mb-6 uppercase tracking-widest">Secure External Link Management</p>
            
            <div className="flex flex-col sm:flex-row gap-4 mb-8">
              <input 
                value={newLink.title}
                onChange={(e) => setNewLink({ ...newLink, title: e.target.value })}
                type="text" 
                className="flex-1 custom-input" 
                placeholder="Platform Name (e.g. LinkedIn)" 
              />
              <input 
                value={newLink.url}
                onChange={(e) => setNewLink({ ...newLink, url: e.target.value })}
                type="url" 
                className="flex-1 custom-input" 
                placeholder="https://link.com/profile" 
              />
              <button type="button" onClick={addLink} className="bg-indigo-600 px-8 py-3 rounded-xl font-bold hover:bg-indigo-500 transition-all whitespace-nowrap">
                Add Platform
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {links.map((link, index) => (
                <div key={index} className="glass px-5 py-4 rounded-2xl flex items-center justify-between group border border-white/5 animate-fade-in">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-indigo-400"></div>
                    <span className="text-sm font-bold text-white/80">{link.title}</span>
                  </div>
                  <button 
                    onClick={() => removeLink(index)}
                    className="text-white/10 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Credentials */}
          <div className="pt-10 border-t border-white/5">
            <h4 className="text-lg font-bold mb-6">Credential Management</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-white/40 tracking-widest uppercase">New Security Key</label>
                <input type="password" className="custom-input" placeholder="••••••••" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-white/40 tracking-widest uppercase">Confirm Key</label>
                <input type="password" className="custom-input" placeholder="••••••••" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
