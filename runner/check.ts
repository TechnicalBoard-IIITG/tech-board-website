// Checks a real runner: every language, then programs that try to break out.
// Usage: COMPILER_URL=… COMPILER_KEY=… node runner/check.ts
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import type { Outcome } from '../src/compiler/languages.ts'

// The app's imports have no file endings, which Node alone does not accept.
registerHooks({ resolve: (name, context, next) => next(name === './languages' ? name + '.ts' : name, context) })
const { languages } = await import('../src/compiler/languages.ts')
const { run, hasRunner, Busy } = await import('../src/compiler/run.ts')
assert(hasRunner(), 'Set COMPILER_URL and COMPILER_KEY.')

let failed = 0
async function check(name: string, language: string, source: string, input: string, test: (outcome: Outcome) => void) {
  const outcome = await run(language, source, input)
  try {
    test(outcome)
    console.log(`ok    ${name}  ${outcome.status} ${outcome.ms} ms`)
  } catch {
    failed++
    console.log(`FAIL  ${name}`, { ...outcome, stdout: outcome.stdout.slice(0, 300), stderr: outcome.stderr.slice(0, 600) })
  }
}
const status = (...wanted: string[]) => (outcome: Outcome) => assert(wanted.includes(outcome.status))

const crashes: Record<string, string> = {
  c: 'int main(void) { return 3; }',
  cpp: '#include <stdexcept>\nint main() { throw std::runtime_error("no"); }',
  go: 'package main\nfunc main() { panic("no") }',
  rust: 'fn main() { panic!("no") }',
  python: 'raise SystemExit(3)',
  java: 'class Main { public static void main(String[] a) { throw new RuntimeException("no"); } }',
  typescript: 'throw new Error("no")',
  csharp: 'throw new Exception("no");',
  assembly: 'global _start\n_start:\n  mov eax, 60\n  mov edi, 3\n  syscall',
}
for (const { id, starter } of languages) {
  await check(`${id} reads input and prints`, id, starter, 'IIIT Guwahati\n', ({ status, stdout }) => {
    assert.equal(status, 'ok')
    assert.equal(stdout.trim(), 'Hello, IIIT Guwahati')
  })
  await check(`${id} reports a compile error`, id, 'this is ( not a program', '', ({ status, stderr }) => {
    assert.equal(status, 'compile')
    assert.match(stderr, /error|expected/i)
    assert.doesNotMatch(stderr, /Process terminated|hit a limit/)
  })
  await check(`${id} reports a crash`, id, crashes[id], '', status('runtime'))
}
await check('typescript checks types', 'typescript', 'const n: number = "one"', '', status('compile'))

// The limits must hold before anything nastier is tried.
const before = failed
await check('stops an endless loop', 'c', 'int main(void) { for (volatile int i = 0;; i++); }', '', status('time'))
await check('stops a sleeper', 'python', 'import time\ntime.sleep(60)', '', status('time'))
await check('stops a memory hog', 'c', '#include <stdlib.h>\n#include <string.h>\nint main(void) { for (;;) memset(malloc(1 << 20), 1, 1 << 20); }', '', status('memory'))
assert(failed === before, 'The limits are not working. Stopped before the hostile programs.')

await check('stops a flood of output', 'c', '#include <stdio.h>\nint main(void) { for (;;) puts("flood"); }', '', outcome => {
  status('output', 'time')(outcome)
  assert(outcome.stdout.length <= 65536)
})
await check('contains a process bomb', 'python', `import os
n = 0
try:
    while True:
        if os.fork() == 0:
            while True: pass
        n += 1
except OSError:
    print(n)`, '', ({ stdout, status }) => assert(status !== 'ok' || Number(stdout) < 64))
await check('has no network', 'python', `import socket
for host in ("1.1.1.1", "172.17.0.1", "127.0.0.1"):
    try:
        socket.create_connection((host, 5050 if host != "1.1.1.1" else 443), 1)
        print("REACHED", host)
    except OSError: pass
print("done")`, '', ({ stdout }) => assert.equal(stdout, 'done\n'))
await check('cannot see secrets or write system files', 'python', `import os, glob
print(any("KEY" in k or "TOKEN" in k for k in os.environ))
print(len([p for p in os.listdir("/proc") if p.isdigit()]) < 5)
found = [p for p in ("/etc/shadow", "/opt/go-judge", "/opt/mount.yaml", "/var/run/docker.sock", "/sys/fs/cgroup") if os.path.exists(p)]
print(found)
for path in ("/usr/x", "/bin/x", "/x"):
    try:
        open(path, "w"); print("WROTE", path)
    except OSError: pass
for path in glob.glob("/proc/[0-9]*/environ"):
    try:
        if b"ES_AUTH" in open(path, "rb").read(): print("LEAK")
    except OSError: pass
print(os.getuid() != 0)`, '', ({ stdout }) => assert.equal(stdout, 'False\nTrue\n[]\nTrue\n'))
await check('fills only its own folder', 'python', 'f = open("big", "wb")\nwhile True: f.write(b"x" * 1048576)', '', status('runtime', 'memory', 'output'))
await check('compiler bomb', 'cpp', 'template<int N> struct A { using t = typename A<N+1>::t; using u = typename A<N+2>::t; };\nA<0>::t x;\nint main() {}', '', status('compile'))
await check('compiler cannot read the runner', 'c', '#include "/opt/mount.yaml"\nint main(void) {}', '', ({ status, stderr }) => {
  assert.equal(status, 'compile')
  assert(stderr.includes('No such file'))
})

const many = await Promise.allSettled(Array.from({ length: 40 }, () => run('c', languages[1].starter, 'all\n')))
const good = many.filter(one => one.status === 'fulfilled' && one.value.stdout === 'Hello, all\n').length
const busy = many.filter(one => one.status === 'rejected' && one.reason instanceof Busy).length
console.log(`40 at once: ${good} ran, ${busy} were asked to wait`)
if (good !== 24 || busy !== 16) failed++
await check('still well afterwards', 'c', languages[1].starter, 'you\n', status('ok'))

console.log(failed ? `${failed} failed` : 'All passed')
process.exitCode = failed ? 1 : 0
