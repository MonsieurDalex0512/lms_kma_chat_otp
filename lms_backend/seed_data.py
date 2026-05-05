from datetime import date
import re
import unicodedata

from sqlalchemy.orm import Session

from app.auth.security import get_password_hash
from app.database import SessionLocal
from app.models.academic import Class, Course, Department, Enrollment, Grade
from app.models.academic_year import AcademicResult, AcademicYear, Semester
from app.models.enums import UserRole
from app.models.user import Lecturer, Student, User


DEFAULT_PASSWORD = "123456"
EMAIL_DOMAIN = "actvn.edu.vn"


def slugify_name(full_name: str) -> str:
    normalized = unicodedata.normalize("NFD", full_name)
    no_accents = "".join(ch for ch in normalized if unicodedata.category(ch) != "Mn")
    no_accents = no_accents.replace("đ", "d").replace("Đ", "D").lower()
    return re.sub(r"[^a-z0-9]", "", no_accents)


def get_existing_department(db: Session, preferred_names: list[str], fallback_index: int = 0) -> Department:
    for name in preferred_names:
        obj = db.query(Department).filter(Department.name == name).first()
        if obj:
            return obj
    all_departments = db.query(Department).order_by(Department.id.asc()).all()
    if not all_departments:
        raise ValueError("No departments found. Please create departments first.")
    return all_departments[min(fallback_index, len(all_departments) - 1)]


def get_or_create_course(db: Session, code: str, name: str, credits: int) -> Course:
    obj = db.query(Course).filter(Course.code == code).first()
    if obj:
        return obj
    obj = Course(code=code, name=name, credits=credits)
    db.add(obj)
    db.flush()
    return obj


def get_or_create_user(db: Session, username: str, role: UserRole, full_name: str, email: str) -> User:
    obj = db.query(User).filter(User.username == username).first()
    if obj:
        return obj
    obj = User(
        username=username,
        email=email,
        hashed_password=get_password_hash(DEFAULT_PASSWORD),
        role=role,
        full_name=full_name,
        is_active=True,
    )
    db.add(obj)
    db.flush()
    return obj


def ensure_lecturer_profile(db: Session, user: User, lecturer_code: str, department_id: int) -> Lecturer:
    profile = db.query(Lecturer).filter(Lecturer.user_id == user.id).first()
    if profile:
        return profile
    candidate_code = lecturer_code
    while db.query(Lecturer).filter(Lecturer.lecturer_code == candidate_code).first():
        prefix = "".join(ch for ch in lecturer_code if ch.isalpha()) or "GV"
        number = "".join(ch for ch in candidate_code if ch.isdigit())
        next_number = int(number) + 1 if number else 100
        candidate_code = f"{prefix}{next_number}"
    profile = Lecturer(user_id=user.id, lecturer_code=candidate_code, department_id=department_id)
    db.add(profile)
    db.flush()
    return profile


def ensure_student_profile(db: Session, user: User, student_code: str, department_id: int) -> Student:
    profile = db.query(Student).filter(Student.user_id == user.id).first()
    if profile:
        return profile
    candidate_code = student_code
    while db.query(Student).filter(Student.student_code == candidate_code).first():
        prefix = "".join(ch for ch in student_code if ch.isalpha()) or "SV"
        number = "".join(ch for ch in candidate_code if ch.isdigit())
        next_number = int(number) + 1 if number else 2000
        candidate_code = f"{prefix}{next_number}"
    profile = Student(user_id=user.id, student_code=candidate_code, department_id=department_id)
    db.add(profile)
    db.flush()
    return profile


def get_or_create_academic_year(db: Session, year: str, start_date: date, end_date: date) -> AcademicYear:
    obj = db.query(AcademicYear).filter(AcademicYear.year == year).first()
    if obj:
        return obj
    obj = AcademicYear(year=year, start_date=start_date, end_date=end_date, is_active=True, is_deleted=False)
    db.add(obj)
    db.flush()
    return obj


def get_or_create_semester(
    db: Session,
    code: str,
    name: str,
    academic_year_id: int,
    semester_number: int,
    start_date: date,
    end_date: date,
    is_active: bool,
) -> Semester:
    obj = db.query(Semester).filter(Semester.code == code).first()
    if obj:
        return obj
    obj = Semester(
        code=code,
        name=name,
        academic_year_id=academic_year_id,
        semester_number=semester_number,
        start_date=start_date,
        end_date=end_date,
        is_active=is_active,
        is_deleted=False,
    )
    db.add(obj)
    db.flush()
    return obj


