import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Users, GraduationCap, BookOpen, School, TrendingUp } from 'lucide-react';
import { BarChart, Bar, PieChart, Pie, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';

interface Statistics {
    total_students: number;
    total_lecturers: number;
    total_courses: number;
    total_classes: number;
    total_departments: number;
}

interface ChartData {
    students_by_department: Array<{ name: string; value: number }>;
    classes_by_semester: Array<{ semester: string; count: number }>;
    overview_comparison: Array<{ category: string; value: number }>;
}

const Dashboard: React.FC = () => {
    const [stats, setStats] = useState<Statistics | null>(null);
    const [chartData, setChartData] = useState<ChartData | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [statsRes, chartsRes] = await Promise.all([
                api.get('/deans/statistics'),
                api.get('/deans/statistics/charts')
            ]);
            setStats(statsRes.data);
            setChartData(chartsRes.data);
        } catch (err) {
            console.error('Failed to fetch data:', err);
        } finally {
            setLoading(false);
        }
    };

    const COLORS = ['#2563eb', '#3b82f6', '#60a5fa', '#93c5fd', '#cbd5e1', '#94a3b8'];

    const StatCard = ({
        title,
        value,
        icon: Icon,
        accentColor
    }: {
        title: string;
        value: number;
        icon: any;
        accentColor: string;
    }) => (
        <div className="group relative overflow-hidden rounded-2xl border border-gray-200/80 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-blue-300/70 to-transparent opacity-0 transition group-hover:opacity-100" />
            <div className="flex items-start justify-between gap-4">
                <div>
                    <p className="mb-2 text-sm font-medium text-gray-500">{title}</p>
                    <h3 className="text-3xl font-semibold tracking-tight text-gray-900">{value.toLocaleString('vi-VN')}</h3>
                </div>
                <div className={`rounded-xl border border-gray-100 p-3 shadow-sm ${accentColor}`}>
                    <Icon className="h-5 w-5" />
                </div>
            </div>
        </div>
    );

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="rounded-2xl border border-gray-200/80 bg-white px-6 py-5 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-1">
                        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-600">Dashboard</p>
                        <h1 className="text-2xl font-semibold tracking-tight text-gray-900">Tổng quan hệ thống đào tạo</h1>
                        <p className="text-sm text-gray-500">Theo dõi hiệu suất đào tạo và vận hành trên một giao diện tập trung.</p>
                    </div>
                    <div className="flex items-center gap-2 rounded-xl border border-blue-100 bg-blue-50 px-3 py-2 text-sm text-blue-700">
                        <span className="h-2 w-2 rounded-full bg-blue-600" />
                        Dữ liệu cập nhật mới nhất
                    </div>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    title="Tổng Sinh Viên"
                    value={stats?.total_students || 0}
                    icon={Users}
                    accentColor="bg-blue-50 text-blue-700"
                />
                <StatCard
                    title="Tổng Giảng Viên"
                    value={stats?.total_lecturers || 0}
                    icon={GraduationCap}
                    accentColor="bg-blue-50 text-blue-700"
                />
                <StatCard
                    title="Tổng Môn Học"
                    value={stats?.total_courses || 0}
                    icon={BookOpen}
                    accentColor="bg-blue-50 text-blue-700"
                />
                <StatCard
                    title="Tổng Lớp Học"
                    value={stats?.total_classes || 0}
                    icon={School}
                    accentColor="bg-blue-50 text-blue-700"
                />
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
                {/* Overview Comparison Bar Chart */}
                <div className="rounded-2xl border border-gray-200/80 bg-white p-6 shadow-sm xl:col-span-6">
                    <div className="mb-5 flex items-center gap-2">
                        <TrendingUp className="h-5 w-5 text-blue-600" />
                        <h3 className="text-lg font-semibold text-gray-800">So Sánh Tổng Quan</h3>
                    </div>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={chartData?.overview_comparison || []}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                            <XAxis dataKey="category" tick={{ fill: '#6b7280', fontSize: 12 }} />
                            <YAxis tick={{ fill: '#6b7280', fontSize: 12 }} />
                            <Tooltip
                                contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                                labelStyle={{ color: '#374151', fontWeight: 'bold' }}
                            />
                            <Bar dataKey="value" fill="#2563eb" radius={[8, 8, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                {/* Students by Department Pie Chart */}
                <div className="rounded-2xl border border-gray-200/80 bg-white p-6 shadow-sm xl:col-span-6">
                    <div className="mb-5 flex items-center gap-2">
                        <Users className="h-5 w-5 text-blue-600" />
                        <h3 className="text-lg font-semibold text-gray-800">Sinh Viên Theo Khoa</h3>
                    </div>
                    <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                            <Pie
                                data={chartData?.students_by_department || []}
                                cx="50%"
                                cy="50%"
                                labelLine={false}
                                label={({ name, percent }) => `${name}: ${((percent || 0) * 100).toFixed(0)}%`}
                                outerRadius={86}
                                fill="#8884d8"
                                dataKey="value"
                            >
                                {chartData?.students_by_department.map((_, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip
                                contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                            />
                        </PieChart>
                    </ResponsiveContainer>
                </div>

                {/* Classes by Semester Line Chart */}
                <div className="rounded-2xl border border-gray-200/80 bg-white p-6 shadow-sm xl:col-span-8">
                    <div className="mb-5 flex items-center gap-2">
                        <School className="h-5 w-5 text-blue-600" />
                        <h3 className="text-lg font-semibold text-gray-800">Xu Hướng Lớp Học Theo Học Kỳ</h3>
                    </div>
                    <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={chartData?.classes_by_semester || []}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                            <XAxis dataKey="semester" tick={{ fill: '#6b7280', fontSize: 12 }} />
                            <YAxis tick={{ fill: '#6b7280', fontSize: 12 }} />
                            <Tooltip
                                contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                                labelStyle={{ color: '#374151', fontWeight: 'bold' }}
                            />
                            <Legend />
                            <Line
                                type="monotone"
                                dataKey="count"
                                stroke="#2563eb"
                                strokeWidth={3}
                                dot={{ fill: '#2563eb', r: 5 }}
                                activeDot={{ r: 8 }}
                                name="Số lớp học"
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </div>

                {/* Quick Stats */}
                <div className="rounded-2xl border border-gray-200/80 bg-white p-6 shadow-sm xl:col-span-4">
                    <h3 className="mb-4 text-lg font-semibold text-gray-800">Thống Kê Nhanh</h3>
                    <div className="space-y-3">
                        <div className="flex items-center justify-between rounded-xl border border-gray-100 bg-gray-50 px-4 py-3">
                            <span className="text-gray-600">Tổng Khoa/Viện</span>
                            <span className="font-semibold text-gray-900">{(stats?.total_departments || 0).toLocaleString('vi-VN')}</span>
                        </div>
                        <div className="flex items-center justify-between rounded-xl border border-gray-100 bg-gray-50 px-4 py-3">
                            <span className="text-gray-600">Trung bình SV/Lớp</span>
                            <span className="font-semibold text-gray-900">
                                {stats?.total_classes ? Math.round((stats.total_students / stats.total_classes) * 10) / 10 : 0}
                            </span>
                        </div>
                        <div className="rounded-xl border border-blue-100 bg-blue-50 px-4 py-3">
                            <p className="text-xs font-medium uppercase tracking-wide text-blue-700">Mật độ học tập</p>
                            <p className="mt-1 text-sm text-blue-900">
                                {stats?.total_courses ? Math.round(((stats?.total_students || 0) / stats.total_courses) * 10) / 10 : 0} sinh viên / môn học
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
