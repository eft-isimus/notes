import { execFileSync } from "node:child_process"

// path -> date first committed; renamed notes keep their original date
function firstCommitDates() {
  const log = execFileSync(
    "git",
    ["-c", "core.quotepath=off", "log", "--reverse", "-M", "--name-status", "--format=@%aI", "--", "content"],
    { encoding: "utf8", maxBuffer: 1e8 },
  )
  const dates = new Map()
  let date
  for (const line of log.split("\n")) {
    if (line.startsWith("@")) date = line.slice(1)
    const [status, from, to] = line.split("\t")
    if (status === "A") dates.set(from, date)
    if (status.startsWith("R")) dates.set(to, dates.get(from) ?? date)
  }
  return dates
}

export const FirstPublishedDate = () => {
  let dates
  return {
    name: "FirstPublishedDate",
    markdownPlugins: () => [
      () => (_tree, file) => {
        dates ??= firstCommitDates()
        const { frontmatter, relativePath } = file.data
        if (frontmatter) frontmatter.created ??= dates.get(`content/${relativePath}`)
      },
    ],
  }
}
