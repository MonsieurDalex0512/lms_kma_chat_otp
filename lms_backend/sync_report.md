# Backend Synchronization Report

## Scope Reviewed

- `app/models/*`
- `app/schemas/*`
- `app/routers/*`
- `app/services/*`
- `app/core/config.py`
- `app/main.py`
- `app/database.py`

## Step 1 Analysis

### 1) Models inventory (tables, columns, constraints, indexes, relationships)

#### `users`
- Columns:
  - `id`: `Integer`, PK, index
  - `username`: `String`, unique, index, not null
  - `email`: `String`, unique, index, not null
  - `hashed_password`: `String`, not null
  - `role`: `Enum(UserRole)`, not null
  - `full_name`: `String`, nullable
  - `phone_number`: `String`, nullable
  - `is_active`: `Boolean`, default `True`
  - `created_at`: `DateTime(timezone=True)`, server default `now()`
- Relationships:
  - one-to-one `student` (`students.user_id`)
  - one-to-one `lecturer` (`lecturers.user_id`)

#### `students`
- Columns:
  - `user_id`: `Integer`, PK, FK -> `users.id`
  - `student_code`: `String`, unique, index, not null
  - `department_id`: `Integer`, FK -> `departments.id`
- Relationships:
  - `user`, `department`, `enrollments`, `academic_results`, `cumulative_result` (one-to-one), `tuitions`

#### `lecturers`
- Columns:
  - `user_id`: `Integer`, PK, FK -> `users.id`
  - `lecturer_code`: `String`, unique, index, not null
  - `department_id`: `Integer`, FK -> `departments.id`
- Relationships:
  - `user`, `department`, `classes`

#### `departments`
- Columns:
  - `id`: `Integer`, PK, index
  - `name`: `String`, unique, index, not null
  - `description`: `String`
- Relationships:
  - `students`, `lecturers`

#### `courses`
- Columns:
  - `id`: `Integer`, PK, index
  - `code`: `String`, unique, index, not null
  - `name`: `String`, not null
  - `credits`: `Integer`, not null
- Relationships:
  - `classes`

#### `classes`
- Columns:
  - `id`: `Integer`, PK, index
  - `code`: `String`, unique, index, not null
  - `course_id`: `Integer`, FK -> `courses.id`
  - `lecturer_id`: `Integer`, FK -> `lecturers.user_id`
  - `semester`: `String`
  - `max_students`: `Integer`, default `50`
  - `start_week`: `Integer`
  - `end_week`: `Integer`
  - `day_of_week`: `Integer`
  - `start_period`: `Integer`
  - `end_period`: `Integer`
  - `room`: `String`, nullable
- Relationships:
  - `course`, `lecturer`, `enrollments`, `schedules`, `timetables`

#### `schedules`
- Columns:
  - `id`: `Integer`, PK, index
  - `class_id`: `Integer`, FK -> `classes.id`
  - `day_of_week`: `String`
  - `start_time`: `Time`
  - `end_time`: `Time`
  - `room`: `String`
- Relationships:
  - `class_`

#### `enrollments`
- Columns:
  - `id`: `Integer`, PK, index
  - `student_id`: `Integer`, FK -> `students.user_id`
  - `class_id`: `Integer`, FK -> `classes.id`
- Relationships:
  - `student`, `class_`, `grades`

#### `grades`
- Columns:
  - `id`: `Integer`, PK, index
  - `enrollment_id`: `Integer`, FK -> `enrollments.id`
  - `grade_type`: `String`
  - `score`: `Float`
  - `weight`: `Float`, default `1.0`
- Relationships:
  - `enrollment`

#### `academic_years`
- Columns:
  - `id`: `Integer`, PK, index
  - `year`: `String`, unique, index, not null
  - `start_date`: `Date`, not null
  - `end_date`: `Date`, not null
  - `is_active`: `Boolean`, default `True`
  - `is_deleted`: `Boolean`, default `False`
- Relationships:
  - `semesters` (cascade delete-orphan)

