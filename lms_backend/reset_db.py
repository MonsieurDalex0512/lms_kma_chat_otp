import os
import sys
from pathlib import Path

from dotenv import load_dotenv
from sqlalchemy import create_engine

from app.database import Base
from app.models.user import User, Student, Lecturer
from app.models.academic import Department, Course, Class, Schedule, Enrollment, Grade
from app.models.academic_year import AcademicYear, Semester, AcademicResult
from app.models.cumulative_result import CumulativeResult
from app.models.timetable import Timetable
from app.models.audit_log import AuditLog
from app.models.report import Report
from app.models.tuition import Tuition
from app.models.setting import Setting
from app.models.chat import ChatGroup, ChatMessage, ChatGroupMember


def _force_drop_model_tables_with_cascade(engine) -> None:
    table_names = [table.name for table in Base.metadata.sorted_tables]
    enum_types = ["reportstatus", "reporttype", "userrole"]

    with engine.begin() as conn:
        # Drop children first for readability; CASCADE handles external dependencies.
        for table_name in reversed(table_names):
            conn.exec_driver_sql(f'DROP TABLE IF EXISTS "{table_name}" CASCADE')
        for enum_type in enum_types:
            conn.exec_driver_sql(f'DROP TYPE IF EXISTS "{enum_type}" CASCADE')


def reset_database() -> None:
    try:
        env_path = Path(__file__).resolve().parent / ".env"
        load_dotenv(dotenv_path=env_path)

        database_url = os.getenv("DATABASE_URL")
        if not database_url:
            raise ValueError("DATABASE_URL is missing in .env")

        print("Step 1/4: Loaded environment variables")
        print("Step 2/4: Creating SQLAlchemy engine")
        engine = create_engine(database_url)

        print("Step 3/4: Dropping all existing tables")
        try:
            Base.metadata.drop_all(bind=engine)
        except Exception as drop_error:
            print(f"drop_all failed ({drop_error}); retrying with CASCADE fallback")
            _force_drop_model_tables_with_cascade(engine)
        print("All tables dropped successfully")

        print("Step 4/4: Recreating tables from model metadata")
        Base.metadata.create_all(bind=engine)
        print("All tables created successfully")
        print("Database reset complete")
    except Exception as exc:
        print(f"Database reset failed: {exc}")
        sys.exit(1)


if __name__ == "__main__":
    reset_database()
