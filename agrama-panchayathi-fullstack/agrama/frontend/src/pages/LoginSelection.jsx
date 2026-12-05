import { Link } from 'react-router-dom';

export default function LoginSelection() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12 text-center bg-gradient-to-br from-slate-900 via-blue-900/20 to-slate-900">
      <div className="max-w-md w-full space-y-8">
        <div>
          <div className="w-24 h-24 rounded-3xl bg-gradient-to-r from-blue-600 to-indigo-600 flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-blue-500/40">
            <i className="fas fa-landmark text-white text-3xl" />
          </div>
          <h1 className="text-4xl md:text-5xl font-black bg-gradient-to-r from-white to-slate-200 bg-clip-text text-transparent mb-4 leading-tight">
            Agrama Panchayathi
          </h1>
          <p className="text-xl text-slate-400 mb-8 max-w-sm mx-auto leading-relaxed">
            Smart Complaint & Governance Portal
          </p>
        </div>
        <div className="grid md:grid-cols-2 gap-4 max-w-2xl mx-auto">
          <Link to="/admin/login" className="group">
            <div className="glass-gradient p-8 rounded-3xl h-full shadow-2xl hover:shadow-blue-500/30 transition-all duration-300 hover:-translate-y-2 hover:scale-[1.02]">
              <div className="w-20 h-20 rounded-2xl bg-blue-600/20 border-2 border-blue-500/30 flex items-center justify-center mx-auto mb-6 group-hover:bg-blue-600/30 transition-all">
                <i className="fas fa-user-shield text-2xl text-blue-400 group-hover:text-blue-300" />
              </div>
              <h3 className="text-2xl font-black text-white mb-3">Admin Panel</h3>
              <p className="text-slate-300 leading-relaxed">Manage all complaints, blockchain records, department assignments</p>
            </div>
          </Link>
          <Link to="/village/login" className="group">
            <div className="glass-gradient p-8 rounded-3xl h-full shadow-2xl hover:shadow-emerald-500/30 transition-all duration-300 hover:-translate-y-2 hover:scale-[1.02]">
              <div className="w-20 h-20 rounded-2xl bg-emerald-500/20 border-2 border-emerald-500/30 flex items-center justify-center mx-auto mb-6 group-hover:bg-emerald-500/30 transition-all">
                <i className="fas fa-users text-2xl text-emerald-400 group-hover:text-emerald-300" />
              </div>
              <h3 className="text-2xl font-black text-white mb-3">Village Head</h3>
              <p className="text-slate-300 leading-relaxed">Report local issues, track ward complaints, update status</p>
            </div>
          </Link>
        </div>
        <div className="text-center">
          <p className="text-slate-500 mb-4">New user?</p>
          <Link to="/register" className="btn-primary text-lg px-8 py-4 inline-flex items-center gap-2">
            <i className="fas fa-user-plus" /> Register Account
          </Link>
        </div>
      </div>
    </div>
  );
}
