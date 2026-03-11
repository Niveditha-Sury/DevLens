import { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ChevronRight, ShieldCheck, AlertCircle, Terminal, User, Github, CheckCircle2, Loader2, Sparkles, Trash2, FileText } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { AuthContext } from '../context/AuthContext';

const RecruiterDashboard = () => {
    const [developers, setDevelopers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [sortBy, setSortBy] = useState('score'); // 'score' | 'projects' | 'name'
    const [filterMinScore, setFilterMinScore] = useState(0);
    const navigate = useNavigate();

    // Verification Form State
    const [verifyType, setVerifyType] = useState('github'); // 'github' | 'resume'
    const [githubUrl, setGithubUrl] = useState('');
    const [resumeFile, setResumeFile] = useState(null);
    const [isVerifying, setIsVerifying] = useState(false);

    // Notification & Modal State
    const [toast, setToast] = useState(null);
    const [scanResult, setScanResult] = useState(null);

    const { user } = useContext(AuthContext);

    useEffect(() => {
        if (user) {
            fetchDevelopers();
        }
    }, [user]);

    const showToast = (message, type = 'success') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 4000);
    };

    const fetchDevelopers = () => {
        fetch('http://localhost:5000/api/developers', {
            headers: { Authorization: `Bearer ${user.token}` }
        })
            .then(res => res.json())
            .then(data => {
                setDevelopers(data);
                setLoading(false);
            })
            .catch(err => {
                console.error('Error fetching developers:', err);
                setLoading(false);
            });
    };

    const handleDelete = async (e, id) => {
        e.preventDefault();
        e.stopPropagation();

        if (!window.confirm("Are you sure you want to remove this developer?")) return;

        try {
            const res = await fetch(`http://localhost:5000/api/developers/${id}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${user.token}` }
            });
            if (res.ok) {
                setDevelopers(devs => devs.filter(d => d._id !== id));
                showToast("Developer removed successfully", "success");
            }
        } catch (err) {
            console.error('Error deleting developer:', err);
            showToast("Failed to delete developer", "error");
        }
    };

    const handleVerify = async (e) => {
        e.preventDefault();

        if (verifyType === 'github' && !githubUrl) return;
        if (verifyType === 'resume' && !resumeFile) return;

        setIsVerifying(true);

        try {
            const formData = new FormData();
            if (verifyType === 'github') {
                formData.append('githubUrl', githubUrl);
            } else {
                formData.append('resumeFile', resumeFile); // append the actual file object
            }

            const res = await fetch('http://localhost:5000/api/developers/verify-new', {
                method: 'POST',
                headers: { Authorization: `Bearer ${user.token}` },
                body: formData
            });

            const data = await res.json();
            setIsVerifying(false);

            if (res.status === 200 && data.developer) {
                showToast("Verification complete!", "success");
                fetchDevelopers();
                if (verifyType === 'resume') {
                    setScanResult(data.developer);
                }
            } else {
                throw new Error(data.error || 'Verification failed');
            }

        } catch (err) {
            console.error(err);
            showToast(err.message || "Failed to verify identity", "error");
            setIsVerifying(false);
        }
    };

    const scoreColor = (score) => {
        if (score >= 90) return 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20';
        if (score >= 70) return 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20';
        return 'text-red-400 bg-red-400/10 border-red-400/20';
    };

    const sortedDevelopers = [...developers].sort((a, b) => {
        if (sortBy === 'score') {
            return (b.authenticityScore || 0) - (a.authenticityScore || 0);
        }
        if (sortBy === 'projects') {
            const countA = a.totalProjects || (a.projects ? a.projects.length : 0);
            const countB = b.totalProjects || (b.projects ? b.projects.length : 0);
            return countB - countA;
        }
        if (sortBy === 'name') {
            return (a.name || '').localeCompare(b.name || '');
        }
        return 0;
    });

    const filteredDevs = sortedDevelopers.filter(dev => {
        const matchesSearch = dev.name.toLowerCase().includes(search.toLowerCase()) ||
            dev.skills.some(skill => skill.toLowerCase().includes(search.toLowerCase()));
        const matchesScore = dev.authenticityScore >= filterMinScore;
        return matchesSearch && matchesScore;
    });

    const stats = {
        total: developers.length,
        avg: developers.length > 0 
            ? Math.round(developers.reduce((acc, d) => acc + d.authenticityScore, 0) / developers.length) 
            : 0,
        elite: developers.filter(d => d.authenticityScore >= 90).length
    };

    return (
        <div className="max-w-5xl mx-auto pb-20 relative">
            {/* Animated Orbs */}
            <div className="absolute -top-20 -left-20 w-64 h-64 bg-primary-500/10 rounded-full blur-[100px] animate-float"></div>
            <div className="absolute top-1/4 -right-20 w-80 h-80 bg-blue-500/10 rounded-full blur-[120px] animate-float-delayed"></div>

            {/* Authentication Scan Result Overlay */}
            <AnimatePresence>
                {scanResult && (
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-dark-bg/80 backdrop-blur-md"
                    >
                        <motion.div 
                            initial={{ scale: 0.9, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.9, opacity: 0, y: 20 }}
                            className="glass-panel max-w-lg w-full p-6 sm:p-8 rounded-3xl border-primary-500/30 shadow-[0_0_80px_-20px_rgba(100,108,255,0.4)] relative"
                        >
                            <button 
                                onClick={() => setScanResult(null)}
                                className="absolute top-4 right-4 text-gray-500 hover:text-white transition-colors"
                            >
                                <ChevronRight className="w-6 h-6 rotate-90" />
                            </button>

                            <div className="text-center mb-8">
                                <div className="inline-flex p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 mb-4">
                                    <ShieldCheck className="w-8 h-8 text-emerald-400" />
                                </div>
                                <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">Scan Authenticity Results</h2>
                                <p className="text-gray-500 text-sm">AI-driven document & profile analysis complete</p>
                            </div>

                            <div className="grid grid-cols-2 gap-4 mb-8">
                                <div className="bg-dark-bg/50 border border-dark-border/50 rounded-2xl p-4 text-center">
                                    <div className="text-xs font-black text-gray-500 uppercase tracking-widest mb-1">Authenticity</div>
                                    <div className={`text-3xl font-black ${scoreColor(scanResult.authenticityScore)}`}>
                                        {scanResult.authenticityScore}%
                                    </div>
                                </div>
                                <div className="bg-dark-bg/50 border border-dark-border/50 rounded-2xl p-4 text-center">
                                    <div className="text-xs font-black text-gray-500 uppercase tracking-widest mb-1">AI Probability</div>
                                    <div className={`text-3xl font-black ${scanResult.aiProbabilityScore > 50 ? 'text-red-400' : 'text-emerald-400'}`}>
                                        {scanResult.aiProbabilityScore}%
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-4 mb-8">
                                <div className="flex items-center justify-between text-sm py-2 border-b border-dark-border/30">
                                    <span className="text-gray-400">Suggested Role</span>
                                    <span className="font-bold text-primary-400">{scanResult.skills?.[0] || 'Professional'}</span>
                                </div>
                                <div className="flex items-center justify-between text-sm py-2 border-b border-dark-border/30">
                                    <span className="text-gray-400">Human Likelihood</span>
                                    <span className="font-bold text-emerald-400">{100 - scanResult.aiProbabilityScore}%</span>
                                </div>
                                <div className="flex items-center justify-between text-sm py-2">
                                    <span className="text-gray-400">Analysis Status</span>
                                    <span className="font-bold text-gray-200">Verified & Secure</span>
                                </div>
                            </div>

                            <div className="flex flex-col gap-3">
                                <button
                                    onClick={() => setScanResult(null)}
                                    className="w-full bg-primary-600 hover:bg-primary-500 text-white font-bold py-4 rounded-xl transition-all shadow-lg active:scale-95 flex items-center justify-center gap-2"
                                >
                                    Done / Close Scan
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Toast System */}
            <AnimatePresence>
                {toast && (
                    <motion.div 
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className={`fixed top-24 left-1/2 -translate-x-1/2 z-[100] px-6 py-3 rounded-2xl shadow-2xl border backdrop-blur-md flex items-center gap-3 ${
                            toast.type === 'error' ? 'bg-red-500/20 border-red-500/50 text-red-200' : 'bg-emerald-500/20 border-emerald-500/50 text-emerald-200'
                        }`}
                    >
                        {toast.type === 'error' ? <AlertCircle className="w-5 h-5 text-red-400" /> : <CheckCircle2 className="w-5 h-5 text-emerald-400" />}
                        <span className="font-medium">{toast.message}</span>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Header Section */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="text-center mb-10 sm:mb-16 mt-6 sm:mt-8 px-2"
            >
                <div className="inline-flex items-center gap-2 px-3 py-1.5 sm:px-4 sm:py-2 rounded-full border border-primary-500/30 bg-primary-500/10 text-primary-400 text-xs sm:text-sm font-semibold mb-4 sm:mb-6">
                    <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> REINVENTING PROFESSIONAL IDENTITY
                </div>
                <h1 className="text-3xl sm:text-5xl md:text-6xl font-extrabold mb-4 sm:mb-6 tracking-tight">
                    Dev<span className="text-gradient">Lens</span>
                </h1>
                <p className="text-gray-400 text-base sm:text-xl max-w-2xl mx-auto">
                    Stop reading generic resumes. Verify a developer's true effectiveness and authenticity in under 60 seconds with AI-driven repository analysis.
                </p>
            </motion.div>

            {/* Stats Bar */}
            <div className="grid grid-cols-3 gap-4 mb-8">
                {[
                    { label: 'Talent Pool', value: stats.total, sub: 'Total Devs', icon: User },
                    { label: 'Avg Accuracy', value: `${stats.avg}%`, sub: 'Pool Avg', icon: ShieldCheck },
                    { label: 'Elite Tier', value: stats.elite, sub: '90%+ Score', icon: Sparkles }
                ].map((s, i) => (
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: i * 0.1 }}
                        key={s.label} 
                        className="glass-panel p-3 sm:p-5 rounded-2xl border-dark-border/40 text-center"
                    >
                        <s.icon className="w-4 h-4 mx-auto mb-2 text-primary-400 opacity-60" />
                        <div className="text-xl sm:text-2xl font-black text-white">{s.value}</div>
                        <div className="text-[10px] uppercase tracking-tighter text-gray-500 font-bold">{s.label}</div>
                    </motion.div>
                ))}
            </div>

            {/* Verification Action Card */}
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="glass-panel p-1 rounded-3xl mb-12 relative overflow-hidden group shadow-[0_0_50px_-12px_rgba(100,108,255,0.3)]"
            >
                <div className="absolute inset-0 bg-gradient-to-r from-primary-600/20 via-blue-500/20 to-purple-500/20 group-hover:opacity-100 opacity-50 transition-opacity duration-1000 blur-xl"></div>

                <div className="bg-dark-card/90 backdrop-blur-3xl rounded-[1.4rem] p-5 sm:p-8 relative z-10 border border-dark-border/50">
                    <h2 className="text-xl sm:text-2xl font-bold mb-5 sm:mb-6 flex items-center gap-2">
                        <ShieldCheck className="w-5 h-5 sm:w-6 sm:h-6 text-primary-500" /> Verify New Applicant
                    </h2>

                    <div className="flex bg-dark-bg p-1 rounded-xl mb-6 w-full max-w-sm sm:max-w-md mx-auto xl:mx-0 border border-dark-border/50 shadow-inner">
                        <button
                            onClick={() => setVerifyType('github')}
                            className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm sm:text-base font-medium transition-all ${verifyType === 'github' ? 'bg-primary-600 shadow-md text-white' : 'text-gray-400 hover:text-gray-200 hover:bg-dark-card'}`}
                        >
                            <Github className="w-4 h-4" /> GitHub
                        </button>
                        <button
                            onClick={() => setVerifyType('resume')}
                            className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm sm:text-base font-medium transition-all ${verifyType === 'resume' ? 'bg-primary-600 shadow-md text-white' : 'text-gray-400 hover:text-gray-200 hover:bg-dark-card'}`}
                        >
                            <FileText className="w-4 h-4" /> Resume PDF
                        </button>
                    </div>

                    <form onSubmit={handleVerify} className="flex flex-col gap-3 sm:gap-4">
                        <div className="flex-1">
                            {verifyType === 'github' ? (
                                <div className="relative">
                                    <Github className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 w-5 h-5" />
                                    <input
                                        type="url"
                                        placeholder="https://github.com/username or /repo"
                                        value={githubUrl}
                                        onChange={(e) => setGithubUrl(e.target.value)}
                                        className="w-full bg-dark-bg border border-dark-border rounded-xl pl-12 pr-4 py-3 sm:py-3.5 text-gray-200 focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500 transition-all shadow-inner text-sm sm:text-base"
                                        required
                                    />
                                </div>
                            ) : (
                                <div className="relative">
                                    <input
                                        type="file"
                                        accept=".pdf"
                                        onChange={(e) => setResumeFile(e.target.files[0])}
                                        className="w-full bg-dark-bg border border-dark-border border-dashed rounded-xl px-4 py-3 text-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/50 transition-all file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary-500/20 file:text-primary-400 hover:file:bg-primary-500/30 cursor-pointer"
                                        required
                                    />
                                </div>
                            )}
                        </div>

                        <button
                            type="submit"
                            disabled={isVerifying || (verifyType === 'github' && !githubUrl) || (verifyType === 'resume' && !resumeFile)}
                            className="w-full sm:w-auto sm:self-end bg-primary-600 hover:bg-primary-500 disabled:bg-primary-600/50 disabled:cursor-not-allowed text-white px-8 py-3 sm:py-3.5 rounded-xl font-bold shadow-lg shadow-primary-500/25 flex items-center justify-center gap-2 transition-all active:scale-95"
                        >
                            {isVerifying ? (
                                <>
                                    <Loader2 className="w-5 h-5 animate-spin" /> Analyzing Source...
                                </>
                            ) : (
                                <>
                                    <Sparkles className="w-5 h-5" /> Start Verification
                                </>
                            )}
                        </button>
                    </form>
                </div>
            </motion.div>

            {/* Controls Bar */}
            <div className="flex flex-col sm:flex-row justify-between items-center mb-8 gap-4 border-b border-dark-border pb-6">
                <div className="relative w-full sm:w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                    <input
                        type="text"
                        className="w-full pl-9 pr-3 py-2 border border-dark-border rounded-xl bg-dark-card text-sm text-gray-300 placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-primary-500 transition-all shadow-inner"
                        placeholder="Search devs..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
                
                <div className="flex items-center gap-3 w-full sm:w-auto overflow-x-auto no-scrollbar pb-2 sm:pb-0">
                    <div className="bg-dark-bg p-1 rounded-xl border border-dark-border flex items-center shrink-0">
                        {['score', 'projects', 'name'].map(opt => (
                            <button 
                                key={opt}
                                type="button"
                                onClick={() => {
                                    console.log('Sorting by:', opt);
                                    setSortBy(opt);
                                }}
                                className={`px-3 py-1 text-[10px] uppercase font-bold tracking-wider rounded-lg transition-all ${sortBy === opt ? 'bg-primary-600 text-white' : 'text-gray-500 hover:text-gray-300'}`}
                            >
                                {opt}
                            </button>
                        ))}
                    </div>
                    <div className="h-4 w-px bg-dark-border hidden sm:block"></div>
                    <div className="flex gap-1.5 shrink-0">
                        {[0, 70, 90].map(min => (
                            <button
                                key={min}
                                onClick={() => setFilterMinScore(min)}
                                className={`px-2.5 py-1 text-[11px] font-bold border rounded-lg transition-all ${filterMinScore === min ? 'bg-primary-500/10 border-primary-500/50 text-primary-400' : 'border-dark-border text-gray-500'}`}
                            >
                                {min}+
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Developer List */}
            {loading ? (
                <div className="flex justify-center py-20">
                    <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-500"></div>
                </div>
            ) : (
                <motion.div
                    initial="hidden"
                    animate="show"
                    variants={{
                        hidden: { opacity: 0 },
                        show: { opacity: 1, transition: { staggerChildren: 0.1 } }
                    }}
                    className="grid gap-5"
                >
                    <AnimatePresence mode="popLayout">
                        {filteredDevs.map(dev => (
                            <motion.div
                                key={dev._id}
                                layout
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                transition={{ duration: 0.3 }}
                            >
                                <Link
                                    to={`/developer/${dev._id}`}
                                    className="block glass-panel p-4 sm:p-5 rounded-2xl border-dark-border hover:border-primary-500/20 hover:bg-dark-card/60 transition-all duration-300 group flex flex-col gap-4 shadow-lg cursor-pointer"
                                >
                                    <div className="flex items-center gap-3 sm:gap-4">
                                        <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-dark-bg flex-shrink-0 flex items-center justify-center border border-dark-border shadow-inner relative">
                                            {dev.avatarUrl ? (
                                                <img src={dev.avatarUrl} alt={dev.name} className="w-full h-full rounded-full object-cover" />
                                            ) : (
                                                <User className="w-6 h-6 text-gray-400" />
                                            )}
                                            {dev.authenticityScore >= 90 && (
                                                <div className="absolute -bottom-1 -right-1 bg-emerald-500 rounded-full p-1 border-2 border-dark-card">
                                                    <ShieldCheck className="w-2 h-2 text-white" />
                                                </div>
                                            )}
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <h3 className="text-base sm:text-lg font-bold text-gray-100 transition-colors flex flex-wrap items-center gap-1.5">
                                                <span className="truncate">{dev.name}</span>
                                                {dev.githubUsername && (
                                                    <span className="flex items-center gap-1 text-[10px] font-medium text-gray-500 bg-dark-bg px-2 py-0.5 rounded-full border border-dark-border">
                                                        <Github className="w-2.5 h-2.5" /> @{dev.githubUsername}
                                                    </span>
                                                )}
                                            </h3>
                                            <div className="flex flex-wrap gap-1.5 mt-1.5">
                                                {dev.skills.slice(0, dev.githubUsername?.includes('verified') ? 1 : 3).map(skill => (
                                                    <span key={skill} className="px-2 py-0.5 text-[10px] sm:text-[11px] font-bold tracking-tight bg-dark-bg/60 border border-dark-border rounded-md text-gray-300 uppercase">
                                                        {skill}
                                                    </span>
                                                ))}
                                                {!dev.githubUsername?.includes('verified') && dev.skills.length > 3 && (
                                                    <span className="px-2 py-0.5 text-[10px] sm:text-[11px] font-bold bg-dark-bg border border-dark-border rounded-md text-gray-500">
                                                        +{dev.skills.length - 3}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between border-t border-dark-border/50 pt-3 gap-3">
                                        <div className="flex items-center gap-4 sm:gap-6">
                                            {(!dev.githubUsername || !dev.githubUsername.toLowerCase().includes('verified')) && (
                                                <div className="flex flex-col">
                                                    <span className="text-[9px] text-gray-500 uppercase tracking-widest font-black mb-1">Projects</span>
                                                    <div className="flex items-center gap-1.5 font-bold text-gray-300">
                                                        <Terminal className="w-3.5 h-3.5 text-gray-500" />
                                                        <span className="text-sm">{dev.totalProjects || dev.projects?.length || 0}</span>
                                                    </div>
                                                </div>
                                            )}

                                            <div className="flex flex-col">
                                                <span className="text-[9px] text-gray-500 uppercase tracking-widest font-black mb-1">Authenticity</span>
                                                <div className={`px-2 py-0.5 rounded-lg border flex items-center gap-1 font-black text-xs ${scoreColor(dev.authenticityScore)}`}>
                                                    {dev.authenticityScore}%
                                                </div>
                                            </div>

                                            <div className="hidden xs:flex flex-col">
                                                <span className="text-[9px] text-gray-500 uppercase tracking-widest font-black mb-1">AI Prob.</span>
                                                <div className={`flex items-center gap-1 font-bold text-xs ${dev.aiProbabilityScore >= 50 ? 'text-red-400' : 'text-emerald-400'}`}>
                                                    {dev.aiProbabilityScore || 0}%
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-2 flex-shrink-0">
                                            <button
                                                onClick={(e) => handleDelete(e, dev._id)}
                                                className="w-9 h-9 rounded-xl bg-dark-bg border border-dark-border flex items-center justify-center text-gray-500 hover:bg-red-500/10 hover:border-red-500/30 hover:text-red-400 transition-all z-10"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                </Link>
                            </motion.div>
                        ))}
                    </AnimatePresence>

                    {filteredDevs.length === 0 && (
                        <div className="text-center py-16 glass-panel rounded-3xl border-dashed">
                            <Search className="w-12 h-12 text-gray-700 mx-auto mb-4" />
                            <h3 className="text-lg font-medium text-gray-400">No applicants match filters</h3>
                            <button onClick={() => {setSearch(''); setFilterMinScore(0);}} className="text-primary-400 text-sm mt-2 hover:underline">Clear all filters</button>
                        </div>
                    )}
                </motion.div>
            )}
        </div>
    );
};

export default RecruiterDashboard;
