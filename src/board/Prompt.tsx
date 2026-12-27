export function Prompt({ children }: { children: string }) {
  return <p className="prompt" aria-hidden="true"><span>~ $</span> {children}</p>
}
