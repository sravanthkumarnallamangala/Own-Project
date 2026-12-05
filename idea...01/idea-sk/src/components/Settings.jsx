import { useState } from 'react';
import { useAuthContext } from '../context/AuthContext.jsx';
import Spinner from './ui/Spinner.jsx';

export default function Settings() {
  const { user } = useAuthContext();
  const [loading, setLoading] = useState(false);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    // TODO: API call to update profile
    alert('Profile update coming soon!');
  };

  return (
    <div className="page">
      <h1>Settings</h1>
      <form onSubmit={handleUpdateProfile}>
        <input placeholder="Display Name" defaultValue={user?.email} />
        <button type="submit" disabled={loading}>
          {loading ? <Spinner size={16} /> : 'Update Profile'}
        </button>
      </form>
      <div>
        <h3>App Settings</h3>
        <label>
          <input type="checkbox" /> Dark Mode
        </label>
      </div>
    </div>
  );
}
