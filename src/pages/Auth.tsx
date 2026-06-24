import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { useAuthStore } from '../store/authStore';
import { User, Mail, MapPin, Building, Sparkles, ArrowRight } from 'lucide-react';
import Navbar from '../components/Navbar';

export default function Auth() {
  const { signInUser } = useAuthStore();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('Bengaluru');
  const [ward, setWard] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !ward) return;

    setLoading(true);
    setTimeout(() => {
      signInUser(name, email, city, ward);
      setLoading(false);
      navigate('/dashboard');
    }, 1200);
  };

  return (
    <div className="min-h-screen bg-[#050d0a] flex flex-col justify-center relative overflow-hidden">
      <Navbar />
      
      {/* Background aesthetics */}
      <div className="absolute inset-0 bg-grid opacity-20 pointer-events-none" />
      <div className="absolute inset-0 aurora-bg opacity-30 pointer-events-none" />
      <div className="absolute rounded-full blur-[100px] opacity-15 w-96 h-96 bg-[#00FF88]/10 top-1/4 left-1/4 pointer-events-none" />

      <div className="relative z-10 max-w-md w-full mx-auto px-6 py-24">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, cubicBezier: [0.23, 1, 0.32, 1] }}
          className="glass-strong rounded-3xl p-8 border border-[#1D9E75]/30 shadow-2xl relative"
        >
          {/* Neon Top Bar */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-[3px] bg-gradient-to-r from-[#1D9E75] to-[#00FF88] rounded-full" />

          <div className="text-center mb-8">
            <div className="w-12 h-12 rounded-2xl bg-[#1D9E75]/15 border border-[#1D9E75]/35 flex items-center justify-center mx-auto mb-4 text-[#00FF88]">
              <Sparkles size={22} className="animate-pulse" />
            </div>
            <h2 className="font-grotesk font-extrabold text-2xl text-text-primary">Civic Hero Portal</h2>
            <p className="text-text-tertiary text-xs mt-1.5 font-sans">
              Enter your ward credentials to synchronize local AI radar
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono tracking-widest text-[#00FF88] uppercase font-bold">FULL NAME</label>
              <div className="relative">
                <User size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-tertiary" />
                <input
                  required
                  type="text"
                  placeholder="e.g. Rohan Deshmukh"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-[#061410] rounded-xl pl-10 pr-4 py-3 text-xs text-text-primary placeholder-text-tertiary border border-[#1D9E75]/20 focus:border-[#00FF88]/40 outline-none transition-all"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-mono tracking-widest text-[#00FF88] uppercase font-bold">EMAIL ADDRESS</label>
              <div className="relative">
                <Mail size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-tertiary" />
                <input
                  required
                  type="email"
                  placeholder="e.g. rohan.d@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#061410] rounded-xl pl-10 pr-4 py-3 text-xs text-text-primary placeholder-text-tertiary border border-[#1D9E75]/20 focus:border-[#00FF88]/40 outline-none transition-all"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono tracking-widest text-[#00FF88] uppercase font-bold">CITY</label>
                <div className="relative">
                  <Building size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-tertiary" />
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full bg-[#061410] rounded-xl pl-10 pr-4 py-3 text-xs text-text-primary border border-[#1D9E75]/20 focus:border-[#00FF88]/40 outline-none transition-all appearance-none cursor-pointer"
                  >
                    <option value="Bengaluru">Bengaluru</option>
                    <option value="Mumbai">Mumbai</option>
                    <option value="Delhi">Delhi</option>
                    <option value="Pune">Pune</option>
                    <option value="Chennai">Chennai</option>
                    <option value="Kolkata">Kolkata</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-mono tracking-widest text-[#00FF88] uppercase font-bold">MUNICIPAL WARD</label>
                <div className="relative">
                  <MapPin size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-tertiary" />
                  <input
                    required
                    type="text"
                    placeholder="e.g. Ward H-West"
                    value={ward}
                    onChange={(e) => setWard(e.target.value)}
                    className="w-full bg-[#061410] rounded-xl pl-10 pr-4 py-3 text-xs text-text-primary placeholder-text-tertiary border border-[#1D9E75]/20 focus:border-[#00FF88]/40 outline-none transition-all"
                  />
                </div>
              </div>
            </div>

            <motion.button
              disabled={loading || !name || !email || !ward}
              type="submit"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="w-full mt-2 py-3.5 bg-[#1D9E75] hover:bg-[#00FF88] hover:text-black font-grotesk font-bold uppercase tracking-wider text-xs rounded-xl text-white btn-glow flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <div className="w-4.5 h-4.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  SYNCHRONIZE WARD PROTOCOLS
                  <ArrowRight size={14} />
                </>
              )}
            </motion.button>
          </form>

          <p className="text-text-tertiary text-[10px] leading-relaxed text-center mt-6">
            By synchronizing, you accept local citizen-led reporting codes of conduct. Swachh India SLA tracking initiated.
          </p>
        </motion.div>
      </div>
    </div>
  );
}
