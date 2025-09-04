let running = false
const queue: Array<() => Promise<void>> = []

function drain() {
  if (running) return
  const next = queue.shift()
  if (!next) return
  running = true
  Promise.resolve()
    .then(next)
    .catch(() => {})
    .finally(() => {
      running = false
      drain()
    })
}

export function schedule(task: () => Promise<void>): () => void {
  let cancelled = false
  queue.push(async () => {
    if (cancelled) return
    await task()
  })
  drain()
  return () => {
    cancelled = true
  }
}

