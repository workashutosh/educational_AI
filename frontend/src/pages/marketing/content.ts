import {
  Award,
  BarChart3,
  BookOpen,
  Building2,
  Calculator,
  ClipboardCheck,
  FileText,
  FlaskConical,
  GraduationCap,
  HelpCircle,
  Landmark,
  Layers,
  Library,
  MessageSquareText,
  NotebookPen,
  Presentation,
  School,
  Stethoscope,
  Trophy,
  UserRound,
  Users,
  Video,
  type LucideIcon,
} from "lucide-react"

export type PublicPlan = {
  code: string
  name: string
  price_inr_monthly: number
  max_buckets: number
  max_users: number
  max_managers: number
  bucket_quota_bytes: number
  monthly_ai_tokens: number
  features: string[]
  is_paid: boolean
}

export type Shot = { src: string; w: number; h: number; alt: string; kind: "desk" | "phone" }

export const SHOTS = {
  chat: { src: "/landing/desk-chat.webp", w: 1400, h: 1113, alt: "ClassKit answering a Class 12 calculus question with page citations", kind: "desk" },
  chatDetail: { src: "/landing/chat-detail.webp", w: 1000, h: 1281, alt: "A cited ClassKit answer with written-out maths", kind: "desk" },
  editor: { src: "/landing/desk-editor.webp", w: 1400, h: 908, alt: "Teacher view of a three-lesson course with settings", kind: "desk" },
  test: { src: "/landing/desk-test.webp", w: 1400, h: 1113, alt: "A 40-question maths mock test with marked answers", kind: "desk" },
  quiz: { src: "/landing/phone-quiz.webp", w: 640, h: 1385, alt: "A lesson quiz on a phone with the correct answer explained", kind: "phone" },
  path: { src: "/landing/phone-path.webp", w: 640, h: 1385, alt: "A student's exam revision course with a countdown", kind: "phone" },
  learn: { src: "/landing/phone-learn.webp", w: 640, h: 1385, alt: "A short lesson explanation on a phone", kind: "phone" },
} satisfies Record<string, Shot>

export type Feature = {
  slug: string
  name: string
  icon: LucideIcon
  menu: string
  title: string
  intro: string
  shot?: Shot
  phones?: Shot[]
  steps: [string, string][]
  points: [string, string][]
  plan: string
  related: string[]
}

