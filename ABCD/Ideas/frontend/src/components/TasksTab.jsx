import axios from 'axios'
import { useState } from 'react'

const API_BASE = '/api'

export default function TasksTab({ data, onRefresh }) {
  const [taskName, setTaskName] = useState('')
  const [taskTime, setTaskTime] = useState('')
  const [taskDate, setTaskDate] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      await axios.post(`${API_BASE}/tasks`, {
        name: taskName,
        time: taskTime,
        date: taskDate
      })
      setTaskName('')
      setTaskTime('')
      setTaskDate('')
      onRefresh()
    } catch (error) {
      alert('Error adding task')
    }
  }

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API_BASE}/tasks/${id}`)
      onRefresh()
    } catch (error) {
      alert('Error deleting task')
    }
  }

  return (
    <div className="space-y-8">
      <div className="glass p-8 rounded-[2.5rem]">
        <h3 className="text-2xl font-bold mb-6">Daily Mission Log</h3>
        <form onSubmit={handleSubmit} className="flex flex-col md:flex-row gap-4">
          <input 
            type="text" 
            value={taskName}
            onChange={(e) => setTaskName(e.target.value)}
            placeholder="Describe the daily objective..." 
            required
            className="flex-1 custom-input" 
          />
          <div className="flex gap-4">
            <input 
              type="time" 
              value={taskTime}
              onChange={(e) => setTaskTime(e.target.value)}
              required 
              className="w-full md:w-32 custom-input" 
            />
            <input 
              type="date" 
              value={taskDate}
              onChange={(e) => setTaskDate(e.target.value)}
              required 
              className="w-full md:w-44 custom-input" 
            />
            <button type="submit" className="bg-indigo-600 px-8 rounded-xl font-bold hover:bg-indigo-500 transition-all whitespace-nowrap">
              Add Mission
            </button>
          </div>
        </form>
      </div>

      <div className="space-y-4 pb-20">
        {data.map((task, index) => (
          <div key={task._id} className="glass p-6 rounded-3xl flex items-center justify-between glass-hover transition-all animate-fade-in">
            <div className="flex items-center gap-6">
              <div className="w-12 h-12 bg-indigo-500/20 text-indigo-400 rounded-2xl flex items-center justify-center font-bold border border-indigo-500/20">
                #{index + 1}
              </div>
              <div>
                <h4 className="font-bold text-lg">{task.name}</h4>
                <p className="text-xs text-white/40 tracking-widest font-bold uppercase">
                  {task.date} AT {task.time}
                </p>
              </div>
            </div>
            <button 
              onClick={() => handleDelete(task._id)}
              className="text-white/20 hover:text-red-400 p-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}

