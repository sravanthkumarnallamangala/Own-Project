import axios from 'axios';
import { useState } from 'react';

const API_BASE = '/api'

export default function IncubatorTab({ data, onRefresh }) {
  const [formData, setFormData] = useState({
    name: '',
    pptName: '',
    pptData: '',
    docName: '',
    docData: '',
    srcName: '',
    srcData: ''
  })
  const [editingId, setEditingId] = useState(null);

  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);

  const MAX_FILE_SIZE_MB = 5;
  const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

  const handleFileChange = (e, fieldName) => {
    const file = e.target.files[0];
    if (file && file.size > MAX_FILE_SIZE_BYTES) {
      alert(`File size exceeds the ${MAX_FILE_SIZE_MB}MB limit. Please upload a smaller file.`);
      e.target.value = ''; // Reset the input element
      return;
    }

    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64String = event.target.result;
        const dataFieldName = fieldName.replace('Name', 'Data');
        setFormData(prev => ({ 
          ...prev, 
          [fieldName]: file.name,
          [dataFieldName]: base64String 
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsUploading(true)
    setUploadProgress(0)
    try {
      if (editingId) {
        await axios.put(`${API_BASE}/incubator/${editingId}`, formData, {
          onUploadProgress: (progressEvent) => {
            const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            setUploadProgress(percentCompleted);
          }
        })
      } else {
        await axios.post(`${API_BASE}/incubator`, formData, {
          onUploadProgress: (progressEvent) => {
            const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            setUploadProgress(percentCompleted);
          }
        })
      }
      cancelEdit()
      // Manually reset the form to clear the file input display labels
      e.target.reset()
      onRefresh()
    } catch (error) {
      alert('Error adding incubator project')
    } finally {
      setIsUploading(false)
    }
  }

  const handleEdit = (project) => {
    setEditingId(project._id)
    setFormData({
      name: project.name,
      pptName: project.pptName || '',
      pptData: project.pptData || '',
      docName: project.docName || '',
      docData: project.docData || '',
      srcName: project.srcName || '',
      srcData: project.srcData || ''
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const cancelEdit = () => {
    setEditingId(null)
    setFormData({ name: '', pptName: '', pptData: '', docName: '', docData: '', srcName: '', srcData: '' })
  }

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API_BASE}/incubator/${id}`)
      onRefresh()
    } catch (error) {
      alert('Error deleting project')
    }
  }

  return (
    <div className="space-y-8">
      <div className="glass p-8 rounded-[2.5rem]">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-6">
          <h3 className="text-2xl font-bold">Incubator Registry</h3>
          <div className="text-right">
            <p className="text-[10px] text-indigo-300 font-bold mb-1 uppercase tracking-widest">Global Storage Usage</p>
            <div className="w-48 bg-white/5 h-2 rounded-full overflow-hidden">
              <div className="bg-indigo-500 h-full transition-all duration-500" style={{ width: `${data ? Math.min(data.length * 10, 100) : 0}%` }}></div>
            </div>
            <p className="text-[10px] text-white/40 mt-1">{data.length} Projects Registered</p>
          </div>
        </div>
        
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2 md:col-span-2">
            <label className="text-xs font-bold text-indigo-200 uppercase tracking-widest">Project Name</label>
            <input 
              type="text" 
              value={formData.name}
              name="name"
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              required 
              className="custom-input" 
              placeholder="Project being incubated..." 
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold text-indigo-200 uppercase tracking-widest">PPT Slideshow</label>
            <input 
              type="file" 
              onChange={(e) => handleFileChange(e, 'pptName')}
              className="custom-input file:bg-white/5 file:border-0 file:text-white file:text-xs" 
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold text-indigo-200 uppercase tracking-widest">Technical Documentation</label>
            <input 
              type="file" 
              onChange={(e) => handleFileChange(e, 'docName')}
              className="custom-input file:bg-white/5 file:border-0 file:text-white file:text-xs" 
            />
          </div>
          <div className="space-y-2 md:col-span-2">
            <label className="text-xs font-bold text-indigo-200 uppercase tracking-widest">Source Directory (ZIP/Folder)</label>
            <input 
              type="file" 
              onChange={(e) => handleFileChange(e, 'srcName')}
              className="custom-input file:bg-white/5 file:border-0 file:text-white file:text-xs" 
            />
          </div>
          <div className="md:col-span-2 text-right">
            {editingId && (
              <button 
                type="button" 
                onClick={cancelEdit}
                className="mr-4 text-white/40 hover:text-white text-xs font-bold uppercase tracking-widest transition-all"
              >
                Abort Update
              </button>
            )}
            <button 
              type="submit" 
              disabled={isUploading}
              className="bg-indigo-600 px-8 py-3 rounded-2xl font-bold hover:bg-indigo-500 transition-all disabled:opacity-50"
            >
              {isUploading ? 'Uploading...' : editingId ? 'Apply Evolution' : 'Register Incubation'}
            </button>

            {isUploading && (
              <div className="mt-6 text-left animate-fade-in">
                <div className="flex justify-between text-[10px] font-bold text-indigo-300 uppercase tracking-widest mb-2">
                  <span>Synchronizing Neural Assets</span>
                  <span>{uploadProgress}%</span>
                </div>
                <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden border border-white/5">
                  <div 
                    className="bg-gradient-to-r from-indigo-600 to-purple-600 h-full transition-all duration-300 ease-out shadow-[0_0_10px_rgba(99,102,241,0.5)]" 
                    style={{ width: `${uploadProgress}%` }}
                  ></div>
                </div>
              </div>
            )}
          </div>
        </form>
      </div>

      <div className="card-grid pb-20">
        {data.map(project => (
          <div key={project._id} className="glass p-8 rounded-[2.5rem] relative animate-fade-in group">
            <div className="flex justify-between items-start mb-6">
              <h4 className="text-xl font-bold">{project.name}</h4>
              <div className="w-10 h-10 rounded-full bg-indigo-500/10 flex items-center justify-center text-indigo-400">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between glass-hover p-3 rounded-xl">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-pink-500/20 text-pink-400 flex items-center justify-center font-bold">P</div>
                  <span className="text-xs font-bold text-white/60 tracking-wider uppercase">PPT Slides</span>
                </div>
                <span className="text-[10px] text-indigo-400 font-bold">
                  {project.pptName || <span className="text-white/20 uppercase font-bold">No File</span>}
                </span>
              </div>
              <div className="flex items-center justify-between glass-hover p-3 rounded-xl">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold">D</div>
                  <span className="text-xs font-bold text-white/60 tracking-wider uppercase">Tech Docs</span>
                </div>
                <span className="text-[10px] text-indigo-400 font-bold">
                  {project.docName || <span className="text-white/20 uppercase font-bold">No File</span>}
                </span>
              </div>
              <div className="flex items-center justify-between glass-hover p-3 rounded-xl">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-yellow-500/20 text-yellow-400 flex items-center justify-center font-bold">S</div>
                  <span className="text-xs font-bold text-white/60 tracking-wider uppercase">Project Source</span>
                </div>
                <span className="text-[10px] text-indigo-400 font-bold">
                  {project.srcName || <span className="text-white/20 uppercase font-bold">No File</span>}
                </span>
              </div>
            </div>
            <div className="mt-8 pt-6 border-t border-white/5 flex justify-between items-center">
              <p className="text-[10px] text-white/20 uppercase tracking-widest font-bold">Dynamic Cloud Record</p>
              <div className="flex items-center">
                <button 
                  onClick={() => handleEdit(project)}
                  className="text-indigo-400/50 hover:text-indigo-400 transition-colors text-xs font-bold mr-4"
                >
                  Edit Concept
                </button>
                <button 
                  onClick={() => handleDelete(project._id)}
                  className="text-red-400/30 hover:text-red-400 transition-colors text-xs font-bold"
                >
                  Destroy Session
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