def get_or_create_class(
    db: Session,
    code: str,
    course_id: int,
    lecturer_id: int,
    semester_code: str,
    day_of_week: int,
    start_period: int,
    end_period: int,
    room: str,
) -> Class:
    obj = db.query(Class).filter(Class.code == code).first()
    if obj:
        return obj
    obj = Class(
        code=code,
        course_id=course_id,
        lecturer_id=lecturer_id,
        semester=semester_code,
        max_students=80,
        start_week=1,
        end_week=15,
        day_of_week=day_of_week,
        start_period=start_period,
        end_period=end_period,
        room=room,
    )
    db.add(obj)
    db.flush()
    return obj


def get_or_create_enrollment(db: Session, student_id: int, class_id: int) -> Enrollment:
    obj = db.query(Enrollment).filter(Enrollment.student_id == student_id, Enrollment.class_id == class_id).first()
    if obj:
        return obj
    obj = Enrollment(student_id=student_id, class_id=class_id)
    db.add(obj)
    db.flush()
    return obj


def upsert_grade(db: Session, enrollment_id: int, grade_type: str, score: float, weight: float) -> Grade:
    obj = db.query(Grade).filter(Grade.enrollment_id == enrollment_id, Grade.grade_type == grade_type).first()
    if obj:
        obj.score = score
        obj.weight = weight
        return obj
    obj = Grade(enrollment_id=enrollment_id, grade_type=grade_type, score=score, weight=weight)
    db.add(obj)
    db.flush()
    return obj


def upsert_academic_result(db: Session, student_id: int, semester_id: int, gpa: float) -> AcademicResult:
    obj = db.query(AcademicResult).filter(
        AcademicResult.student_id == student_id, AcademicResult.semester_id == semester_id
    ).first()
    if obj:
        obj.gpa = gpa
        obj.cpa = gpa
        obj.total_credits = 9
        obj.completed_credits = 9 if gpa >= 2.0 else 6
        obj.failed_credits = 0 if gpa >= 2.0 else 3
        obj.cumulative_credits = obj.completed_credits
        return obj
    obj = AcademicResult(
        student_id=student_id,
        semester_id=semester_id,
        gpa=gpa,
        cpa=gpa,
        total_credits=9,
        completed_credits=9 if gpa >= 2.0 else 6,
        failed_credits=0 if gpa >= 2.0 else 3,
        cumulative_credits=9 if gpa >= 2.0 else 6,
    )
    db.add(obj)
    db.flush()
    return obj


