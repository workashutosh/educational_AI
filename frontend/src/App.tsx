import { lazy, Suspense, type ComponentType } from "react"
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom"

import { AppLayout } from "@/components/app/AppLayout"
import { CanCreateStudents, ManagerOrAdmin, StaffOnly } from "@/components/app/RoleGate"
import { AuthProvider, useAuth } from "@/lib/auth"
import { LandingPage } from "@/pages/marketing/HomePage"
import { LoginPage } from "@/pages/Login"

// Pages load on demand so the first visit only downloads the shell it needs.
function page<K extends string>(load: () => Promise<Record<K, ComponentType>>, name: K) {
  return lazy(() => load().then((m) => ({ default: m[name] })))
}

const BucketDetailPage = page(() => import("@/pages/app/BucketDetailPage"), "BucketDetailPage")
const BucketsPage = page(() => import("@/pages/app/BucketsPage"), "BucketsPage")
const ChatPage = page(() => import("@/pages/app/ChatPage"), "ChatPage")
const CourseDetailPage = page(() => import("@/pages/app/CourseDetailPage"), "CourseDetailPage")
const CoursesPage = page(() => import("@/pages/app/CoursesPage"), "CoursesPage")
const LessonPage = page(() => import("@/pages/app/LessonPage"), "LessonPage")
const CreatePptPage = page(() => import("@/pages/app/CreatePptPage"), "CreatePptPage")
const DashboardPage = page(() => import("@/pages/app/Dashboard"), "DashboardPage")
const LectureRoomPage = page(() => import("@/pages/app/LectureRoomPage"), "LectureRoomPage")
const LecturesPage = page(() => import("@/pages/app/LecturesPage"), "LecturesPage")
const SettingsPage = page(() => import("@/pages/app/SettingsPage"), "SettingsPage")
const MicroQuizTakePage = page(() => import("@/pages/app/MicroQuizTakePage"), "MicroQuizTakePage")
const MockTestCreatePage = page(() => import("@/pages/app/MockTestCreatePage"), "MockTestCreatePage")
const MockTestDetailPage = page(() => import("@/pages/app/MockTestDetailPage"), "MockTestDetailPage")
const MockTestsPage = page(() => import("@/pages/app/MockTestsPage"), "MockTestsPage")
const MockTestStudentResultPage = page(() => import("@/pages/app/MockTestStudentResultPage"), "MockTestStudentResultPage")
const MockTestTakePage = page(() => import("@/pages/app/MockTestTakePage"), "MockTestTakePage")
const MembersPage = page(() => import("@/pages/app/MembersPage"), "MembersPage")
const StudentsPage = page(() => import("@/pages/app/StudentsPage"), "StudentsPage")
const BillingPage = page(() => import("@/pages/app/BillingPage"), "BillingPage")
const DoubtsPage = page(() => import("@/pages/app/DoubtsPage"), "DoubtsPage")
const FlashcardStudyPage = page(() => import("@/pages/app/FlashcardsPage"), "FlashcardStudyPage")
const FlashcardsPage = page(() => import("@/pages/app/FlashcardsPage"), "FlashcardsPage")
const HomeworkDetailPage = page(() => import("@/pages/app/HomeworkDetailPage"), "HomeworkDetailPage")
const HomeworkPage = page(() => import("@/pages/app/HomeworkPage"), "HomeworkPage")
const InsightsPage = page(() => import("@/pages/app/InsightsPage"), "InsightsPage")
const PaperDetailPage = page(() => import("@/pages/app/PaperDetailPage"), "PaperDetailPage")
const PapersPage = page(() => import("@/pages/app/PapersPage"), "PapersPage")
const ParentsPage = page(() => import("@/pages/app/ParentsPage"), "ParentsPage")
const QuestionBankPage = page(() => import("@/pages/app/QuestionBankPage"), "QuestionBankPage")
const ParentHomePage = page(() => import("@/pages/parent/ParentHomePage"), "ParentHomePage")
const JoinPage = page(() => import("@/pages/Join"), "JoinPage")
const FeaturePage = page(() => import("@/pages/marketing/FeaturePage"), "FeaturePage")
const SolutionPage = page(() => import("@/pages/marketing/FeaturePage"), "SolutionPage")
const PricingPage = page(() => import("@/pages/marketing/PricingPage"), "PricingPage")
const AboutPage = page(() => import("@/pages/marketing/CompanyPages"), "AboutPage")
const SecurityPage = page(() => import("@/pages/marketing/CompanyPages"), "SecurityPage")
const DemoPage = page(() => import("@/pages/marketing/CompanyPages"), "DemoPage")
const OnboardPage = page(() => import("@/pages/Onboard"), "OnboardPage")

