/** Map a web link_path from a notification to a screen in this app. */
export function appRoute(linkPath: string): string | null {
  const [path, query = ""] = linkPath.split("?")
  const params = new Map(query.split("&").map((p) => p.split("=") as [string, string]))
  const id = /^\/app\/([a-z-]+)\/(\d+)/.exec(path)
  if (id) {
    const screens: Record<string, string> = {
      "mock-tests": "/test/",
      homework: "/homework/",
      lectures: "/lectures/",
      "micro-quizzes": "/quiz/",
      courses: "/course/",
    }
    return screens[id[1]] ? screens[id[1]] + id[2] : null
  }
  if (path === "/app/chat") {
    const bucket = params.get("bucket")
    return bucket && /^\d+$/.test(bucket) ? `/ask?bucket=${bucket}` : "/ask"
  }
  const lists: Record<string, string> = {
    "/app/doubts": "/doubts",
    "/app/homework": "/homework",
    "/app/flashcards": "/flashcards",
    "/app/lectures": "/lectures",
    "/app/courses": "/courses",
    "/app/mock-tests": "/tests",
    "/app/insights": "/progress",
    "/app": "/",
  }
  return lists[path] ?? null
}
