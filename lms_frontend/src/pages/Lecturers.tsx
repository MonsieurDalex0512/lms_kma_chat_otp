import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Plus, User, Mail, Phone, Trash2, Briefcase, ChevronLeft, ChevronRight } from 'lucide-react';

interface UserData {
    id: number;
    username: string;
    email: string;
    full_name: string;
    phone_number: string;
    is_active: boolean;
    lecturer_code?: string;
    department_name?: string;
}

interface Department {
    id: number;
    name: string;
}

const Lecturers: React.FC = () => {
    const [lecturers, setLecturers] = useState<UserData[]>([]);
    const [departments, setDepartments] = useState<Department[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingUser, setEditingUser] = useState<UserData | null>(null);
    const [formData, setFormData] = useState({
        username: '', email: '', password: '12345678', full_name: '', phone_number: '', lecturer_code: '', department_id: ''
    });
    const [error, setError] = useState('');
    const [page, setPage] = useState(0);
    const [pageSize] = useState(20);
    const [hasMore, setHasMore] = useState(true);

    useEffect(() => {
        fetchLecturers();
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

    const fetchLecturers = async () => {
        setLoading(true);
        try {
            const response = await api.get(`/deans/lecturers?skip=${page * pageSize}&limit=${pageSize}`);
            setLecturers(response.data);
            setHasMore(response.data.length === pageSize);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const normalizeLecturerCode = (code: string) => {
        const compactCode = code.trim().toUpperCase().replace(/\s+/g, '');
        if (!compactCode) return '';
        return compactCode.startsWith('GV') ? compactCode : `GV${compactCode}`;
    };

    const generateCredentials = (fullName: string, lecturerCode: string) => {
        if (!fullName) return;

        const cleanName = fullName.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
            .toLowerCase()
            .replace(/[^a-z0-9\s]/g, '')
            .replace(/\s+/g, '');
        const normalizedCode = normalizeLecturerCode(lecturerCode);
        const usernameWithCode = `${cleanName}${normalizedCode}`;

        setFormData(prev => ({
            ...prev,
            username: usernameWithCode,
            email: `${usernameWithCode}@actvn.edu.vn`
        }));
    };

    const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newName = e.target.value;
        setFormData(prev => ({ ...prev, full_name: newName }));
        if (!editingUser) {
            generateCredentials(newName, formData.lecturer_code);
        }
    };

    const handleLecturerCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newCode = e.target.value;
        setFormData(prev => ({ ...prev, lecturer_code: newCode }));
        if (!editingUser) {
            generateCredentials(formData.full_name, newCode);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (editingUser) {
                await api.put(`/deans/lecturers/${editingUser.id}`, { ...formData });
            } else {
                await api.post('/deans/lecturers', { ...formData, role: 'lecturer' });
            }
            setShowModal(false);
            resetForm();
            fetchLecturers();
        } catch (err) {
            setError('Không thể lưu thông tin giảng viên');
        }
    };

    const resetForm = () => {
        setFormData({ username: '', email: '', password: '12345678', full_name: '', phone_number: '', lecturer_code: '', department_id: '' });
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
            lecturer_code: user.lecturer_code || '',
            department_id: ''
        });
        setShowModal(true);
    };

    const handleDelete = async (id: number) => {
        if (!window.confirm("Bạn có chắc chắn muốn xóa?")) return;
        try {
            await api.delete(`/deans/lecturers/${id}`);
            fetchLecturers();
        } catch (err) {
            alert("Không thể xóa giảng viên này");
        }
    }

    return (
        <div className="space-y-6 animate-in fade-in duration-500 pb-10">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">Quản Lý Giảng Viên</h2>
                    <p className="text-gray-500 text-sm">Danh sách giảng viên trong khoa</p>
                </div>
                <button
                    onClick={() => { resetForm(); setShowModal(true); }}
                    className="bg-blue-600 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 hover:bg-blue-700 shadow-lg shadow-blue-500/20 transition-all active:scale-95 font-medium"
                >
                    <Plus className="h-5 w-5" /> Thêm Giảng Viên
                </button>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-white px-5 py-4 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">Tổng quan giảng viên</p>
                    </div>
                    <div className="rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-700">
                        Tổng số giảng viên: <span className="font-semibold text-gray-900">{lecturers.length}</span>
                    </div>
                </div>
            </div>

            {showModal && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white p-8 rounded-2xl w-full max-w-md shadow-2xl animate-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-bold text-gray-900">{editingUser ? 'Cập Nhật Giảng Viên' : 'Thêm Giảng Viên Mới'}</h3>
                            <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">✕</button>
                        </div>

                        {error && <p className="bg-red-50 text-red-600 p-3 rounded-lg text-sm mb-4 border border-red-100">{error}</p>}

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">Họ và tên</label>
                                <input
                                    className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                                    value={formData.full_name}
                                    onChange={handleNameChange}
                                    placeholder="Nhập họ và tên..."
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">Mã giảng viên</label>
                                <input
                                    className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                                    value={formData.lecturer_code}
                                    onChange={handleLecturerCodeChange}
                                    placeholder="VD: GV100 hoặc 100"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">Tên đăng nhập</label>
                                    <input
                                        className="w-full border border-gray-200 p-3 rounded-xl bg-gray-50 text-gray-500 cursor-not-allowed"
                                        value={formData.username}
                                        readOnly
                                        disabled={!!editingUser}
                                        onChange={e => setFormData({ ...formData, username: e.target.value })}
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
                    <table className="w-full min-w-[920px] text-left text-sm text-gray-600">
                        <thead className="bg-gray-50 text-gray-700 font-semibold uppercase text-xs tracking-wide border-b border-gray-200">
                            <tr>
                                <th className="w-[300px] px-6 py-3.5">Giảng Viên</th>
                                <th className="w-[190px] px-6 py-3.5">Khoa/Viện</th>
                                <th className="px-6 py-3.5">Liên Hệ</th>
                                <th className="w-[130px] px-6 py-3.5">Trạng Thái</th>
                                <th className="w-[130px] px-6 py-3.5 text-right">Thao Tác</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {lecturers.map((lecturer, index) => (
                                <tr key={lecturer.id} className={`transition-colors group hover:bg-blue-50/40 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50/40'}`}>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-4">
                                            <div className="bg-blue-50 p-2.5 rounded-xl shadow-sm border border-blue-100">
                                                <User className="h-5 w-5 text-blue-600" />
                                            </div>
                                            <div className="min-w-0">
                                                <div className="font-semibold text-gray-900 text-[15px] leading-5 truncate">{lecturer.full_name || 'Chưa cập nhật tên'}</div>
                                                <div className="text-xs text-gray-500 mt-1 truncate">@{lecturer.username}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="text-sm text-gray-600">{lecturer.department_name || '-'}</span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="space-y-1">
                                            <div className="flex items-center gap-2 text-gray-600 min-w-0">
                                                <Mail className="h-3.5 w-3.5 text-gray-400 shrink-0" />
                                                <span className="truncate">{lecturer.email}</span>
                                            </div>
                                            {lecturer.phone_number && (
                                                <div className="flex items-center gap-2 text-gray-600">
                                                    <Phone className="h-3.5 w-3.5 text-gray-400 shrink-0" />
                                                    <span>{lecturer.phone_number}</span>
                                                </div>
                                            )}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`inline-flex min-w-[86px] items-center justify-center whitespace-nowrap px-3 py-1 rounded-full text-xs font-semibold leading-none ${lecturer.is_active ? 'bg-blue-100 text-blue-700 border border-blue-200' : 'bg-gray-100 text-gray-600 border border-gray-200'}`}>
                                            {lecturer.is_active ? 'Hoạt động' : 'Đã khóa'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex justify-end gap-2">
                                            <button
                                                onClick={() => openEditModal(lecturer)}
                                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-500 hover:text-blue-600 hover:border-blue-200 hover:bg-blue-50 transition-colors"
                                                title="Chỉnh sửa"
                                            >
                                                <Briefcase className="h-4 w-4" />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(lecturer.id)}
                                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-500 hover:text-red-500 hover:border-red-200 hover:bg-red-50 transition-colors"
                                                title="Xóa"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {lecturers.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="px-6 py-12 text-center text-gray-400 italic">Chưa có giảng viên nào</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                    </div>

                    <div className="p-4 border-t border-gray-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        <div className="text-sm text-gray-500">
                            Trang <span className="font-medium text-gray-700">{page + 1}</span> - Hiển thị <span className="font-medium text-gray-700">{lecturers.length}</span> bản ghi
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
                </div>
            )}
        </div>
    );
};

export default Lecturers;