function PageFallback() {
  return <div className="flex min-h-svh items-center justify-center text-sm text-muted-foreground">Loading…</div>
}

function ProtectedShell() {
  const { session, loading } = useAuth()
  if (loading) {
    return (
      <div className="flex min-h-svh items-center justify-center text-muted-foreground">
        Loading…
      </div>
    )
  }
  if (!session?.membership) {
    return <Navigate to={session?.account_type === "parent" ? "/parent" : "/login"} replace />
  }
  return <AppLayout />
}

function ParentShell() {
  const { session, loading } = useAuth()
  if (loading) {
    return (
      <div className="flex min-h-svh items-center justify-center text-muted-foreground">
        Loading…
      </div>
    )
  }
  if (session?.membership) return <Navigate to="/app" replace />
  if (session?.account_type !== "parent") return <Navigate to="/login" replace />
  return <ParentHomePage />
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Suspense fallback={<PageFallback />}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/product/:slug" element={<FeaturePage />} />
          <Route path="/solutions/:slug" element={<SolutionPage />} />
          <Route path="/pricing" element={<PricingPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/security" element={<SecurityPage />} />
          <Route path="/demo" element={<DemoPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/onboard" element={<OnboardPage />} />
          <Route path="/join" element={<JoinPage />} />
          <Route path="/parent" element={<ParentShell />} />
          <Route path="/app" element={<ProtectedShell />}>
            <Route index element={<DashboardPage />} />
            <Route
              path="buckets"
              element={
                <StaffOnly>
                  <BucketsPage />
                </StaffOnly>
              }
            />
            <Route
              path="buckets/:bucketId"
              element={
                <StaffOnly>
                  <BucketDetailPage />
                </StaffOnly>
              }
            />
            <Route path="courses" element={<CoursesPage />} />
            <Route path="courses/:courseId" element={<CourseDetailPage />} />
            <Route path="courses/:courseId/lessons/:lessonId" element={<LessonPage />} />
            <Route path="chat" element={<ChatPage />} />
            <Route path="lectures" element={<LecturesPage />} />
            <Route path="lectures/:lectureId" element={<LectureRoomPage />} />
            <Route
              path="ppt"
              element={
                <StaffOnly>
                  <CreatePptPage />
                </StaffOnly>
              }
            />
            <Route path="mock-tests" element={<MockTestsPage />} />
            <Route
              path="mock-tests/new"
              element={
                <StaffOnly>
                  <MockTestCreatePage />
                </StaffOnly>
              }
            />
            <Route path="mock-tests/:testId" element={<MockTestDetailPage />} />
            <Route path="mock-tests/:testId/take" element={<MockTestTakePage />} />
            <Route path="micro-quizzes/:quizId" element={<MicroQuizTakePage />} />
            <Route
              path="mock-tests/:testId/results/:studentId"
              element={
                <StaffOnly>
                  <MockTestStudentResultPage />
                </StaffOnly>
              }
            />
            <Route
              path="members"
              element={
                <ManagerOrAdmin>
                  <MembersPage />
                </ManagerOrAdmin>
              }
            />
            <Route
              path="students"
              element={
                <CanCreateStudents>
                  <StudentsPage />
                </CanCreateStudents>
              }
            />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="insights" element={<InsightsPage />} />
            <Route path="doubts" element={<DoubtsPage />} />
            <Route path="flashcards" element={<FlashcardsPage />} />
            <Route path="flashcards/study" element={<FlashcardStudyPage />} />
            <Route path="homework" element={<HomeworkPage />} />
            <Route path="homework/:homeworkId" element={<HomeworkDetailPage />} />
            <Route
              path="question-bank"
              element={
                <StaffOnly>
                  <QuestionBankPage />
                </StaffOnly>
              }
            />
            <Route
              path="papers"
              element={
                <StaffOnly>
                  <PapersPage />
                </StaffOnly>
              }
            />
            <Route
              path="papers/:paperId"
              element={
                <StaffOnly>
                  <PaperDetailPage />
                </StaffOnly>
              }
            />
            <Route
              path="parents"
              element={
                <CanCreateStudents>
                  <ParentsPage />
                </CanCreateStudents>
              }
            />
            <Route
              path="billing"
              element={
                <ManagerOrAdmin>
                  <BillingPage />
                </ManagerOrAdmin>
              }
            />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </Suspense>
      </BrowserRouter>
    </AuthProvider>
  )
}
