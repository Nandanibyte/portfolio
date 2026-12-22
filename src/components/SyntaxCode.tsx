import { ReactNode } from 'react';

const PYTHON_KEYWORDS = new Set([
  'from',
  'import',
  'class',
  'def',
  'async',
  'await',
  'return',
  'if',
  'else',
  'elif',
  'for',
  'in',
  'raise',
  'not',
  'and',
  'or',
  'True',
  'False',
  'None',
]);

const PYTHON_TYPES = new Set([
  'str',
  'int',
  'float',
  'bool',
  'dict',
  'list',
  'set',
  'AsyncIterator',
  'BaseModel',
  'dataclass',
  'OllamaProvider',
  'ContextWindow',
  'ToolRegistry',
  'AgentHarness',
  'ContextBudget',
  'RuntimeError',
  'PermissionError',
  'InferencePipeline',
  'InferenceMetrics',
]);

const TOKEN_REGEX =
  /(@[A-Za-z_][A-Za-z0-9_]*|f?"[^"]*"|f?'[^']*'|\b\d+(?:\.\d+)?\b|\b[A-Za-z_][A-Za-z0-9_]*\b)/g;

export function highlightPythonLine(line: string, lineKey: string): ReactNode[] {
  const parts: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  TOKEN_REGEX.lastIndex = 0;

  while ((match = TOKEN_REGEX.exec(line)) !== null) {
    if (match.index > lastIndex) {
      parts.push(line.slice(lastIndex, match.index));
    }
    const token = match[0];
    let className = 'text-[#C6CBD6]';

    if (token.startsWith('@')) {
      className = 'text-[#93C5FD]';
    } else if (
      token.startsWith('"') ||
      token.startsWith("'") ||
      token.startsWith('f"') ||
      token.startsWith("f'")
    ) {
      className = 'text-[#4ADE80]';
    } else if (/^\d/.test(token)) {
      className = 'text-[#E2E8F0]';
    } else if (PYTHON_KEYWORDS.has(token)) {
      className = 'text-[#60A5FA]';
    } else if (PYTHON_TYPES.has(token)) {
      className = 'text-[#F5F6F8]';
    } else if (token === 'self') {
      className = 'text-[#90949E]';
    } else if (line[match.index + token.length] === '(') {
      className = 'text-[#93C5FD]';
    }

    parts.push(
      <span key={`${lineKey}-${match.index}`} className={className}>
        {token}
      </span>
    );
    lastIndex = match.index + token.length;
  }

  if (lastIndex < line.length) {
    parts.push(line.slice(lastIndex));
  }
  return parts;
}
