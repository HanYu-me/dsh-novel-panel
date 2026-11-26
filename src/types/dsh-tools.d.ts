/** The part of @deepseek-ai/dsh-tools this plugin uses (the package ships no type declarations). */
declare module '@deepseek-ai/dsh-tools' {
  export interface ToolExecution {
    agent?: { session: { id: string; header?: { cwd?: string } } }
    signal: AbortSignal
  }
  export function defineTool<A>(definition: {
    name: string
    description: string
    parameters: Record<string, unknown>
    output: { schema: unknown; render(args: A, value: unknown): unknown[] }
    timeoutMs?: number
    execute(args: A, exec: ToolExecution): Promise<unknown>
  }): unknown
}