export const FEATURES: Feature[] = [
  {
    slug: "courses",
    name: "Courses & prep kits",
    icon: GraduationCap,
    menu: "Short courses drafted from your notes",
    title: "Turn a chapter into a short course in seconds",
    intro: "Choose the notes and say what to cover. ClassKit drafts three to twelve short lessons, each with an explanation, quick questions and revision cards. Teachers edit everything, then publish to the class.",
    shot: SHOTS.editor,
    phones: [SHOTS.path, SHOTS.quiz],
    steps: [
      ["Pick the notes", "Choose a subject and describe the chapter or exam focus. Leave it blank to cover the main ideas."],
      ["Review the draft", "Lessons arrive in about twelve seconds. Edit any explanation, question, option or flashcard."],
      ["Publish to students", "Students work through the lessons on any device. You see who has finished and their scores."],
    ],
    points: [
      ["Exam prep kits", "A revision-focused course with exam-style questions and a countdown to the exam date."],
      ["Step by step or open", "Lock lessons so each unlocks the next, or leave them open for revision."],
      ["Playful or minimal", "XP, streaks and badges for younger students, or a calm look for senior classes."],
      ["Class leaderboard", "Optional. Students see ranks without other students' names."],
      ["Lessons never repeat", "Each lesson knows what earlier lessons taught, so examples and questions stay fresh."],
      ["Sources shown", "Every lesson lists the notes and pages it was written from."],
    ],
    plan: "Included in every plan",
    related: ["ai-tutor", "mock-tests", "flashcards"],
  },
  {
    slug: "ai-tutor",
    name: "AI tutor",
    icon: MessageSquareText,
    menu: "Answers from your notes, with page citations",
    title: "A tutor that answers only from what you taught",
    intro: "Students ask questions in their own words and language, at any hour. Every answer comes from the school's notes, shows the file and pages it used, and writes maths out properly.",
    shot: SHOTS.chat,
    steps: [
      ["Upload notes once", "PDF, Word, PowerPoint or scanned pages, organised by subject."],
      ["Students ask", "Typed or spoken, in English or 12 Indian languages."],
      ["Cited answers", "Each answer links to its sources. If the notes don't cover it, the question goes to the teacher."],
    ],
    points: [
      ["13 languages", "English, Hindi, Marathi, Bengali, Tamil, Telugu, Gujarati, Kannada, Malayalam, Punjabi, Odia, Urdu and Assamese."],
      ["Maths and science notation", "Equations, fractions and limits are rendered, not pasted as plain text."],
      ["Page citations", "Students and teachers can check every claim against the original notes."],
      ["Doubts inbox", "Questions the notes can't answer are routed to the teacher instead of guessed."],
      ["Saved history", "Students return to earlier conversations for revision."],
      ["Per-subject access", "Students only ask about the subjects they've been given."],
    ],
    plan: "Included in every plan",
    related: ["courses", "insights", "mock-tests"],
  },
  {
    slug: "mock-tests",
    name: "Mock tests",
    icon: ClipboardCheck,
    menu: "Timed tests in your board's pattern",
    title: "Mock tests in the pattern your board uses",
    intro: "Set the number of objective, multi-select and written questions, the marks and the time. ClassKit generates the test from your notes or past papers. Objective answers are marked the moment a student submits.",
    shot: SHOTS.test,
    steps: [
      ["Set the blueprint", "Question types, marks per question, duration and the chapters to draw from."],
      ["Review and assign", "Edit any question, then assign the test to a class or to selected students."],
      ["Results in seconds", "Scores, correct answers and topic-wise accuracy for each student and the class."],
    ],
    points: [
      ["Generated from your notes", "Questions come from the chapters you teach, not a generic bank."],
      ["Written answers", "Brief answers get a suggested score that the teacher confirms."],
      ["Optional leaderboard", "Students see their rank without other students' names."],
      ["Quick checks", "Three short questions appear automatically after new notes are uploaded."],
      ["Revision tests", "Send a targeted test on a class's weakest topics in one click."],
      ["Selected students", "Assign a test to a whole class or to chosen students."],
    ],
    plan: "Included in every plan",
    related: ["insights", "question-papers", "courses"],
  },
  {
    slug: "homework",
    name: "Homework",
    icon: NotebookPen,
    menu: "Collect, mark and return with AI help",
    title: "Homework marked in minutes, not evenings",
    intro: "Assign work with a due date. Students submit typed answers or photos of their notebooks. ClassKit suggests a mark and feedback for each answer, and the teacher confirms or changes it before returning.",
    steps: [
      ["Assign", "Write the questions or pick them from the question bank, and set a due date."],
      ["Students submit", "Typed answers or photos from a phone camera."],
      ["Mark with help", "Review the suggested marks and feedback, adjust, and return."],
    ],
    points: [
      ["Photo submissions", "Handwritten work is read from a phone photo."],
      ["Suggested marks", "Based on the expected answer and your marking scheme."],
      ["Teacher has the final say", "Nothing is returned to a student until a teacher confirms it."],
      ["Files and photos", "Students can attach files or photos to any answer."],
    ],
    plan: "Standard and Pro",
    related: ["question-papers", "insights", "mock-tests"],
  },
  {
    slug: "flashcards",
    name: "Flashcards",
    icon: Layers,
    menu: "Spaced repetition decks from notes",
    title: "Revision that remembers for your students",
    intro: "Generate a flashcard deck from any chapter in seconds. Spaced repetition brings each card back just before a student is likely to forget it, so a few minutes a day keeps a whole syllabus fresh.",
    steps: [
      ["Generate a deck", "Pick a chapter. Cards are written from the notes and can be edited."],
      ["Study daily", "Students rate each card Again, Good or Easy."],
      ["Remember longer", "Cards they find easy come back later; hard ones come back sooner."],
    ],
    points: [
      ["Made from your notes", "Definitions, formulas and key facts from the chapters you teach."],
      ["Daily due list", "Students see exactly how many cards are due today."],
      ["Course recap cards", "Every course lesson ends with its own revision cards."],
      ["Built for phones", "Short sessions that fit between classes or a bus ride."],
    ],
    plan: "Included in every plan",
    related: ["courses", "ai-tutor", "mock-tests"],
  },
  {
    slug: "question-papers",
    name: "Question papers",
    icon: FileText,
    menu: "Build papers, export to PDF or Word",
    title: "Exam papers built from your own question bank",
    intro: "Keep your questions in one bank, tagged by topic: import them from mock tests and past papers, generate them from notes, or add your own. Build a paper section by section, then export it to PDF or Word with an answer key.",
    steps: [
      ["Grow the bank", "Import from mock tests and past papers, generate from notes, or write your own."],
      ["Build the paper", "Add sections, marks and instructions. Pick questions or let ClassKit fill a section."],
      ["Export", "Download as PDF or Word, with or without the answer key."],
    ],
    points: [
      ["Topic tags", "Filter the bank by chapter, topic and question type."],
      ["Sections and marks", "Match the structure of your board's papers."],
      ["Answer keys", "Exported separately for teachers."],
      ["Reuse online", "Build an online mock test straight from the bank."],
    ],
    plan: "Standard and Pro",
    related: ["mock-tests", "homework", "insights"],
  },
  {
    slug: "insights",
    name: "Class insights",
    icon: BarChart3,
    menu: "Weak topics for every student",
    title: "See which topics need teaching again",
    intro: "ClassKit combines results from tests, quick checks and flashcards into topic-wise accuracy for every student. Select the weakest topics and assign a revision test to the whole class in one click.",
    steps: [
      ["Students practise", "Every test, quick check and flashcard review is counted."],
      ["Topics light up", "Accuracy by topic for each student and for the class."],
      ["Act on it", "Assign a revision test on the weakest topics."],
    ],
    points: [
      ["Topic-wise accuracy", "Per student and per class, across all practice."],
      ["One-click revision", "A revision test built from the selected topics."],
      ["Follow-up nudges", "Home-screen reminders when students haven't started an assigned test."],
      ["Time saved", "An estimate of the teacher hours saved by generated tests and slides."],
    ],
    plan: "Included in every plan",
    related: ["mock-tests", "homework", "ai-tutor"],
  },
  {
    slug: "lectures",
    name: "Lectures",
    icon: Video,
    menu: "Live classes, recordings, attendance",
    title: "Live classes with the notes beside you",
    intro: "Schedule live lectures with a Teams meeting link, keep the class notes and AI beside you while teaching, record and transcribe the session, and take attendance from who joined.",
    steps: [
      ["Schedule", "Create a lecture and generate a Teams link, or paste your own."],
      ["Teach", "Open the notes and ask the AI during class."],
      ["After class", "Recording, transcript and a quick check for students, plus attendance."],
    ],
    points: [
      ["Teams links", "Created from the app once Microsoft is connected."],
      ["Transcription", "Recordings are transcribed for revision."],
      ["Attendance", "Marked from who joined the class."],
      ["Quick check", "Three questions sent to students when a lecture ends."],
    ],
    plan: "Transcription on Standard and Pro",
    related: ["ai-tutor", "insights", "courses"],
  },
]

