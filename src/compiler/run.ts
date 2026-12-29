import { languages, type Outcome } from './languages'

// Student code never runs in this process. It goes to go-judge, see runner/.
const runner = () => ({ url: process.env.COMPILER_URL?.replace(/\/+$/, ''), key: process.env.COMPILER_KEY ?? '' })

// Off unless both are set, so an open runner is never used by mistake.
export const hasRunner = () => Boolean(runner().url && runner().key)

export class Busy extends Error {}

const MB = 1024 * 1024
const second = 1e9
const outputLimit = 64 * 1024

type Recipe = { file: string, compile: string, artifact: string, run: string[] }

const recipes: Record<string, Recipe> = {
  c: { file: 'main.c', compile: 'gcc -std=c23 -O2 -Wall -o main main.c -lm', artifact: 'main', run: ['./main'] },
  cpp: { file: 'main.cpp', compile: 'g++ -std=c++23 -O2 -Wall -o main main.cpp', artifact: 'main', run: ['./main'] },
  go: {
    file: 'main.go', artifact: 'main', run: ['./main'],
    compile: 'T=/usr/local/go/pkg/tool/linux_amd64; I="-importcfg /usr/local/go/importcfg"; $T/compile $I -p main -complete -o main.a main.go && $T/link $I -s -w -o main main.a',
  },
  rust: { file: 'main.rs', compile: '/usr/local/rust/bin/rustc --edition 2024 -O -C strip=symbols -o main main.rs', artifact: 'main', run: ['./main'] },
  python: { file: 'main.py', compile: 'python3 -m py_compile main.py', artifact: 'main.py', run: ['/usr/bin/python3', 'main.py'] },
  java: {
    file: 'Main.java', artifact: 'main.jar', run: ['/usr/bin/java', '-Xmx160m', '-XX:+UseSerialGC', '-XX:TieredStopAtLevel=1', '-cp', 'main.jar', 'Main'],
    compile: 'javac -J-Xmx256m -J-XX:+UseSerialGC -proc:none -d classes Main.java && cd classes && python3 -m zipfile -c ../main.jar *',
  },
  typescript: {
    file: 'main.ts', artifact: 'main.js', run: ['/usr/local/bin/node', 'main.js'],
    compile: 'node /usr/local/ts/node_modules/typescript/bin/tsc --strict --target es2024 --module nodenext --typeRoots /usr/local/ts/node_modules/@types --types node main.ts',
  },
  csharp: {
    file: 'main.cs', artifact: 'main.dll',
    run: ['/usr/local/dotnet/dotnet', 'exec', '--runtimeconfig', '/usr/local/dotnet/main.runtimeconfig.json', 'main.dll'],
    compile: 'D=/usr/local/dotnet; $D/dotnet $D/csc/csc.dll -nologo -noconfig -nullable -langversion:latest -out:main.dll @$D/csc.rsp $D/Usings.cs main.cs',
  },
  assembly: { file: 'main.asm', compile: 'nasm -f elf64 -o main.o main.asm && ld -o main main.o', artifact: 'main', run: ['./main'] },
}

type Reply = {
  status: string, exitStatus: number, error?: string, time: number
  files?: { stdout?: string, stderr?: string }, fileIds?: Record<string, string>
}

async function call(path: string, body?: object, method = 'POST') {
  const { url, key } = runner()
  const response = await fetch(url + path, {
    method, body: body && JSON.stringify(body), cache: 'no-store', redirect: 'error',
    headers: { authorization: 'Bearer ' + key, 'content-type': 'application/json' },
    signal: AbortSignal.timeout(45_000),
  })
  if (!response.ok) throw new Error(`The runner answered ${response.status}.`)
  return response
}

async function execute(command: object): Promise<Reply> {
  const [reply] = await (await call('/run', { cmd: [{
    env: ['PATH=/usr/local/bin:/usr/bin:/bin', 'HOME=/tmp', 'LANG=C.UTF-8', 'DOTNET_EnableDiagnostics=0', 'DOTNET_SYSTEM_GLOBALIZATION_INVARIANT=1', 'DOTNET_CLI_TELEMETRY_OPTOUT=1'],
    procLimit: 64,
    ...command,
  }] })).json() as Reply[]
  if (reply.status === 'Internal Error') throw new Error('The runner could not start a sandbox.')
  return reply
}

const collect = (input: string) => [{ content: input }, { name: 'stdout', max: outputLimit }, { name: 'stderr', max: outputLimit }]

async function compileAndRun(id: string, source: string, input: string): Promise<Outcome> {
  const recipe = recipes[id]
  const built = await execute({
    args: ['/bin/sh', '-c', recipe.compile], files: collect(''),
    cpuLimit: 10 * second, clockLimit: 15 * second, memoryLimit: 512 * MB,
    copyIn: { [recipe.file]: { content: source } },
    copyOutCached: [recipe.artifact + '?'], copyOutMax: 32 * MB,
  })
  const file = built.fileIds?.[recipe.artifact]
  try {
    const stopped = failures[built.status]
    if (built.status !== 'Accepted' || !file) return {
      status: 'compile', stdout: '', code: built.exitStatus, ms: Math.round(built.time / 1e6),
      stderr: [built.files?.stdout, built.files?.stderr, stopped && stopped !== 'runtime' && 'The compiler was stopped: it hit a limit.']
        .filter(Boolean).join('\n'),
    }
    const ran = await execute({
      args: recipe.run, files: collect(input),
      cpuLimit: 3 * second, clockLimit: 6 * second, memoryLimit: 256 * MB,
      copyIn: { [recipe.artifact]: { fileId: file } },
    })
    return {
      status: failures[ran.status] ?? 'ok', code: ran.exitStatus, ms: Math.round(ran.time / 1e6),
      stdout: (ran.files?.stdout ?? '').slice(0, outputLimit), stderr: (ran.files?.stderr ?? '').slice(0, outputLimit),
    }
  } finally {
    // The runner also drops leftovers by itself after a few minutes.
    for (const id of Object.values(built.fileIds ?? {})) await call('/file/' + encodeURIComponent(id), undefined, 'DELETE').catch(() => {})
  }
}

const failures: Record<string, Outcome['status']> = {
  'Nonzero Exit Status': 'runtime', Signalled: 'runtime', 'Dangerous Syscall': 'runtime', 'File Error': 'runtime',
  'Time Limit Exceeded': 'time', 'Memory Limit Exceeded': 'memory', 'Output Limit Exceeded': 'output',
}

// A few runs at a time and a short line behind them. The limit covers everyone
// together, because one campus shares one address.
// shortcut: counted per server process, use a shared counter if several run.
const atOnce = 4
const inLine = 20
let running = 0
const line: (() => void)[] = []

export async function run(id: string, source: string, input: string) {
  if (running < atOnce) running++
  else if (line.length >= inLine) throw new Busy()
  else await new Promise<void>(next => line.push(next))
  try {
    return await compileAndRun(id, source, input)
  } finally {
    // The place passes straight to the next in line.
    const next = line.shift()
    if (next) next()
    else running--
  }
}

export const canRun = (id: unknown): id is string => typeof id === 'string' && languages.some(language => language.id === id)
