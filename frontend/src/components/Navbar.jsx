import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, LogOut, Settings } from 'lucide-react';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

const Navbar = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="sticky top-0 z-50 glass-panel border-b border-dark-border py-3 px-4 sm:py-4 sm:px-6 md:px-12">
            <div className="container mx-auto flex items-center justify-between gap-3">
                <Link to="/" className="flex items-center gap-2 group flex-shrink-0">
                    <ShieldCheck className="w-7 h-7 sm:w-8 sm:h-8 text-primary-500 group-hover:scale-110 transition-transform" />
                    <span className="text-lg sm:text-xl font-bold tracking-tight">
                        Dev<span className="text-primary-500">Lens</span>
                    </span>
                </Link>
                <div className="flex gap-2 sm:gap-4 items-center min-w-0">
                    {user ? (
                        <>
                            <span className="hidden sm:block text-sm font-medium text-gray-400 truncate max-w-[160px]">
                                Welcome, {user.name}
                            </span>
                            <Link to="/settings" className="flex items-center gap-1.5 text-sm font-medium text-gray-400 hover:text-white transition-colors bg-dark-bg/50 px-3 py-1.5 rounded-lg border border-dark-border hover:border-primary-500/30">
                                <Settings className="w-4 h-4" />
                                <span className="hidden xs:inline">Settings</span>
                            </Link>
                            <button onClick={handleLogout} className="flex items-center gap-1 text-sm font-medium text-gray-300 hover:text-white transition-colors bg-dark-bg px-2.5 sm:px-3 py-1.5 rounded-lg border border-dark-border flex-shrink-0">
                                <LogOut className="w-4 h-4" />
                                <span className="hidden xs:inline sm:inline">Sign Out</span>
                            </button>
                        </>
                    ) : (
                        <Link to="/login" className="text-sm font-medium text-gray-300 hover:text-white transition-colors bg-dark-bg px-3 py-1.5 rounded-lg border border-dark-border">
                            Sign In
                        </Link>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