export const MORE_FEATURES: { name: string; icon: LucideIcon; body: string }[] = [
  { name: "Presentations", icon: Presentation, body: "Draft a slide deck from a chapter and download it as PowerPoint." },
  { name: "Doubts inbox", icon: HelpCircle, body: "Questions the notes can't answer, routed to the right teacher." },
  { name: "Parent portal", icon: UserRound, body: "A read-only view of a child's tests, homework and progress." },
  { name: "Roles & access", icon: Users, body: "Admins, managers, teachers and students, with access per subject." },
]

export type Solution = {
  slug: string
  name: string
  icon: LucideIcon
  menu: string
  title: string
  intro: string
  pains: [string, string][]
  features: string[]
  quote: string
}

export const SOLUTIONS: Solution[] = [
  {
    slug: "schools",
    name: "Schools",
    icon: School,
    menu: "CBSE, ICSE and state board schools",
    title: "Give every student a tutor that follows your syllabus",
    intro: "ClassKit turns the notes your teachers already write into lessons, tests and revision for every class, from Class 6 to Class 12, with teachers in control of everything students see.",
    pains: [
      ["Students get stuck after school", "The AI tutor answers from your notes at any hour, in the student's language, and sends what it can't answer to the teacher."],
      ["Teachers spend evenings marking", "Objective tests mark themselves and homework comes with suggested marks to confirm."],
      ["Revision is uneven before boards", "Exam prep kits and spaced-repetition flashcards keep every chapter fresh until the exam."],
      ["Leaders can't see what's working", "Topic-wise accuracy across classes, and the teacher hours saved each month."],
    ],
    features: ["courses", "ai-tutor", "mock-tests", "homework", "insights", "question-papers"],
    quote: "Built for board classes: chapter-wise courses, board-pattern tests and printable papers.",
  },
  {
    slug: "coaching",
    name: "Coaching institutes",
    icon: Building2,
    menu: "JEE, NEET, CUET and foundation batches",
    title: "Run every batch with the same high standard",
    intro: "Turn your faculty's notes and past papers into daily practice, timed mock tests and doubt support for every batch, so students prepare with your material and not random videos.",
    pains: [
      ["Doubts pile up between classes", "Students ask the AI tutor first. Only real gaps reach the faculty."],
      ["Mock tests take days to make", "Generate a 40-question test from your notes in minutes, in the exam's pattern."],
      ["Batches drift apart", "Every batch gets the same courses and tests, and you see topic accuracy per batch."],
      ["Students study on phones", "Five-minute lessons and quizzes built for mobile, installable without an app store."],
    ],
    features: ["mock-tests", "ai-tutor", "courses", "insights", "flashcards", "lectures"],
    quote: "Your notes and past papers become a daily practice routine for every batch.",
  },
  {
    slug: "tutors",
    name: "Tutors & small classes",
    icon: UserRound,
    menu: "Independent teachers and home tuition",
    title: "A teaching assistant for one teacher",
    intro: "Start free with up to five users. Upload your notes and get courses, tests and an AI tutor for your students without hiring help.",
    pains: [
      ["No time to make material", "Courses, tests and flashcards drafted from your notes in seconds."],
      ["Students message at night", "The AI tutor answers from your notes and saves you the late-night calls."],
      ["Tracking progress by hand", "Scores and topic accuracy for each student, automatically."],
      ["Looking professional", "A clean app your students can install on their phones."],
    ],
    features: ["courses", "ai-tutor", "mock-tests", "flashcards"],
    quote: "Everything a tutor needs, free for up to five users.",
  },
]