def seed() -> None:
    db = SessionLocal()
    try:
        print("Using existing departments...")
        cntt = get_existing_department(db, ["Công Nghệ Thông Tin", "Công nghệ thông tin"], fallback_index=0)
        attt = get_existing_department(db, ["An Toàn Thông Tin", "An toàn thông tin"], fallback_index=1)

        print("Seeding courses...")
        cs101 = get_or_create_course(db, "CS101", "Nhập môn lập trình", 3)
        cs102 = get_or_create_course(db, "CS102", "Cấu trúc dữ liệu và giải thuật", 3)
        cs201 = get_or_create_course(db, "CS201", "Cơ sở dữ liệu", 3)

        print("Seeding academic year and semesters...")
        ay = get_or_create_academic_year(db, "2025-2026", date(2025, 8, 1), date(2026, 6, 30))
        sem1 = get_or_create_semester(
            db,
            code="2025.1",
            name="Học kỳ 1 - 2025-2026",
            academic_year_id=ay.id,
            semester_number=1,
            start_date=date(2025, 9, 1),
            end_date=date(2026, 1, 10),
            is_active=True,
        )
        get_or_create_semester(
            db,
            code="2025.2",
            name="Học kỳ 2 - 2025-2026",
            academic_year_id=ay.id,
            semester_number=2,
            start_date=date(2026, 2, 1),
            end_date=date(2026, 6, 15),
            is_active=False,
        )

        print("Seeding lecturers...")
        lecturer_names = [
            "Hoàng Văn Hải", "Phạm Quỳnh Mai", "Ngô Lê Thành", "Trần Đức Long", "Vũ Minh Châu",
            "Lê Thanh Bình", "Đặng Thu Phương", "Bùi Quốc Anh", "Nguyễn Hải Nam", "Phan Kim Ngân",
        ]
        lecturers = []
        for idx, full_name in enumerate(lecturer_names):
            code = f"GV{100 + idx}"
            username = f"{slugify_name(full_name)}{code}"
            email = f"{username}@{EMAIL_DOMAIN}"
            user = get_or_create_user(db, username, UserRole.LECTURER, full_name, email)
            dept_id = cntt.id if idx % 2 == 0 else attt.id
            lecturers.append(ensure_lecturer_profile(db, user, code, dept_id))

        print("Seeding students...")
        student_names = [
            "Trần Minh Đức", "Nguyễn Thu Hà", "Phạm Hoàng Anh", "Vũ Minh Khôi", "Lê Thanh Trúc",
            "Đỗ Nhật Quang", "Nguyễn Bảo Ngọc", "Trịnh Gia Huy", "Phạm Khánh Linh", "Lương Hải Yến",
            "Bùi Anh Tuấn", "Trần Ngọc Mai", "Ngô Tiến Đạt", "Lê Quỳnh Anh", "Đặng Minh Tâm",
            "Phan Đức Mạnh", "Nguyễn Hoài Thương", "Vũ Hải Đăng", "Đỗ Quỳnh Chi", "Trần Việt Hoàng",
            "Lê Minh Anh", "Nguyễn Tuấn Khang", "Phạm Gia Linh", "Bùi Đức Huy", "Đoàn Thu Trang",
            "Hoàng Khánh Duy", "Nguyễn Ngọc Hân", "Trương Đức Anh", "Lý Phương Thảo", "Hà Minh Quân",
        ]
        students = []
        for idx, full_name in enumerate(student_names):
            code = f"SV{2001 + idx}"
            username = f"{slugify_name(full_name)}{code}"
            email = f"{username}@{EMAIL_DOMAIN}"
            user = get_or_create_user(db, username, UserRole.STUDENT, full_name, email)
            dept_id = cntt.id if idx % 2 == 0 else attt.id
            students.append(ensure_student_profile(db, user, code, dept_id))

        print("Seeding classes...")
        courses = [cs101, cs102, cs201]
        classes = []
        for idx, lecturer in enumerate(lecturers):
            course = courses[idx % len(courses)]
            class_code = f"{course.code}-{idx + 1:02d}"
            day_of_week = 2 + (idx % 5)
            start_period = 1 + (idx % 3) * 3
            end_period = start_period + 2
            room = f"A{1 + (idx % 3)}-{100 + idx}"
            classes.append(
                get_or_create_class(
                    db, class_code, course.id, lecturer.user_id, sem1.code, day_of_week, start_period, end_period, room
                )
            )

        print("Seeding enrollments and grades...")
        student_scores = {student.user_id: [] for student in students}
        for idx, student in enumerate(students):
            chosen_classes = [
                classes[idx % len(classes)],
                classes[(idx + 3) % len(classes)],
                classes[(idx + 6) % len(classes)],
            ]
            for j, class_obj in enumerate(chosen_classes):
                base = 6.0 + ((idx + j) % 8) * 0.35
                midterm = round(min(base + 0.2, 9.8), 1)
                final = round(min(base + 0.5, 9.9), 1)
                assignment = round(min(base + 0.3, 9.7), 1)
                enr = get_or_create_enrollment(db, student.user_id, class_obj.id)
                upsert_grade(db, enr.id, "midterm", midterm, 0.3)
                upsert_grade(db, enr.id, "final", final, 0.5)
                upsert_grade(db, enr.id, "assignment", assignment, 0.2)
                weighted = midterm * 0.3 + final * 0.5 + assignment * 0.2
                student_scores[student.user_id].append(weighted)

        print("Seeding academic results...")
        for student_id, scores in student_scores.items():
            avg10 = sum(scores) / len(scores)
            gpa4 = round(avg10 / 2.5, 2)
            upsert_academic_result(db, student_id, sem1.id, gpa4)

        db.commit()
        print("Seed completed successfully.")
        print("Default password for seeded users: 123456")
    except Exception as exc:
        db.rollback()
        raise exc
    finally:
        db.close()


if __name__ == "__main__":
    seed()
