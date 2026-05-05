import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Plus, User, Mail, Phone, Trash2, Edit2, Search, Filter, ChevronLeft, ChevronRight } from 'lucide-react';

interface UserData {
    id: number;
    username: string;
    email: string;
    full_name: string;
    phone_number: string;
    is_active: boolean;
    student_code?: string;
    department_name?: string;
}

interface Department {
    id: number;
    name: string;
}

const Students: React.FC = () => {
    const [students, setStudents] = useState<UserData[]>([]);
    const [departments, setDepartments] = useState<Department[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingUser, setEditingUser] = useState<UserData | null>(null);
    const [formData, setFormData] = useState({
        username: '', email: '', password: '12345678', full_name: '', phone_number: '', student_code: '', department_id: ''
    });
    const [error, setError] = useState('');
    const [page, setPage] = useState(0);
    const [pageSize] = useState(20);
    const [hasMore, setHasMore] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [departmentFilter, setDepartmentFilter] = useState('all');
    const [statusFilter, setStatusFilter] = useState('all');

    useEffect(() => {
        fetchStudents();
        fetchDepartments();
    }, [page]);

    const fetchDepartments = async () => {
        try {
            const response = await api.get('/deans/departments');
            setDepartments(response.data);
        } catch (err) {
            console.error('Failed to fetch departments:', err);
        }
    };

    const fetchStudents = async () => {
        setLoading(true);
        try {
            const response = await api.get(`/deans/students?skip=${page * pageSize}&limit=${pageSize}`);
            setStudents(response.data);
            setHasMore(response.data.length === pageSize);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const { username, email, normalizedStudentCode } = buildStudentCredentials(formData.full_name, formData.student_code);
            const payload = {
                ...formData,
                username,
                email,
                student_code: normalizedStudentCode,
            };
            if (editingUser) {
                await api.put(`/deans/students/${editingUser.id}`, payload);
            } else {
                await api.post('/deans/students', { ...payload, role: 'student' });
            }
            setShowModal(false);
            resetForm();
            fetchStudents();
        } catch (err) {
            setError('Không thể lưu thông tin sinh viên');
        }
    };

    const removeVietnameseTones = (str: string) => {
        return str
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/đ/g, 'd').replace(/Đ/g, 'D');
    };

    const normalizeStudentCode = (code: string) => {
        const compactCode = code.trim().toUpperCase().replace(/\s+/g, '');
        if (!compactCode) return '';
        return compactCode.startsWith('SV') ? compactCode : `SV${compactCode}`;
    };

    const buildStudentCredentials = (fullName: string, studentCode: string) => {
        const namePart = removeVietnameseTones(fullName).toLowerCase().replace(/\s/g, '');
        const normalizedStudentCode = normalizeStudentCode(studentCode);
        const username = `${namePart}${normalizedStudentCode}`;
        return {
            username,
            email: `${username}@actvn.edu.vn`,
            normalizedStudentCode,
        };
    };

    useEffect(() => {
        if (formData.full_name) {
            const { username, email } = buildStudentCredentials(formData.full_name, formData.student_code);
            setFormData(prev => ({
                ...prev,
                username,
                email,
            }));
        }
    }, [formData.full_name, formData.student_code]);

    const resetForm = () => {
        setFormData({ username: '', email: '', password: '12345678', full_name: '', phone_number: '', student_code: '', department_id: '' });
        setEditingUser(null);
        setError('');
    };

    const openEditModal = (user: UserData) => {
        setEditingUser(user);
        setFormData({
            username: user.username,
            email: user.email,
            password: '',
            full_name: user.full_name,
            phone_number: user.phone_number || '',
            student_code: user.student_code || '',
            department_id: ''
        });
        setShowModal(true);
    };

    const handleDelete = async (id: number) => {
        if (!window.confirm("Bạn có chắc chắn muốn xóa?")) return;
        try {
            await api.delete(`/deans/students/${id}`);
            fetchStudents();
        } catch (err) {
            alert("Không thể xóa sinh viên này");
        }
    }

    const filteredStudents = students.filter((student) => {
        const normalizedQuery = searchTerm.trim().toLowerCase();
        const matchesSearch =
            !normalizedQuery ||
            student.full_name?.toLowerCase().includes(normalizedQuery) ||
            student.username?.toLowerCase().includes(normalizedQuery) ||
            student.email?.toLowerCase().includes(normalizedQuery) ||
            student.student_code?.toLowerCase().includes(normalizedQuery);

        const matchesDepartment =
            departmentFilter === 'all' || student.department_name === departmentFilter;

        const matchesStatus =
            statusFilter === 'all' ||
            (statusFilter === 'active' && student.is_active) ||
            (statusFilter === 'inactive' && !student.is_active);

        return matchesSearch && matchesDepartment && matchesStatus;
    });

    return (
        <div className="space-y-6 animate-in fade-in duration-500 pb-10">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">Quản Lý Sinh Viên</h2>
                    <p className="text-gray-500 text-sm">Danh sách sinh viên toàn trường</p>
                </div>
                <button
                    onClick={() => { resetForm(); setShowModal(true); }}
                    className="bg-blue-600 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 hover:bg-blue-700 shadow-lg shadow-blue-500/20 transition-all active:scale-95 font-medium"
                >
                    <Plus className="h-5 w-5" /> Thêm Sinh Viên
                </button>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
                <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
                    <div className="lg:col-span-6">
                        <label className="relative block">
                            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                            <input
                                type="text"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                placeholder="Tìm theo tên, MSSV, email..."
                                className="h-10 w-full rounded-xl border border-gray-200 bg-white pl-10 pr-3 text-sm text-gray-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            />
                        </label>
                    </div>

                    <div className="lg:col-span-3">
                        <div className="relative">
                            <Filter className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                            <select
                                value={departmentFilter}
                                onChange={(e) => setDepartmentFilter(e.target.value)}
                                className="h-10 w-full appearance-none rounded-xl border border-gray-200 bg-white pl-10 pr-8 text-sm text-gray-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            >
                                <option value="all">Tất cả khoa/viện</option>
                                {departments.map((dept) => (
                                    <option key={dept.id} value={dept.name}>{dept.name}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="lg:col-span-3">
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="h-10 w-full appearance-none rounded-xl border border-gray-200 bg-white px-3 text-sm text-gray-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        >
                            <option value="all">Tất cả trạng thái</option>
                            <option value="active">Hoạt động</option>
                            <option value="inactive">Đã khóa</option>
                        </select>
                    </div>
                </div>
            </div>

            {showModal && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white p-8 rounded-2xl w-full max-w-md shadow-2xl animate-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-bold text-gray-900">{editingUser ? 'Cập Nhật Sinh Viên' : 'Thêm Sinh Viên Mới'}</h3>
                            <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">✕</button>
                        </div>

                        {error && <p className="bg-red-50 text-red-600 p-3 rounded-lg text-sm mb-4 border border-red-100">{error}</p>}

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">Họ và tên</label>
                                <input
                                    className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                                    value={formData.full_name}
                                    onChange={e => setFormData({ ...formData, full_name: e.target.value })}
                                    required
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">Mã sinh viên</label>
                                    <input
                                        className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                                        value={formData.student_code}
                                        onChange={e => setFormData({ ...formData, student_code: e.target.value })}
                                        placeholder="VD: SV100 hoặc 100"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">Tên đăng nhập</label>
                                    <input
                                        className={`w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all ${editingUser ? 'bg-gray-50 text-gray-500' : ''}`}
                                        value={formData.username}
                                        readOnly={!!editingUser}
                                        onChange={e => setFormData({ ...formData, username: e.target.value })}
                                        required
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">Email</label>
                                <input
                                    type="email"
                                    className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                                    value={formData.email}
                                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">Mật khẩu</label>
                                <input
                                    type="password"
                                    className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                                    value={formData.password}
                                    onChange={e => setFormData({ ...formData, password: e.target.value })}
                                    placeholder={editingUser ? "Để trống nếu không đổi" : "Mặc định: 12345678"}
                                    required={!editingUser}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">Số điện thoại</label>
                                <input
                                    className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                                    value={formData.phone_number}
                                    onChange={e => setFormData({ ...formData, phone_number: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">Khoa/Viện</label>
                                <select
                                    className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                                    value={formData.department_id}
                                    onChange={e => setFormData({ ...formData, department_id: e.target.value })}
                                >
                                    <option value="">-- Chọn khoa/viện --</option>
                                    {departments.map(dept => (
                                        <option key={dept.id} value={dept.id}>{dept.name}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="flex justify-end gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="text-gray-600 px-5 py-2.5 hover:bg-gray-100 rounded-xl font-medium transition-colors"
                                >
                                    Hủy
                                </button>
                                <button
                                    type="submit"
                                    className="bg-blue-600 text-white px-5 py-2.5 rounded-xl hover:bg-blue-700 font-medium shadow-lg shadow-blue-500/30 transition-all"
                                >
                                    {editingUser ? 'Cập Nhật' : 'Tạo Mới'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {loading ? (
                <div className="flex justify-center p-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                </div>
            ) : (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="overflow-x-auto">
                    <table className="w-full min-w-[980px] text-left text-sm text-gray-600">
                        <thead className="bg-gray-50 text-gray-700 font-semibold uppercase text-xs tracking-wide border-b border-gray-200">
                            <tr>
                                <th className="w-[130px] px-6 py-3.5">MSSV</th>
                                <th className="w-[280px] px-6 py-3.5">Sinh Viên</th>
                                <th className="w-[170px] px-6 py-3.5">Khoa/Viện</th>
                                <th className="px-6 py-3.5">Liên Hệ</th>
                                <th className="w-[130px] px-6 py-3.5">Trạng Thái</th>
                                <th className="w-[120px] px-6 py-3.5 text-right">Thao Tác</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {filteredStudents.map((student, index) => (
                                <tr key={student.id} className={`transition-colors group hover:bg-blue-50/40 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50/40'}`}>
                                    <td className="px-6 py-4 font-medium text-gray-900">
                                        {student.student_code || '---'}
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-4">
                                            <div className="bg-blue-50 p-2.5 rounded-xl shadow-sm border border-blue-100">
                                                <User className="h-5 w-5 text-blue-600" />
                                            </div>
                                            <div className="min-w-0">
                                                <div className="font-semibold text-gray-900 text-[15px] leading-5 truncate">{student.full_name || 'Chưa cập nhật tên'}</div>
                                                <div className="text-xs text-gray-500 mt-1 truncate">@{student.username}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="text-sm text-gray-600 leading-5">{student.department_name || '-'}</span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="space-y-1">
                                            <div className="flex items-center gap-2 text-gray-600 min-w-0">
                                                <Mail className="h-3.5 w-3.5 text-gray-400 shrink-0" />
                                                <span className="truncate">{student.email}</span>
                                            </div>
                                            {student.phone_number && (
                                                <div className="flex items-center gap-2 text-gray-600">
                                                    <Phone className="h-3.5 w-3.5 text-gray-400 shrink-0" />
                                                    <span>{student.phone_number}</span>
                                                </div>
                                            )}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`inline-flex min-w-[86px] items-center justify-center whitespace-nowrap px-3 py-1 rounded-full text-xs font-semibold leading-none ${student.is_active ? 'bg-blue-100 text-blue-700 border border-blue-200' : 'bg-gray-100 text-gray-600 border border-gray-200'}`}>
                                            {student.is_active ? 'Hoạt động' : 'Đã khóa'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex justify-end gap-2">
                                            <button
                                                onClick={() => openEditModal(student)}
                                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-500 hover:text-blue-600 hover:border-blue-200 hover:bg-blue-50 transition-colors"
                                                title="Chỉnh sửa"
                                            >
                                                <Edit2 className="h-4 w-4" />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(student.id)}
                                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-500 hover:text-red-500 hover:border-red-200 hover:bg-red-50 transition-colors"
                                                title="Xóa"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {filteredStudents.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="px-6 py-12 text-center text-gray-400 italic">Không có dữ liệu phù hợp</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                    </div>

                    <div className="p-4 border-t border-gray-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        <div className="text-sm text-gray-500">
                            Trang <span className="font-medium text-gray-700">{page + 1}</span> - Hiển thị <span className="font-medium text-gray-700">{filteredStudents.length}</span> / {students.length} bản ghi
                        </div>
                        <div className="flex justify-end gap-2">
                            <button
                                disabled={page === 0}
                                onClick={() => setPage(p => Math.max(0, p - 1))}
                                className="inline-flex items-center gap-1 px-3.5 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-lg border border-gray-200 disabled:opacity-50"
                            >
                                <ChevronLeft className="h-4 w-4" /> Trước
                            </button>
                            <button
                                disabled={!hasMore}
                                onClick={() => setPage(p => p + 1)}
                                className="inline-flex items-center gap-1 px-3.5 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg disabled:opacity-50"
                            >
                                Tiếp <ChevronRight className="h-4 w-4" />
                            </button>
                        </div>
                    </div>
                </div >
            )}
        </div >
    );
};

export default Students;