export const GOALS: { name: string; sub: string; icon: LucideIcon; to: string }[] = [
  { name: "CBSE", sub: "Classes 6 to 12", icon: Library, to: "/solutions/schools" },
  { name: "ICSE & ISC", sub: "Classes 6 to 12", icon: BookOpen, to: "/solutions/schools" },
  { name: "State boards", sub: "All state syllabi", icon: Landmark, to: "/solutions/schools" },
  { name: "JEE Main & Advanced", sub: "Physics, Chemistry, Maths", icon: FlaskConical, to: "/solutions/coaching" },
  { name: "NEET UG", sub: "Physics, Chemistry, Biology", icon: Stethoscope, to: "/solutions/coaching" },
  { name: "CUET UG", sub: "Domain and general tests", icon: GraduationCap, to: "/solutions/coaching" },
  { name: "CA Foundation", sub: "Accounts, Law, Economics", icon: Calculator, to: "/solutions/coaching" },
  { name: "Olympiads", sub: "Science and Maths", icon: Trophy, to: "/solutions/coaching" },
]

export const STATS: [string, string][] = [
  ["12 sec", "to draft a three-lesson course from a chapter"],
  ["22 sec", "to read and index a 40-page PDF of notes"],
  ["13", "languages students can ask questions in"],
  ["40", "questions in a single generated mock test"],
]

export const FAQ: [string, string][] = [
  ["Where do the answers come from?", "Only from the notes your institution uploads to that subject. Each answer lists the file and pages it used. If the notes don't cover a question, ClassKit says so and passes it to the teacher."],
  ["Can teachers change what the AI writes?", "Yes. Courses, tests and papers start as drafts. Teachers can edit any lesson, question or answer, regenerate it, or delete it before a student sees anything."],
  ["Do students need to install an app?", "No. ClassKit runs in the browser on any phone or laptop. It can also be added to the home screen like an app, without an app store."],
  ["What kind of notes work?", "PDF, Word and PowerPoint files, including scanned pages. A 40-page chapter is usually ready in under a minute."],
  ["How is pricing calculated?", "One price per institution per month, based on the number of users and subjects, not per student per course. The free plan covers up to five users."],
  ["Is our data shared with other institutions?", "No. Each institution is a separate space, and people only see the subjects they've been given access to."],
]

export const ROLES: { name: string; icon: LucideIcon; points: string[] }[] = [
  { name: "Principals & owners", icon: Award, points: ["Plan, users and AI usage in one place", "Topic accuracy across classes and batches", "Teacher hours saved each month", "Roles and access per subject"] },
  { name: "Teachers & faculty", icon: BookOpen, points: ["Courses, tests and slides from your notes", "Edit everything before students see it", "Suggested marks for homework", "A doubts inbox, not late-night calls"] },
  { name: "Students & parents", icon: Users, points: ["Five-minute lessons on any phone", "A tutor that answers in their language", "Exam countdowns and streaks", "A read-only view for parents"] },
]

export const featureBySlug = (slug: string) => FEATURES.find((f) => f.slug === slug)
export const solutionBySlug = (slug: string) => SOLUTIONS.find((s) => s.slug === slug)
