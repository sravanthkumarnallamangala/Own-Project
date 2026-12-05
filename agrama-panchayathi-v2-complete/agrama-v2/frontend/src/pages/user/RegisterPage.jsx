import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useNavigate } from 'react-router-dom';
import { BackgroundOrbs } from '../../components/common/UI';
import { useAuth } from '../../context/AuthContext';
import { userRegister, userResendOTP, userVerifyOTP } from '../../services/api';

export default function RegisterPage() {
  const [step, setStep] = useState(1); // 1=form, 2=otp
  const [form, setForm] = useState({ name: '', phone: '', villageName: '', houseNumber: '', panchayathArea: '' });
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [userId, setUserId] = useState(null);
  const [devOtp, setDevOtp] = useState(null);
  const [loading, setLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const otpRefs = useRef([]);
  const { loginUser } = useAuth();
  const nav = useNavigate();

  useEffect(() => {
    if (countdown > 0) { const t = setTimeout(() => setCountdown(c => c - 1), 1000); return () => clearTimeout(t); }
  }, [countdown]);

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!form.name || !form.phone || !form.villageName || !form.houseNumber)
      return toast.error('Fill all required fields.');
    if (!/^\d{10}$/.test(form.phone)) return toast.error('Enter a valid 10-digit phone number.');
    setLoading(true);
    try {
      const { data } = await userRegister(form);
      setUserId(data.userId);
      if (data.devOtp) { setDevOtp(data.devOtp); toast(`Dev OTP: ${data.devOtp}`, { icon: '🔐' }); }
      setStep(2);
      setCountdown(60);
      toast.success('OTP sent to your phone!');
    } catch (err) { toast.error(err.response?.data?.message || 'Registration failed.'); }
    finally { setLoading(false); }
  };

  const handleOtpChange = (i, val) => {
    if (!/^\d?$/.test(val)) return;
    const newOtp = [...otp];
    newOtp[i] = val;
    setOtp(newOtp);
    if (val && i < 5) otpRefs.current[i + 1]?.focus();
  };

  const handleOtpKey = (i, e) => {
    if (e.key === 'Backspace' && !otp[i] && i > 0) otpRefs.current[i - 1]?.focus();
  };

  const handleVerify = async () => {
    const otpStr = otp.join('');
    if (otpStr.length !== 6) return toast.error('Enter all 6 digits.');
    setLoading(true);
    try {
      const { data } = await userVerifyOTP({ userId, otp: otpStr });
      localStorage.setItem('agrama_token', data.token);
      localStorage.setItem('agrama_user', JSON.stringify(data.user));
      toast.success('Registration successful! Welcome!');
      nav('/dashboard');
    } catch (err) { toast.error(err.response?.data?.message || 'Invalid OTP.'); }
    finally { setLoading(false); }
  };

  const handleResend = async () => {
    if (countdown > 0) return;
    try {
      const { data } = await userResendOTP({ userId });
      if (data.devOtp) { setDevOtp(data.devOtp); toast(`Dev OTP: ${data.devOtp}`, { icon: '🔐' }); }
      setCountdown(60);
      toast.success('OTP resent!');
    } catch { toast.error('Could not resend OTP.'); }
  };

  return (
    <div className="min-h-screen bg-night-950 relative flex flex-col items-center justify-center px-5 py-8">
      <BackgroundOrbs />
      <div className="relative z-10 w-full max-w-sm animate-fade-up">
        <Link to="/" className="flex items-center gap-2 text-slate-400 hover:text-white text-sm mb-8 transition-colors">
          <i className="fas fa-arrow-left" /> Back
        </Link>

        {/* Progress */}
        <div className="flex items-center gap-2 mb-6">
          {[1, 2].map(s => (
            <div key={s} className={`flex items-center gap-2 ${s < 2 ? 'flex-1' : ''}`}>
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all
                ${step >= s ? 'bg-agrama-500 border-agrama-500 text-white' : 'border-white/20 text-slate-500'}`}>
                {step > s ? <i className="fas fa-check text-[10px]" /> : s}
              </div>
              {s < 2 && <div className={`flex-1 h-px ${step > s ? 'bg-agrama-500' : 'bg-white/10'}`} />}
            </div>
          ))}
        </div>

        {step === 1 ? (
          <>
            <div className="mb-6">
              <h1 className="text-2xl font-bold text-white font-display">Register</h1>
              <p className="text-slate-400 text-sm mt-1">Create your village portal account</p>
            </div>
            <div className="card">
              <form onSubmit={handleRegister} className="space-y-4">
                {[
                  { key: 'name', label: 'Full Name', icon: 'user', placeholder: 'e.g. Arjun Kumar', type: 'text' },
                  { key: 'phone', label: 'Phone Number', icon: 'phone', placeholder: '10-digit number', type: 'tel' },
                  { key: 'villageName', label: 'Village Name', icon: 'map-pin', placeholder: 'e.g. Srivilliputhur', type: 'text' },
                  { key: 'houseNumber', label: 'House Number (will be your password)', icon: 'hashtag', placeholder: 'e.g. 42-B', type: 'text' },
                  { key: 'panchayathArea', label: 'Panchayath Area (optional)', icon: 'building-columns', placeholder: 'e.g. Ward 4', type: 'text' },
                ].map(f => (
                  <div key={f.key}>
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">{f.label}</label>
                    <div className="relative">
                      <i className={`fas fa-${f.icon} absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-sm`} />
                      <input className={`input pl-10 ${f.key === 'houseNumber' ? 'font-mono' : ''}`} type={f.type}
                        placeholder={f.placeholder} value={form[f.key]}
                        onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))} />
                    </div>
                  </div>
                ))}
                <button type="submit" disabled={loading} className="btn-primary w-full py-3.5">
                  {loading ? <><i className="fas fa-spinner fa-spin" />Sending OTP...</> : <><i className="fas fa-paper-plane" />Send OTP</>}
                </button>
              </form>
              <p className="text-center text-sm text-slate-400 mt-4">
                Already registered? <Link to="/login" className="text-agrama-400 font-medium">Sign in</Link>
              </p>
            </div>
          </>
        ) : (
          <>
            <div className="mb-6 text-center">
              <div className="w-16 h-16 rounded-2xl bg-agrama-500/20 border border-agrama-500/30 flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-mobile-screen-button text-agrama-400 text-2xl" />
              </div>
              <h1 className="text-2xl font-bold text-white font-display">Verify Phone</h1>
              <p className="text-slate-400 text-sm mt-1">Enter the 6-digit OTP sent to <span className="text-white">+91 {form.phone}</span></p>
            </div>

            {devOtp && (
              <div className="mb-4 p-3 bg-earth-400/10 border border-earth-400/20 rounded-xl text-center">
                <p className="text-earth-400 text-xs">Dev Mode OTP: <span className="font-mono font-bold text-base">{devOtp}</span></p>
              </div>
            )}

            <div className="card">
              <div className="flex justify-center gap-3 mb-6">
                {otp.map((d, i) => (
                  <input key={i} ref={el => otpRefs.current[i] = el} maxLength={1} inputMode="numeric"
                    className="w-11 h-14 text-center text-xl font-bold font-mono input rounded-xl"
                    value={d} onChange={e => handleOtpChange(i, e.target.value)} onKeyDown={e => handleOtpKey(i, e)} />
                ))}
              </div>

              <button onClick={handleVerify} disabled={loading || otp.join('').length !== 6} className="btn-primary w-full py-3.5 mb-3">
                {loading ? <><i className="fas fa-spinner fa-spin" />Verifying...</> : <><i className="fas fa-check-circle" />Verify & Register</>}
              </button>

              <div className="text-center">
                {countdown > 0 ? (
                  <p className="text-slate-500 text-sm">Resend in <span className="text-agrama-400 font-mono">{countdown}s</span></p>
                ) : (
                  <button onClick={handleResend} className="text-agrama-400 hover:text-agrama-300 text-sm font-medium">
                    <i className="fas fa-redo mr-1" />Resend OTP
                  </button>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