#### `semesters`
- Columns:
  - `id`: `Integer`, PK, index
  - `code`: `String`, unique, index, not null
  - `name`: `String`, not null
  - `academic_year_id`: `Integer`, FK -> `academic_years.id`, not null
  - `semester_number`: `Integer`, not null
  - `start_date`: `Date`, not null
  - `end_date`: `Date`, not null
  - `is_active`: `Boolean`, default `False`
  - `is_deleted`: `Boolean`, default `False`
- Relationships:
  - `academic_year`, `academic_results`

#### `academic_results`
- Columns:
  - `id`: `Integer`, PK, index
  - `student_id`: `Integer`, FK -> `students.user_id`, not null
  - `semester_id`: `Integer`, FK -> `semesters.id`, not null
  - `gpa`: `Float`, default `0.0`
  - `cpa`: `Float`, default `0.0`
  - `total_credits`: `Integer`, default `0`
  - `completed_credits`: `Integer`, default `0`
  - `failed_credits`: `Integer`, default `0`
  - `cumulative_credits`: `Integer`, default `0`
  - `calculated_at`: `DateTime(timezone=True)`, server default `now()`, `onupdate=now()`
- Relationships:
  - `student`, `semester`

#### `cumulative_results`
- Columns:
  - `id`: `Integer`, PK, index
  - `student_id`: `Integer`, FK -> `students.user_id`, not null, unique
  - `cpa`: `Float`, default `0.0`
  - `total_registered_credits`: `Integer`, default `0`
  - `total_completed_credits`: `Integer`, default `0`
  - `total_failed_credits`: `Integer`, default `0`
  - `updated_at`: `DateTime(timezone=True)`, server default `now()`, `onupdate=now()`
- Relationships:
  - `student`

#### `tuitions`
- Columns:
  - `id`: `Integer`, PK, index
  - `student_id`: `Integer`, FK -> `students.user_id`, not null
  - `semester`: `String`, not null
  - `total_amount`: `Integer`, default `0`
  - `paid_amount`: `Integer`, default `0`
  - `status`: `String`, default `"PENDING"`
- Relationships:
  - `student`

#### `reports`
- Columns:
  - `id`: `Integer`, PK, index
  - `student_id`: `Integer`, FK -> `students.user_id`, not null
  - `title`: `String(255)`, not null
  - `description`: `Text`, not null
  - `report_type`: `Enum(ReportType)`, not null, default `OTHER`
  - `status`: `Enum(ReportStatus)`, not null, default `PENDING`
  - `dean_response`: `Text`, nullable
  - `created_at`: `DateTime(timezone=True)`, server default `now()`
  - `updated_at`: `DateTime(timezone=True)`, server default `now()`, `onupdate=now()`
  - `resolved_at`: `DateTime(timezone=True)`, nullable
  - `resolved_by`: `Integer`, FK -> `users.id`, nullable
- Relationships:
  - `student` (`foreign_keys=[student_id]`)
  - `resolved_by_user` (`foreign_keys=[resolved_by]`)

#### `chat_groups`
- Columns:
  - `id`: `Integer`, PK, index
  - `name`: `String`, not null
  - `class_id`: `Integer`, FK -> `classes.id`, not null
  - `created_by`: `Integer`, FK -> `users.id`, not null
  - `created_at`: `DateTime(timezone=True)`, server default `now()`
- Relationships:
  - `class_`, `creator`, `messages`, `members`

#### `chat_messages`
- Columns:
  - `id`: `Integer`, PK, index
  - `group_id`: `Integer`, FK -> `chat_groups.id`, not null
  - `sender_id`: `Integer`, FK -> `users.id`, not null
  - `encrypted_content`: `Text`, not null
  - `timestamp`: `DateTime(timezone=True)`, server default `now()`, index
- Relationships:
  - `group`, `sender`

#### `chat_group_members`
- Columns:
  - `id`: `Integer`, PK, index
  - `group_id`: `Integer`, FK -> `chat_groups.id`, not null
  - `user_id`: `Integer`, FK -> `users.id`, not null
  - `joined_at`: `DateTime(timezone=True)`, server default `now()`
- Relationships:
  - `group`, `user`

