import React, { useState, useEffect } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, BookOpen, Users, GraduationCap, LogOut, User, Menu, Building2, Calendar, TrendingUp, FileText, DollarSign, ChevronLeft, ChevronRight, X, Search, Bell, ChevronDown } from 'lucide-react';
import clsx from 'clsx';

const Layout: React.FC = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [sidebarOpen, setSidebarOpen] = useState(() => {
        const saved = localStorage.getItem('sidebarOpen');
        return saved !== null ? JSON.parse(saved) : true;
    });
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [profileMenuOpen, setProfileMenuOpen] = useState(false);

    useEffect(() => {
        localStorage.setItem('sidebarOpen', JSON.stringify(sidebarOpen));
    }, [sidebarOpen]);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const navItems = [
        { name: 'Tổng quan', path: '/dashboard', icon: LayoutDashboard },
        { name: 'Quản lý học phần', path: '/courses', icon: BookOpen },
        { name: 'Giảng viên', path: '/lecturers', icon: Users },
        { name: 'Sinh viên', path: '/students', icon: GraduationCap },
    ];

    if (user?.role === 'dean') {
        navItems.push(
            { name: 'Quản lý năm học', path: '/academic-years', icon: Calendar },
            { name: 'Quản lý khoa/viện', path: '/departments', icon: Building2 },
            { name: 'Quản lý lớp học', path: '/classes', icon: Users },
            { name: 'Quản lý điểm', path: '/grades', icon: GraduationCap },
            { name: 'Kết quả học tập', path: '/academic-results', icon: TrendingUp },
            { name: 'Học phí', path: '/tuitions', icon: DollarSign },
            { name: 'Yêu cầu', path: '/reports', icon: FileText }
        );
    }

    return (
        <div className="min-h-screen bg-gray-50/80 font-sans text-gray-900">
            {/* Desktop Sidebar */}
            <div className={clsx(
                "fixed inset-y-0 left-0 z-30 hidden md:flex bg-white/95 border-r border-gray-200/90 flex-col shadow-[0_10px_30px_rgba(15,23,42,0.06)] backdrop-blur transition-all duration-300",
                sidebarOpen ? "w-72" : "w-20"
            )}>
                <div className="px-5 py-5 border-b border-gray-100">
                    <h1 className={clsx(
                        "text-xl font-bold text-gray-800 flex items-center gap-3 transition-all duration-300",
                        !sidebarOpen && "justify-center"
                    )}>
                        <div className="h-8 w-8 bg-blue-600 rounded-lg flex items-center justify-center text-white flex-shrink-0">
                            <GraduationCap className="h-5 w-5" />
                        </div>
                        {sidebarOpen && <span>Quản Lý Đào Tạo</span>}
                    </h1>
                </div>

                <nav className="flex-1 px-3 py-4 space-y-1.5 overflow-y-auto">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = location.pathname.startsWith(item.path);
                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                className={clsx(
                                    "flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all duration-200 group",
                                    isActive
                                        ? "bg-blue-50 text-blue-700 font-semibold shadow-sm"
                                        : "text-gray-600 hover:bg-gray-100 hover:text-gray-900 hover:translate-x-0.5",
                                    !sidebarOpen && "justify-center"
                                )}
                                title={!sidebarOpen ? item.name : undefined}
                            >
                                <Icon className={clsx("h-5 w-5 transition-colors flex-shrink-0", isActive ? "text-blue-600" : "text-gray-400 group-hover:text-gray-600")} />
                                {sidebarOpen && <span className="truncate">{item.name}</span>}
                            </Link>
                        );
                    })}
                </nav>

                <div className="p-4 border-t border-gray-100 bg-white">
                    {sidebarOpen ? (
                        <>
                            <div className="bg-gray-50 rounded-xl p-3.5 mb-3 flex items-center gap-3 border border-gray-100">
                                <div className="w-10 h-10 rounded-full bg-white border border-gray-200 flex items-center justify-center text-gray-600 shadow-sm flex-shrink-0">
                                    <User className="h-5 w-5" />
                                </div>
                                <div className="overflow-hidden">
                                    <p className="text-sm font-bold text-gray-900 truncate">{user?.username || 'Admin'}</p>
                                    <p className="text-xs text-blue-600 font-medium bg-blue-100 px-2 py-0.5 rounded-full w-fit">Đang hoạt động</p>
                                </div>
                            </div>
                            <button
                                onClick={handleLogout}
                                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-gray-700 hover:bg-red-50 hover:text-red-600 rounded-xl transition-all duration-200 text-sm font-medium border border-gray-200 hover:border-red-100"
                            >
                                <LogOut className="h-4 w-4" />
                                Đăng xuất
                            </button>
                        </>
                    ) : (
                        <button
                            onClick={handleLogout}
                            className="w-full flex items-center justify-center p-3 text-gray-700 hover:bg-red-50 hover:text-red-600 rounded-xl transition-all duration-200 border border-gray-200"
                            title="Đăng xuất"
                        >
                            <LogOut className="h-5 w-5" />
                        </button>
                    )}
                </div>
            </div>

            {/* Mobile Sidebar Overlay */}
            {mobileMenuOpen && (
                <>
                    <div className="fixed inset-0 bg-black/50 z-40 md:hidden" onClick={() => setMobileMenuOpen(false)} />
                    <div className="fixed inset-y-0 left-0 w-72 bg-white z-50 md:hidden shadow-xl flex flex-col">
                        <div className="px-5 py-5 border-b border-gray-100 flex items-center justify-between">
                            <h1 className="text-xl font-bold text-gray-800 flex items-center gap-3">
                                <div className="h-8 w-8 bg-blue-600 rounded-lg flex items-center justify-center text-white">
                                    <GraduationCap className="h-5 w-5" />
                                </div>
                                <span>Quản Lý Đào Tạo</span>
                            </h1>
                            <button onClick={() => setMobileMenuOpen(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <nav className="flex-1 px-3 py-4 space-y-1.5 overflow-y-auto">
                            {navItems.map((item) => {
                                const Icon = item.icon;
                                const isActive = location.pathname.startsWith(item.path);
                                return (
                                    <Link
                                        key={item.path}
                                        to={item.path}
                                        onClick={() => setMobileMenuOpen(false)}
                                        className={clsx(
                                            "flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all duration-200 group",
                                            isActive
                                                ? "bg-blue-50 text-blue-700 font-semibold"
                                                : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                                        )}
                                    >
                                        <Icon className={clsx("h-5 w-5 transition-colors", isActive ? "text-blue-600" : "text-gray-400 group-hover:text-gray-600")} />
                                        {item.name}
                                    </Link>
                                );
                            })}
                        </nav>

                        <div className="p-4 border-t border-gray-100">
                            <div className="bg-gray-50 rounded-xl p-3.5 mb-3 flex items-center gap-3 border border-gray-100">
                                <div className="w-10 h-10 rounded-full bg-white border border-gray-200 flex items-center justify-center text-gray-600 shadow-sm">
                                    <User className="h-5 w-5" />
                                </div>
                                <div className="overflow-hidden">
                                    <p className="text-sm font-bold text-gray-900 truncate">{user?.username || 'Admin'}</p>
                                    <p className="text-xs text-blue-600 font-medium bg-blue-100 px-2 py-0.5 rounded-full w-fit">Đang hoạt động</p>
                                </div>
                            </div>
                            <button
                                onClick={handleLogout}
                                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-gray-700 hover:bg-red-50 hover:text-red-600 rounded-xl transition-all duration-200 text-sm font-medium border border-gray-200 hover:border-red-100"
                            >
                                <LogOut className="h-4 w-4" />
                                Đăng xuất
                            </button>
                        </div>
                    </div>
                </>
            )}

            {/* Main Content */}
            <div className={clsx("flex min-h-screen flex-1 flex-col transition-all duration-300", sidebarOpen ? "md:pl-72" : "md:pl-20")}>
                <header className="sticky top-0 z-20 border-b border-gray-200/90 bg-white/90 backdrop-blur-md shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
                    <div className="flex h-16 items-center justify-between gap-4 px-4 md:px-6 lg:px-8">
                        <div className="flex min-w-0 items-center gap-2.5 md:gap-3">
                            <button
                                onClick={() => setMobileMenuOpen(true)}
                                className="md:hidden text-gray-500 hover:text-gray-700 p-2 hover:bg-gray-100 rounded-lg"
                            >
                                <Menu className="h-6 w-6" />
                            </button>
                            <button
                                onClick={() => setSidebarOpen(!sidebarOpen)}
                                className="hidden md:block text-gray-500 hover:text-gray-700 p-2 hover:bg-gray-100 rounded-lg transition-colors"
                            >
                                {sidebarOpen ? <ChevronLeft className="h-5 w-5" /> : <ChevronRight className="h-5 w-5" />}
                            </button>
                            <h2 className="text-lg md:text-xl font-semibold text-gray-800 tracking-tight">
                                {navItems.find(i => location.pathname.startsWith(i.path))?.name || 'Tổng quan'}
                            </h2>
                        </div>

                        <div className="hidden md:flex flex-1 max-w-lg px-5">
                            <label className="relative w-full">
                                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                <input
                                    type="text"
                                    placeholder="Tìm kiếm..."
                                    className="h-10 w-full rounded-xl border border-gray-200 bg-gray-50/70 pl-10 pr-4 text-sm text-gray-700 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
                                />
                            </label>
                        </div>

                        <div className="flex items-center gap-2.5 md:gap-3">
                        <button className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-500 transition hover:bg-gray-50 hover:text-gray-700 hover:shadow-sm">
                            <Bell className="h-4 w-4" />
                            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-blue-600" />
                            <span className="sr-only">Thông báo</span>
                        </button>

                        <div className="relative">
                            <button
                                onClick={() => setProfileMenuOpen((prev) => !prev)}
                                className="inline-flex h-10 items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 text-sm text-gray-700 transition hover:bg-gray-50 hover:shadow-sm"
                            >
                                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-100 text-blue-700">
                                    <User className="h-4 w-4" />
                                </div>
                                <span className="hidden md:inline max-w-32 truncate font-medium">{user?.username || 'Admin'}</span>
                                <ChevronDown className={clsx("h-4 w-4 text-gray-500 transition-transform", profileMenuOpen && "rotate-180")} />
                            </button>

                            {profileMenuOpen && (
                                <div className="absolute right-0 mt-2 w-56 rounded-xl border border-gray-200 bg-white py-1.5 shadow-[0_12px_28px_rgba(15,23,42,0.12)]">
                                    <div className="border-b border-gray-100 px-4 py-3">
                                        <p className="truncate text-sm font-semibold text-gray-900">{user?.username || 'Admin'}</p>
                                        <p className="text-xs text-gray-500">Quản trị viên</p>
                                    </div>
                                    <button
                                        className="flex w-full items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                                        onClick={() => setProfileMenuOpen(false)}
                                    >
                                        <User className="h-4 w-4 text-gray-500" />
                                        Hồ sơ
                                    </button>
                                    <button
                                        onClick={handleLogout}
                                        className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                                    >
                                        <LogOut className="h-4 w-4" />
                                        Đăng xuất
                                    </button>
                                </div>
                            )}
                        </div>
                        </div>
                    </div>
                </header>
                <main className="flex-1 px-4 py-5 md:px-6 md:py-6 lg:px-8 lg:py-8">
                    <div className="mx-auto w-full max-w-7xl">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
};

export default Layout;
