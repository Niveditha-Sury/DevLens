import { useState, useContext, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Building, Mail, Palette, Zap, Save, CheckCircle2, FileText, Bell, Share2, Sparkles, Layout, Lock, Eye, EyeOff, Key } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const RecruiterSettings = () => {
    const { user } = useContext(AuthContext);
    const { theme, setTheme } = useTheme();
    const [isSaving, setIsSaving] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    
    // Form State
    const [formData, setFormData] = useState({
        name: user?.name || 'Recruiter Name',
        company: 'DevLens Solutions',
        email: user?.email || 'recruiter@devlens.io',
        aiSensitivity: 85,
        autoReport: true,
        candidateNotify: false,
        publicAccess: true
    });

    // Password State
    const [passwordData, setPasswordData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });
    const [passwordStatus, setPasswordStatus] = useState({ loading: false, error: null, success: false });

    const handleSave = () => {
        setIsSaving(true);
        setTimeout(() => {
            setIsSaving(false);
            setShowSuccess(true);
            setTimeout(() => setShowSuccess(false), 3000);
        }, 800);
    };

    const handlePasswordUpdate = async (e) => {
        e.preventDefault();
        if (passwordData.newPassword !== passwordData.confirmPassword) {
            setPasswordStatus({ ...passwordStatus, error: 'New passwords do not match' });
            return;
        }

        setPasswordStatus({ loading: true, error: null, success: false });
        try {
            const res = await fetch('http://localhost:5000/api/auth/update-password', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${user.token}`
                },
                body: JSON.stringify({
                    currentPassword: passwordData.currentPassword,
                    newPassword: passwordData.newPassword
                })
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message);
            
            setPasswordStatus({ loading: false, error: null, success: true });
            setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
            setTimeout(() => setPasswordStatus(prev => ({ ...prev, success: false })), 3000);
        } catch (err) {
            setPasswordStatus({ loading: false, error: err.message, success: false });
        }
    };

    const themeOptions = [
        { id: 'midnight', name: 'Midnight', color: 'bg-[#646cff]', glow: 'shadow-[#646cff]/40' },
        { id: 'ocean', name: 'Ocean', color: 'bg-[#0ea5e9]', glow: 'shadow-[#0ea5e9]/40' },
        { id: 'emerald', name: 'Emerald', color: 'bg-[#10b981]', glow: 'shadow-[#10b981]/40' },
        { id: 'crimson', name: 'Crimson', color: 'bg-[#f43f5e]', glow: 'shadow-[#f43f5e]/40' },
        { id: 'sunset', name: 'Sunset', color: 'bg-[#f59e0b]', glow: 'shadow-[#f59e0b]/40' },
        { id: 'cyber', name: 'Cyber', color: 'bg-[#d946ef]', glow: 'shadow-[#d946ef]/40' },
        { id: 'frost', name: 'Frost', color: 'bg-[#2dd4bf]', glow: 'shadow-[#2dd4bf]/40' },
        { id: 'gold', name: 'Gold', color: 'bg-[#fbbf24]', glow: 'shadow-[#fbbf24]/40' }
    ];

    return (
        <div className="max-w-4xl mx-auto pb-24 mt-10 px-4">
            {/* Header section */}
            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-12 relative"
            >
                <div className="absolute -top-10 -left-10 w-40 h-40 bg-primary-500/10 blur-[80px] rounded-full animate-pulse"></div>
                <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2 mb-2">
                        <Sparkles className="w-5 h-5 text-primary-400" />
                        <span className="text-[10px] font-black uppercase tracking-[0.3em] text-primary-500/80">Recruiter Console v2.1</span>
                    </div>
                    <h1 className="text-4xl sm:text-5xl font-black text-white tracking-tight leading-none">
                        Profile & <span className="text-gradient">Security</span>
                    </h1>
                </div>
            </motion.div>

            <div className="grid gap-8">
                {/* Account Details */}
                <motion.div 
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="glass-panel p-8 sm:p-10 rounded-[2.5rem] border-dark-border/30"
                >
                    <h2 className="text-xl font-bold mb-8 flex items-center gap-3 text-white">
                        <User className="w-5 h-5 text-primary-500" /> Account Identity
                    </h2>
                    <div className="grid sm:grid-cols-2 gap-8">
                        <div className="space-y-3">
                            <label className="text-[11px] font-black text-gray-500 uppercase tracking-widest pl-1">Full Name</label>
                            <input 
                                type="text" 
                                value={formData.name}
                                onChange={(e) => setFormData({...formData, name: e.target.value})}
                                className="w-full bg-dark-bg/80 border border-dark-border/50 rounded-2xl px-5 py-4 text-gray-200 focus:outline-none focus:ring-4 focus:ring-primary-500/10 font-semibold shadow-xl"
                            />
                        </div>
                        <div className="space-y-3">
                            <label className="text-[11px] font-black text-gray-500 uppercase tracking-widest pl-1">Organization</label>
                            <input 
                                type="text" 
                                value={formData.company}
                                onChange={(e) => setFormData({...formData, company: e.target.value})}
                                className="w-full bg-dark-bg/80 border border-dark-border/50 rounded-2xl px-5 py-4 text-gray-200 focus:outline-none focus:ring-4 focus:ring-primary-500/10 font-semibold shadow-xl"
                            />
                        </div>
                    </div>
                </motion.div>

                {/* Password Reset - New Security Page Feature */}
                <motion.div 
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 }}
                    className="glass-panel p-8 sm:p-10 rounded-[2.5rem] border-dark-border/30 relative overflow-hidden"
                >
                    <div className="absolute top-0 right-0 w-32 h-32 bg-primary-500/5 blur-3xl rounded-full"></div>
                    <h2 className="text-xl font-bold mb-8 flex items-center gap-3 text-white">
                        <Lock className="w-5 h-5 text-primary-500" /> Authentication Security
                    </h2>
                    
                    <form onSubmit={handlePasswordUpdate} className="grid gap-6">
                        <div className="space-y-3">
                            <label className="text-[11px] font-black text-gray-500 uppercase tracking-widest pl-1">Current Password</label>
                            <div className="relative">
                                <input 
                                    type={showPassword ? "text" : "password"}
                                    value={passwordData.currentPassword}
                                    onChange={(e) => setPasswordData({...passwordData, currentPassword: e.target.value})}
                                    className="w-full bg-dark-bg/80 border border-dark-border/50 rounded-2xl px-5 py-4 text-gray-200 focus:outline-none focus:ring-4 focus:ring-primary-500/10 font-semibold pr-12"
                                />
                                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors">
                                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                </button>
                            </div>
                        </div>

                        <div className="grid sm:grid-cols-2 gap-6">
                            <div className="space-y-3">
                                <label className="text-[11px] font-black text-gray-500 uppercase tracking-widest pl-1">New Password</label>
                                <input 
                                    type="password"
                                    value={passwordData.newPassword}
                                    onChange={(e) => setPasswordData({...passwordData, newPassword: e.target.value})}
                                    className="w-full bg-dark-bg/80 border border-dark-border/50 rounded-2xl px-5 py-4 text-gray-200 focus:outline-none focus:ring-4 focus:ring-primary-500/10 font-semibold"
                                />
                            </div>
                            <div className="space-y-3">
                                <label className="text-[11px] font-black text-gray-500 uppercase tracking-widest pl-1">Confirm New Password</label>
                                <input 
                                    type="password"
                                    value={passwordData.confirmPassword}
                                    onChange={(e) => setPasswordData({...passwordData, confirmPassword: e.target.value})}
                                    className="w-full bg-dark-bg/80 border border-dark-border/50 rounded-2xl px-5 py-4 text-gray-200 focus:outline-none focus:ring-4 focus:ring-primary-500/10 font-semibold"
                                />
                            </div>
                        </div>

                        {passwordStatus.error && <p className="text-red-400 text-xs font-bold pl-1 uppercase tracking-tight">{passwordStatus.error}</p>}
                        
                        <div className="flex justify-end mt-2">
                            <button 
                                type="submit"
                                disabled={passwordStatus.loading}
                                className="bg-dark-bg border border-dark-border hover:border-primary-500/50 text-white px-8 py-3.5 rounded-2xl font-bold flex items-center gap-2 transition-all active:scale-95 disabled:opacity-50"
                            >
                                {passwordStatus.loading ? <Zap className="w-4 h-4 animate-spin" /> : passwordStatus.success ? <CheckCircle2 className="w-5 h-5 text-emerald-500" /> : <Key className="w-4 h-4" />}
                                <span>{passwordStatus.success ? 'Password Updated' : 'Reset Password'}</span>
                            </button>
                        </div>
                    </form>
                </motion.div>

                {/* Theme Selection - Expanded Library */}
                <motion.div 
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                    className="glass-panel p-8 sm:p-10 rounded-[2.5rem] border-dark-border/30"
                >
                    <h2 className="text-xl font-bold mb-8 flex items-center gap-3 text-white">
                        <Palette className="w-5 h-5 text-primary-500" /> Premium Theme Library
                    </h2>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
                        {themeOptions.map((opt) => (
                            <button
                                key={opt.id}
                                onClick={() => setTheme(opt.id)}
                                className={`group relative flex flex-col items-center gap-3 transition-all duration-500 ${
                                    theme === opt.id ? 'scale-105' : 'hover:scale-102 opacity-60 hover:opacity-100'
                                }`}
                            >
                                <div className={`w-full aspect-video rounded-2xl relative overflow-hidden transition-all duration-500 ${
                                    theme === opt.id ? `ring-2 ring-primary-500 ring-offset-4 ring-offset-dark-bg ${opt.glow} shadow-2xl` : 'border border-dark-border'
                                }`}>
                                    <div className="absolute inset-0 bg-dark-bg transition-colors duration-500"></div>
                                    <div className={`absolute -top-1/2 -left-1/2 w-[200%] h-[200%] bg-gradient-to-br from-transparent ${opt.id === 'midnight' ? 'via-[#646cff]/20' : opt.id === 'ocean' ? 'via-[#0ea5e9]/20' : opt.id === 'emerald' ? 'via-[#10b981]/20' : opt.id === 'crimson' ? 'via-[#f43f5e]/20' : opt.id === 'sunset' ? 'via-[#f59e0b]/20' : opt.id === 'cyber' ? 'via-[#d946ef]/20' : opt.id === 'frost' ? 'via-[#2dd4bf]/20' : 'via-[#fbbf24]/20'} to-transparent rotate-12 transition-all duration-700`}></div>
                                    <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full blur-[20px] ${opt.color} opacity-40 animate-pulse`}></div>
                                    
                                    {theme === opt.id && (
                                        <div className="absolute top-2 right-2 bg-primary-500 rounded-full p-1 shadow-lg shadow-primary-500/40">
                                            <CheckCircle2 className="w-3 h-3 text-white" />
                                        </div>
                                    )}
                                </div>
                                <span className={`text-[10px] font-black uppercase tracking-widest transition-colors duration-300 ${theme === opt.id ? 'text-primary-500' : 'text-gray-500'}`}>
                                    {opt.name}
                                </span>
                            </button>
                        ))}
                    </div>
                </motion.div>

                {/* Final Save */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-6 px-4 mt-4">
                    <p className="text-xs text-gray-500 font-medium max-w-sm text-center sm:text-left uppercase tracking-tighter">
                        Platform preferences are securely synchronized with your DevLens recruiter profile.
                    </p>
                    <button 
                        onClick={handleSave}
                        disabled={isSaving}
                        className="group relative w-full sm:w-auto bg-primary-600 hover:bg-primary-500 disabled:bg-primary-900 text-white px-12 py-5 rounded-[2rem] font-black text-lg shadow-2xl shadow-primary-500/30 transition-all hover:scale-105 active:scale-95 flex items-center justify-center gap-3"
                    >
                        <AnimatePresence mode="wait">
                            {isSaving ? (
                                <Zap className="w-6 h-6 animate-spin" />
                            ) : showSuccess ? (
                                <CheckCircle2 className="w-6 h-6" />
                            ) : (
                                <div className="flex items-center gap-3">
                                    <Save className="w-5 h-5" /> <span>Update Profile</span>
                                </div>
                            )}
                        </AnimatePresence>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default RecruiterSettings;
