-- Esquema PostgreSQL (compatible con Supabase). Mapea 1:1 a src/types/index.ts

create type user_role as enum ('student', 'teacher', 'director');
create type attendance_status as enum ('present', 'absent', 'excused');

create table users (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  email         text not null unique,
  password_hash text not null,
  role          user_role not null,
  created_at    timestamptz not null default now()
);

create table courses (
  id   uuid primary key default gen_random_uuid(),
  name text not null unique              -- "9A", "10B"
);

create table enrollments (               -- estudiante <-> curso
  course_id  uuid references courses(id) on delete cascade,
  student_id uuid references users(id)   on delete cascade,
  primary key (course_id, student_id)
);

create table subjects (
  id   uuid primary key default gen_random_uuid(),
  name text not null unique
);

create table teaching_assignments (      -- profesor + asignatura + curso
  id         uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references users(id),
  subject_id uuid not null references subjects(id),
  course_id  uuid not null references courses(id),
  unique (subject_id, course_id)         -- una asignatura por curso tiene un solo profesor
);

create table schedule_slots (
  id         uuid primary key default gen_random_uuid(),
  course_id  uuid not null references courses(id),
  subject_id uuid not null references subjects(id),
  weekday    smallint not null check (weekday between 1 and 5),
  start_time time not null,
  end_time   time not null check (end_time > start_time)
);

create table activities (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  description text not null default '',
  due_date    date not null,
  course_id   uuid not null references courses(id),
  subject_id  uuid not null references subjects(id),
  teacher_id  uuid not null references users(id),
  created_at  timestamptz not null default now()
);

create table submissions (
  id           uuid primary key default gen_random_uuid(),
  activity_id  uuid not null references activities(id) on delete cascade,
  student_id   uuid not null references users(id),
  file_url     text,                     -- objeto en storage (S3/Supabase Storage)
  submitted_at timestamptz not null default now(),
  grade        numeric(3,1) check (grade between 0 and 5),
  feedback     text,
  unique (activity_id, student_id)
);

create table attendance (
  id         uuid primary key default gen_random_uuid(),
  course_id  uuid not null references courses(id),
  student_id uuid not null references users(id),
  date       date not null,
  status     attendance_status not null,
  unique (student_id, date, course_id)
);

create table news (
  id           uuid primary key default gen_random_uuid(),
  title        text not null,
  body         text not null,
  author_id    uuid not null references users(id),
  published_at timestamptz not null default now()
);

create index on activities (course_id, due_date);
create index on attendance (course_id, date);
create index on news (published_at desc);
