import { ShieldCheck, ShieldAlert, GitCommit, ExternalLink, Github, CodeSquare } from 'lucide-react';
import { cn } from '../utils/cn';

const ProjectCard = ({ project, index }) => {
    const isVerified = project.isVerified && project.codeQualityScore >= 75;

    return (
        <div
            className={cn(
                "glass-panel rounded-2xl p-4 sm:p-6 transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_20px_40px_-15px_rgba(100,108,255,0.15)] relative overflow-hidden group",
                isVerified ? "border-dark-border/80 hover:border-emerald-500/30" : "border-dark-border hover:border-dark-border/80 opacity-80"
            )}
            style={{ animationDelay: `${index * 150}ms` }}
        >
            {/* Title + badge row */}
            <div className="flex items-start justify-between gap-3 mb-2">
                <h3 className="text-lg sm:text-xl font-bold text-gray-100 flex items-center gap-2 group-hover:text-primary-400 transition-colors min-w-0">
                    <CodeSquare className="w-5 h-5 text-gray-500 group-hover:text-primary-500 transition-colors flex-shrink-0" />
                    <span className="truncate">{project.title}</span>
                </h3>
                <div className={cn(
                    "flex-shrink-0 flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border backdrop-blur-md shadow-sm",
                    isVerified
                        ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                        : "bg-red-500/10 text-red-400 border-red-500/20"
                )}>
                    {isVerified ? <ShieldCheck className="w-3.5 h-3.5" /> : <ShieldAlert className="w-3.5 h-3.5" />}
                    <span className="hidden sm:inline">{isVerified ? 'VERIFIED' : 'UNVERIFIED'}</span>
                </div>
            </div>

            <p className="text-gray-400 text-sm leading-relaxed mb-4 sm:mb-5">
                {project.description}
            </p>

            <div className="flex flex-wrap gap-2 mb-4 sm:mb-6">
                {project.techStack.map(tech => (
                    <span key={tech} className="px-2.5 py-1 text-xs font-semibold bg-dark-bg border border-dark-border/60 rounded-md text-gray-300">
                        {tech}
                    </span>
                ))}
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 rounded-xl bg-dark-bg/50 border border-dark-border/50">

                <div className="flex flex-col gap-1">
                    <span className="text-xs text-gray-500 font-semibold uppercase tracking-wider">Quality</span>
                    <div className="flex items-end gap-1">
                        <span className={cn(
                            "text-lg font-extrabold",
                            project.codeQualityScore >= 90 ? "text-emerald-400" : project.codeQualityScore >= 70 ? "text-yellow-400" : "text-red-400"
                        )}>
                            {project.codeQualityScore}
                        </span>
                        <span className="text-xs text-gray-500 mb-1">/100</span>
                    </div>
                </div>

                <div className="flex flex-col gap-1">
                    <span className="text-xs text-gray-500 font-semibold uppercase tracking-wider">Commits</span>
                    <div className="flex items-end gap-1.5 text-gray-300">
                        <GitCommit className="w-4 h-4 mb-1 text-primary-500/80" />
                        <span className="text-lg font-bold">{project.commits}</span>
                    </div>
                </div>

                <div className="col-span-2 md:col-span-2 flex items-center justify-end gap-3 mt-2 md:mt-0">
                    <a href={project.repoUrl} target="_blank" rel="noopener noreferrer"
                        className="flex items-center gap-2 text-sm font-medium px-4 py-2 rounded-lg bg-dark-card border border-dark-border hover:bg-dark-bg hover:text-white transition-colors"
                    >
                        <Github className="w-4 h-4" />
                        Source
                    </a>

                    {project.liveUrl && (
                        <a href={project.liveUrl} target="_blank" rel="noopener noreferrer"
                            className={cn(
                                "flex items-center gap-2 text-sm font-medium px-4 py-2 rounded-lg transition-colors shadow-lg",
                                isVerified
                                    ? "bg-primary-600 hover:bg-primary-500 text-white shadow-primary-500/20"
                                    : "bg-dark-card border border-dark-border hover:bg-dark-bg text-gray-300"
                            )}
                        >
                            <ExternalLink className="w-4 h-4" />
                            Live Deployment
                        </a>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ProjectCard;
