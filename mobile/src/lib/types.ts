export type Bucket = { id: number; name: string; grade_level: string }

export type Session = {
  token: string
  user: { id: number; username: string; email: string; full_name: string }
  account_type?: "member" | "parent" | "none"
  membership: { id: number; role: string; role_display: string } | null
  school: { id: number; name: string } | null
  buckets: Bucket[]
}

export type Notice = {
  id: number
  kind: string
  title: string
  body: string
  link_path: string
  is_read: boolean
  created_at: string
}

export type Mastery = { bucket_id: number; bucket_name: string; score: number; tests_taken: number }

export type Summary = {
  streak: { current_streak: number; longest_streak: number; weekly_count: number }
  mastery: Mastery[]
  unread_notifications: number
  nudges: Notice[]
  open_micro_quizzes: { id: number; title: string; bucket_name: string }[]
}

export type LearnerStats = { total_xp: number; lessons_done: number; badges: number; current_streak: number }

export type LessonRow = {
  id: number
  order: number
  title: string
  xp: number
  question_count: number
  unlocked: boolean
  done: boolean
  correct: number | null
  total: number | null
  xp_earned: number
}

export type Course = {
  id: number
  title: string
  description: string
  bucket: { id: number; name: string }
  kind: "course" | "prep_kit"
  days_to_exam: number | null
  show_leaderboard: boolean
  lesson_count: number
  lessons_done?: number
  xp_earned?: number
  completed?: boolean
  lessons?: LessonRow[]
}

export type Lesson = {
  id: number
  order: number
  title: string
  explanation: string
  key_points: string[]
  sources: { filename: string; page_start: number | null }[]
  xp: number
  questions: { id: number; prompt: string; options: string[] }[]
  cards: { id: number; front: string; back: string }[]
}

export type QType = "mcq" | "multi" | "brief"
export type Answer = number | number[] | string
export type Answers = Record<string, Answer>

export type TestRow = {
  id: number
  title: string
  status: "published" | "closed"
  bucket_name: string
  question_count: number
  duration_minutes: number
  max_score: number
  my_status: "not_started" | "in_progress" | "submitted"
  my_results_released: boolean
  my_percent: number | null
  my_score: number | null
  my_max_score: number | null
}

export type Question = { id: number; order: number; qtype: QType; prompt: string; options: string[]; marks: number }

export type ReviewItem = {
  question_id: number
  order: number
  qtype: QType
  prompt: string
  options: string[]
  marks: number
  selected_indices: number[]
  correct_indices: number[]
  is_correct: boolean | null
  student_answer?: string
  model_answer?: string
  earned_marks?: number | null
  provisional_marks?: number | null
  ai_feedback?: string
  teacher_feedback?: string
  confirmed?: boolean
}

export type Attempt = {
  ends_at: string | null
  submitted_at: string | null
  score: number | null
  max_score: number | null
  percent: number | null
  brief_pending_count: number | null
  answers: Answers
  review: ReviewItem[] | null
  awaiting_teacher_review: boolean
}

export type TestDetail = {
  id: number
  title: string
  status: "published" | "closed"
  bucket_name: string
  question_count: number
  duration_minutes: number
  max_score: number
  questions: Question[]
  my_attempt: Attempt | null
}

export type Submission = {
  id: number
  text_answer: string
  files: { id: number; name: string; url: string }[]
  is_late: boolean
  submitted_at: string
  released: boolean
  ai_status: string
  ai_score: number | null
  ai_feedback: string
  teacher_score: number | null
  teacher_feedback: string
  max_marks: number
}

export type HomeworkStatus = "pending" | "overdue" | "submitted" | "returned"

export type Homework = {
  id: number
  bucket_name: string
  title: string
  instructions: string
  due_at: string | null
  is_overdue: boolean
  max_marks: number
  allow_late: boolean
  status: "published" | "closed"
  attachment_url: string | null
  attachment_name: string
  created_by_name: string
  my_status: HomeworkStatus
  my_submission?: Submission | null
}

export type Deck = {
  id: number
  bucket_name: string
  title: string
  visibility: "bucket" | "private"
  card_count: number
  can_edit: boolean
  progress: { total: number; seen: number; learned: number; to_study: number } | null
}

export type StudyCard = { id: number; deck_title: string; front: string; back: string; state: "new" | "review" }

export type Quiz = {
  id: number
  title: string
  bucket_name: string
  questions: { id: number; prompt: string; options: string[]; correct_index?: number }[]
  my_attempt: { score: number; max_score: number; answers: Record<string, number> } | null
}

export type Lecture = {
  id: number
  title: string
  description: string
  status: "scheduled" | "live" | "ended" | "cancelled"
  bucket_id: number
  bucket_name: string
  starts_at: string
  ends_at: string
  teams_join_url: string
  notes?: { id: number; original_filename: string; page_count: number | null }[]
  attendance?: { status: string } | null
}

export type Doubt = {
  id: number
  bucket_name: string
  question: string
  student_note: string
  status: "open" | "answered" | "closed"
  answer: string
  answered_by_name: string
  created_at: string
}

export type Page<T> = { count: number; next_offset: number | null; results: T[] }

export type TopicRow = {
  topic_id: number
  topic_name: string
  accuracy: number | null
  items: number
  status: "weak" | "developing" | "strong" | "not_enough_data"
}

export type TopicReport = { topics: TopicRow[]; weak_topics: TopicRow[]; summary: string | null }

export type Attendance = {
  total: number
  attended: number
  percent: number | null
  recent: { lecture_id: number; lecture_title: string; bucket_name: string; starts_at: string; status: string }[]
}

export type AskSource = { index?: number; document_id?: number; document_filename?: string; page_ref?: string }

export type ChatMessage = {
  role: "user" | "assistant"
  content: string
  sources?: AskSource[]
  suggestions?: string[]
  message_id?: number | null
  doubt_id?: number | null
}

export type ChatSession = {
  id: number
  bucket: number
  bucket_name?: string
  title: string
  updated_at: string
  messages?: (ChatMessage & { id: number })[]
}