#### `timetables`
- Columns:
  - `id`: `Integer`, PK, index
  - `class_id`: `Integer`, FK -> `classes.id`
  - `date`: `Date`, not null
  - `start_period`: `Integer`
  - `end_period`: `Integer`
  - `room`: `String`
  - `is_makeup`: `Boolean`, default `False`
  - `note`: `String`, nullable
- Relationships:
  - `class_`

#### `settings`
- Columns:
  - `key`: `String`, PK, index
  - `value`: `String`, not null

#### `audit_logs`
- Columns:
  - `id`: `Integer`, PK, index
  - `user_id`: `Integer`, FK -> `users.id`
  - `action`: `String`, not null
  - `details`: `Text`, nullable
  - `timestamp`: `DateTime(timezone=True)`, server default `now()`
- Relationships:
  - `user`

### 2) Enums used across models

- `UserRole` (`app.models.enums`)
  - `STUDENT`, `LECTURER`, `DEAN`
- `ReportType` (`app.models.report`)
  - `ACADEMIC`, `ADMINISTRATIVE`, `TECHNICAL`, `OTHER`
- `ReportStatus` (`app.models.report`)
  - `PENDING`, `PROCESSING`, `RESOLVED`, `REJECTED`

### 3) Table dependency order

- Root/no FK dependencies:
  - `departments`, `courses`, `users`, `academic_years`, `settings`
- Depends on root:
  - `students` -> `users`, `departments`
  - `lecturers` -> `users`, `departments`
  - `semesters` -> `academic_years`
- Mid-level:
  - `classes` -> `courses`, `lecturers`
  - `reports` -> `students`, `users`
  - `audit_logs` -> `users`
  - `tuitions` -> `students`
  - `cumulative_results` -> `students`
  - `academic_results` -> `students`, `semesters`
  - `chat_groups` -> `classes`, `users`
- Deep-level:
  - `enrollments` -> `students`, `classes`
  - `schedules` -> `classes`
  - `timetables` -> `classes`
  - `chat_group_members` -> `chat_groups`, `users`
  - `chat_messages` -> `chat_groups`, `users`
  - `grades` -> `enrollments`

### 4) Mismatch findings (models ↔ schemas ↔ routers ↔ services)

- `schemas/report.py`: `report_type` and `status` were typed as `str` while model uses enums.
- `routers/reports.py`: query param `status` typed as `str`, while service/model compare against enum values.
- `services/report_service.py`:
  - `get_all_reports` accepted `Optional[str]` instead of enum type.
  - `update_report` compared enum field against string values (`.value`) instead of enum members.

## Step 3/4 Synchronization fixes applied

- Updated `schemas/report.py`:
  - `ReportCreate.report_type` -> `ReportType`
  - `ReportUpdate.status` -> `Optional[ReportStatus]`
  - `ReportResponse.report_type/status` -> enum types
- Updated `routers/reports.py`:
  - `status` query parameter -> `Optional[ReportStatus]`
- Updated `services/report_service.py`:
  - typed `create_report(..., report_type: ReportType, ...)`
  - typed `get_all_reports(status_filter: Optional[ReportStatus], ...)`
  - typed `update_report(status: Optional[ReportStatus], ...)`
  - fixed resolved-state comparison to enum members
- Updated `services/dean_service.py`:
  - fixed student query filter from string literal role (`"STUDENT"`) to enum (`UserRole.STUDENT`)
- Updated `routers/chat.py`:
  - replaced role checks using literal `"lecturer"` with enum check (`UserRole.LECTURER`)
- Updated `routers/tuitions.py`:
  - normalized `UserRole` import source to `app.models.enums`

## Deliverables created

- `reset_db.sql`
- `reset_db.py`
- `sync_report.md`
- Fixed files:
  - `app/schemas/report.py`
  - `app/routers/reports.py`
  - `app/services/report_service.py`
  - `app/services/dean_service.py`
  - `app/routers/chat.py`
  - `app/routers/tuitions.py`

## Final confirmation

- Models were treated as source of truth.
- No model file was modified.
- Reset scripts recreate PostgreSQL schema to match model metadata (tables, FK links, enums, constraints, and indexed fields declared in models).
- Request flow for reports is now type-aligned end-to-end:
  - HTTP request -> router -> service -> model -> database.
