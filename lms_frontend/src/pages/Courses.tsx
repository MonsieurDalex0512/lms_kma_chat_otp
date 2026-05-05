import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Plus, Trash2, BookOpen, Edit2 } from 'lucide-react';

interface Course {
    id: number;
    code: string;
    name: string;
    credits: number;
}

const Courses: React.FC = () => {
    const [courses, setCourses] = useState<Course[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingCourse, setEditingCourse] = useState<Course | null>(null);
    const [formData, setFormData] = useState({ code: '', name: '', credits: 3 });
    const [error, setError] = useState('');

    useEffect(() => {
        fetchCourses();
    }, []);

    const fetchCourses = async () => {
        try {
            const response = await api.get('/deans/courses');
            setCourses(response.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (editingCourse) {
                await api.put(`/deans/courses/${editingCourse.id}`, formData);
            } else {
                await api.post('/deans/courses', formData);
            }
            setShowModal(false);
            resetForm();
            fetchCourses();
        } catch (err) {
            setError('Mã học phần đã tồn tại hoặc có lỗi xảy ra.');
        }
    };

    const resetForm = () => {
        setFormData({ code: '', name: '', credits: 3 });
        setEditingCourse(null);
        setError('');
    };

    const openEditModal = (course: Course) => {
        setEditingCourse(course);
        setFormData({
            code: course.code,
            name: course.name,
            credits: course.credits
        });
        setShowModal(true);
    };

    const handleDelete = async (id: number) => {
        if (!window.confirm("Bạn có chắc chắn muốn xóa?")) return;
        try {
            await api.delete(`/deans/courses/${id}`);
            fetchCourses();
        } catch (err) {
            alert("Không thể xóa học phần này vì đã có lớp học hoặc dữ liệu liên quan.");
        }
    }

    return (
        <div className="space-y-6 animate-in fade-in duration-500 pb-8">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">Quản Lý Học Phần</h2>
                    <p className="text-gray-500 text-sm">Danh sách các môn học trong chương trình</p>
                </div>
                <button
                    onClick={() => { resetForm(); setShowModal(true); }}
                    className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-white shadow-lg shadow-blue-500/20 transition-all hover:bg-blue-700 active:scale-95 font-medium"
                >
                    <Plus className="h-5 w-5" /> Thêm Học Phần
                </button>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-white px-5 py-4 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">Tổng quan học phần</p>
                    </div>
                    <div className="rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-700">
                        Tổng số học phần: <span className="font-semibold text-gray-900">{courses.length}</span>
                    </div>
                </div>
            </div>

            {showModal && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white p-7 rounded-2xl w-full max-w-md shadow-2xl animate-in zoom-in-95 duration-200 border border-gray-100">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-bold text-gray-900">{editingCourse ? 'Cập Nhật Học Phần' : 'Thêm Học Phần Mới'}</h3>
                            <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">✕</button>
                        </div>

                        {error && <p className="bg-red-50 text-red-600 p-3 rounded-lg text-sm mb-4 border border-red-100">{error}</p>}

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">Mã Học Phần</label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <BookOpen className="h-5 w-5 text-gray-400" />
                                    </div>
                                    <input
                                        className="w-full rounded-xl border border-gray-200 bg-white p-3 pl-10 outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                                        value={formData.code}
                                        onChange={e => setFormData({ ...formData, code: e.target.value })}
                                        placeholder="VD: IT3040"
                                        required
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">Tên Học Phần</label>
                                <input
                                    className="w-full rounded-xl border border-gray-200 bg-white p-3 outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">Số Tín Chỉ</label>
                                <input
                                    type="number"
                                    className="w-full rounded-xl border border-gray-200 bg-white p-3 outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                                    value={formData.credits}
                                    onChange={e => setFormData({ ...formData, credits: parseInt(e.target.value) })}
                                    required
                                />
                            </div>

                            <div className="flex justify-end gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="rounded-xl px-5 py-2.5 font-medium text-gray-600 transition-colors hover:bg-gray-100"
                                >
                                    Hủy
                                </button>
                                <button
                                    type="submit"
                                    className="rounded-xl bg-blue-600 px-5 py-2.5 font-medium text-white shadow-lg shadow-blue-500/30 transition-all hover:bg-blue-700"
                                >
                                    {editingCourse ? 'Cập Nhật' : 'Tạo Mới'}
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
                    <table className="w-full min-w-[720px] text-left text-sm text-gray-600">
                        <thead className="bg-gray-50 text-gray-700 font-semibold uppercase text-xs tracking-wide border-b border-gray-200">
                            <tr>
                                <th className="w-[160px] px-6 py-3.5">Mã HP</th>
                                <th className="px-6 py-3.5">Tên Học Phần</th>
                                <th className="w-[140px] px-6 py-3.5 text-center">Tín Chỉ</th>
                                <th className="w-[140px] px-6 py-3.5 text-right">Thao Tác</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {courses.map((course, index) => (
                                <tr key={course.id} className={`transition-colors group hover:bg-blue-50/40 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50/40'}`}>
                                    <td className="px-6 py-4">
                                        <span className="inline-flex rounded-lg bg-blue-50 px-2.5 py-1 text-sm font-semibold text-blue-700 border border-blue-100">
                                            {course.code}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 font-medium text-gray-900">{course.name}</td>
                                    <td className="px-6 py-4 text-center">
                                        <span className="inline-flex min-w-10 items-center justify-center rounded-lg border border-gray-200 bg-gray-50 px-2.5 py-1 text-xs font-semibold text-gray-700">
                                            {course.credits}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex justify-end gap-2">
                                            <button
                                                onClick={() => openEditModal(course)}
                                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition-colors hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600"
                                                title="Chỉnh sửa"
                                            >
                                                <Edit2 className="h-4 w-4" />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(course.id)}
                                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-500"
                                                title="Xóa"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {courses.length === 0 && (
                                <tr>
                                    <td colSpan={4} className="px-6 py-12 text-center text-gray-400 italic">Chưa có học phần nào</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Courses;
