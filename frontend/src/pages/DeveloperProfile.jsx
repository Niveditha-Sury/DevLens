import { useState, useEffect, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ShieldCheck, GitBranch, Terminal, ExternalLink, Activity, ArrowLeft, Code2, BrainCircuit, Github, AlertTriangle } from 'lucide-react';
import ProjectCard from '../components/ProjectCard';
import { AuthContext } from '../context/AuthContext';

const DeveloperProfile = () => {
    const { id } = useParams();
    const [developer, setDeveloper] = useState(null);
    const [loading, setLoading] = useState(true);
    const { user } = useContext(AuthContext);

    useEffect(() => {
        if (!user) return;
        fetch(`http://localhost:5000/api/developers/${id}`, {
            headers: { Authorization: `Bearer ${user.token}` }
        })
            .then(res => {
                if (!res.ok) throw new Error('Failed to load profile');
                return res.json();
            })
            .then(data => {
                setDeveloper(data);
                setLoading(false);
            })
            .catch(err => {
                console.error('Error fetching developer:', err);
                setLoading(false);
            });
    }, [id, user]);

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
            </div>
        );
    }

    if (!developer) return <div className="text-center mt-20 text-xl font-semibold">Developer not found</div>;

    return (
        <div className="max-w-6xl mx-auto pb-12 sm:pb-20 animate-in slide-in-from-bottom-4 duration-700 px-1">
            <Link to="/" className="inline-flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-5 sm:mb-6 group text-sm sm:text-base">
                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                Back to Dashboard
            </Link>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* Left Col: Profile Identity */}
                <div className="lg:col-span-1 space-y-5 sm:space-y-6">
                    <div className="glass-panel p-5 sm:p-8 rounded-3xl relative overflow-hidden group">
                        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-primary-600 to-blue-400"></div>
                        <div className="absolute -right-8 -top-8 w-32 h-32 bg-primary-500/10 rounded-full blur-3xl group-hover:bg-primary-500/20 transition-all duration-700"></div>

                        <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-dark-bg border border-dark-border grid place-items-center shadow-inner mb-4 sm:mb-6 relative overflow-hidden">
                            {developer.avatarUrl ? (
                                <img src={developer.avatarUrl} alt={developer.name} className="w-full h-full object-cover" />
                            ) : (
                                <Code2 className="w-10 h-10 text-gray-300" />
                            )}
                            {developer.authenticityScore >= 90 && (
                                <div className="absolute -bottom-2 -right-2 bg-emerald-500 rounded-full p-1 border-2 border-dark-card animate-bounce">
                                    <ShieldCheck className="w-4 h-4 text-white" />
                                </div>
                            )}
                        </div>

                        <h1 className="text-2xl sm:text-3xl font-extrabold mb-1">{developer.name}</h1>
                        <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-5 sm:mb-6">
                            <a href={`mailto:${developer.email}`} className="text-primary-400 hover:text-primary-300 text-sm font-medium transition-colors">
                                {developer.email}
                            </a>
                            {developer.githubUsername && (
                                <a href={`https://github.com/${developer.githubUsername}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-sm font-medium text-gray-400 hover:text-white transition-colors bg-dark-bg/80 border border-dark-border px-2.5 py-1 rounded-md">
                                    <Github className="w-4 h-4" /> @{developer.githubUsername}
                                </a>
                            )}
                        </div>

                        <div className="bg-dark-bg/60 border border-dark-border rounded-xl p-5 mb-4">
                            <div className="flex items-center justify-between mb-3">
                                <span className="text-sm text-gray-400 font-semibold uppercase tracking-wider">Authenticity</span>
                                <span className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-primary-500">
                                    {developer.authenticityScore}%
                                </span>
                            </div>
                            <div className="w-full bg-dark-card h-2.5 rounded-full overflow-hidden">
                                <div
                                    className={`h-full rounded-full ${developer.authenticityScore >= 90 ? 'bg-emerald-500' : developer.authenticityScore >= 70 ? 'bg-yellow-500' : 'bg-red-500'}`}
                                    style={{ width: `${developer.authenticityScore}%` }}
                                ></div>
                            </div>
                            <p className="text-xs text-gray-500 mt-3 flex items-center gap-1.5">
                                <Activity className="w-3.5 h-3.5" /> Calculated from code quality & deployments
                            </p>
                        </div>

                        <div className="bg-dark-bg/60 border border-dark-border rounded-xl p-5 mb-6">
                            <div className="flex items-center justify-between mb-3">
                                <span className="text-sm text-gray-400 font-semibold uppercase tracking-wider flex items-center gap-1.5">
                                    <BrainCircuit className="w-4 h-4" /> AI Generation Probability
                                </span>
                                <span className={`text-xl font-bold ${developer.aiProbabilityScore >= 50 ? 'text-red-400' : 'text-emerald-400'}`}>
                                    {developer.aiProbabilityScore || 0}%
                                </span>
                            </div>
                            <div className="w-full bg-dark-card h-2.5 rounded-full overflow-hidden">
                                <div
                                    className={`h-full rounded-full transition-all duration-1000 ${developer.aiProbabilityScore >= 50 ? 'bg-red-500' : developer.aiProbabilityScore >= 25 ? 'bg-yellow-500' : 'bg-emerald-500'}`}
                                    style={{ width: `${developer.aiProbabilityScore || 0}%` }}
                                ></div>
                            </div>
                            <p className="text-xs text-gray-500 mt-3 flex items-center gap-1.5">
                                {developer.aiProbabilityScore >= 50 ? <AlertTriangle className="w-3.5 h-3.5 text-red-500" /> : <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />}
                                Analyzed via repository velocity and patterns
                            </p>
                        </div>

                        <div>
                            <h3 className="text-sm text-gray-400 font-semibold uppercase tracking-wider mb-3">Verified Skills Stack</h3>
                            <div className="flex flex-wrap gap-2">
                                {developer.skills.map(skill => (
                                    <span key={skill} className="px-3 py-1.5 text-sm font-medium bg-dark-bg border border-dark-border rounded-lg text-gray-200">
                                        {skill}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Col: Verified Projects (Only show if real projects exist) */}
                {developer.projects?.length > 0 && (
                    <div className="lg:col-span-2 space-y-6">
                        <div className="flex items-center justify-between border-b border-dark-border pb-4 mb-2">
                            <h2 className="text-2xl font-bold flex items-center gap-3 text-gray-100">
                                <Terminal className="w-6 h-6 text-primary-500" />
                                Verified Proof-of-Work
                            </h2>
                            <div className="text-sm text-gray-400 font-medium">
                                {developer.totalProjects || developer.projects?.length || 0} Total Projects (Showing up to 30)
                            </div>
                        </div>

                        <div className="grid gap-6">
                            {developer.projects.map((project, index) => (
                                <ProjectCard key={project._id} project={project} index={index} />
                            ))}
                        </div>
                    </div>
                )}

                {/* Case: Resume-only profile with no projects (Clean Authenticity View) */}
                {(!developer.projects || developer.projects.length === 0) && (
                    <div className="lg:col-span-2 flex flex-col items-center justify-center p-8 sm:p-20 text-center glass-panel rounded-[3rem] border-dashed border-dark-border/40">
                        <div className="bg-primary-500/10 p-6 rounded-3xl mb-8 relative">
                            <ShieldCheck className="w-16 h-16 text-primary-500 animate-pulse" />
                            <div className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-4 border-dark-card"></div>
                        </div>
                        <h2 className="text-3xl font-black mb-4 tracking-tight">Professional Authenticity Profile</h2>
                        <p className="text-gray-400 max-w-md text-lg leading-relaxed mb-10">
                            This applicant has been verified via **AI-driven Resume Analysis**. Every skill and metric displayed is extracted directly from their professional documentation.
                        </p>
                        <div className="flex flex-wrap justify-center gap-3">
                            <div className="px-5 py-3 bg-dark-bg/60 border border-dark-border rounded-2xl flex flex-col items-center min-w-[140px]">
                                <span className="text-[10px] uppercase font-black text-gray-500 tracking-widest mb-1">Human ID</span>
                                <span className="text-xl font-bold text-emerald-400">VERIFIED</span>
                            </div>
                            <div className="px-5 py-3 bg-dark-bg/60 border border-dark-border rounded-2xl flex flex-col items-center min-w-[140px]">
                                <span className="text-[10px] uppercase font-black text-gray-500 tracking-widest mb-1">Authenticity</span>
                                <span className="text-xl font-bold text-primary-400">{developer.authenticityScore}%</span>
                            </div>
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
};

export default DeveloperProfile;
