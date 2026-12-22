import {
  JOURNEY_TOPICS,
  PROJECTS,
  SKILL_GROUPS,
  SNIPPET_DATA,
  SOCIAL_LINKS,
} from './portfolioData';

export type InterviewMode = 'recruiter' | 'technical';

export interface InterviewMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  source?: string;
  mode: InterviewMode;
  createdAt: number;
}

export interface InterviewReply {
  content: string;
  source: string;
  isLiveApi: boolean;
}

export const STARTER_PROMPTS: Record<InterviewMode, string[]> = {
  recruiter: [
    'Walk me through the Red Thread LLM pipeline',
    'What is your tech stack?',
    'Tell me about AI Study Assistant',
    'Explain your Java multithreading projects',
  ],
  technical: [
    'Walk me through the Red Thread LLM pipeline',
    'How do you prevent infinite tool-call loops?',
    'How do you manage context window budgets?',
    'Explain the architecture of CLIF',
  ],
};

export function getApiBaseUrl(): string {
  const raw = import.meta.env.VITE_API_BASE_URL;
  return typeof raw === 'string' ? raw.trim().replace(/\/+$/, '') : '';
}

function formatTechStackReply(mode: InterviewMode): InterviewReply {
  const summary = SKILL_GROUPS.map(
    (g) => `${g.title}: ${g.items.map((item) => item.name).join(', ')}`
  ).join('\n');

  if (mode === 'technical') {
    return {
      content: `My stack is centered around Python async backends and structured LLM orchestration:\n\n${summary}\n\nIn practice, I pair FastAPI + Pydantic for typed request/response contracts with Ollama for local inference (llama3:8b) or OpenAI APIs, and explore LangGraph state machines for controlled multi-step workflows.`,
      source: 'portfolioData.ts · SKILL_GROUPS',
      isLiveApi: false,
    };
  }

  return {
    content: `I focus on Python backend engineering and applied AI systems. Here is my current stack grouped by domain:\n\n${summary}\n\nPython, FastAPI, Pydantic, Ollama, OpenAI API, and Git are the tools I use most actively across my projects.`,
    source: 'portfolioData.ts · SKILL_GROUPS',
    isLiveApi: false,
  };
}

function getMockInterviewReply(
  query: string,
  mode: InterviewMode
): InterviewReply {
  const q = query.toLowerCase();

  // Red Thread / Ollama / Detective
  if (
    q.includes('red thread') ||
    q.includes('ollama') ||
    q.includes('detective') ||
    q.includes('streaming')
  ) {
    const project = PROJECTS.find((p) => p.id === 'red-thread')!;
    const snippet = SNIPPET_DATA.ollama_pipeline;

    if (mode === 'technical') {
      return {
        content: `In ${project.title}, I designed the local inference layer in Python using Ollama (llama3:8b) with AsyncIterator streaming to keep token latency low.\n\nEach interrogation turn binds a suspect persona in the system prompt, streams chunks directly to the client (SSE-friendly), and logs total tokens plus tokens/sec via time.perf_counter() once the stream completes. The main engineering trade-off was tuning temperature (0.4) and prompt framing to keep character personas consistent on local hardware.`,
        source: `portfolioData.ts · ${snippet.fileName}`,
        isLiveApi: false,
      };
    }

    return {
      content: `I served as the LLM Integration Team Lead on ${project.title} (${project.status}). While teammates handled the UI and game narrative state, I owned the Python backend integration, Ollama local LLM inference, prompt pipelines, response streaming, and inference metrics.\n\nThe hardest part was maintaining low-latency token streaming and consistent suspect personas on local hardware.`,
      source: 'portfolioData.ts · Red Thread AI Detective',
      isLiveApi: false,
    };
  }

  // Honest RAG-style grounding for topics not in portfolioData.ts (e.g., Java multithreading)
  if (q.includes('java') || q.includes('multithread') || q.includes('thread')) {
    return {
      content: `I don't have any Java multithreading projects recorded in my current portfolio data (portfolioData.ts). My documented concurrency work is in Python using asyncio and FastAPI — specifically non-blocking token streaming via AsyncIterator in Red Thread AI Detective and async tool-calling loops in the AgentHarness prototype.\n\nWhen the RAG backend is connected, it will be able to pull additional notes from extended resumes or repositories if I add them.`,
      source: 'portfolioData.ts · PROJECTS / SNIPPET_DATA',
      isLiveApi: false,
    };
  }

  // AI Study Assistant / Context Management
  if (
    q.includes('study') ||
    q.includes('context') ||
    q.includes('window') ||
    q.includes('budget') ||
    q.includes('fastapi')
  ) {
    const project = PROJECTS.find((p) => p.id === 'ai-study-assistant')!;
    const snippet = SNIPPET_DATA.context_manager;

    if (mode === 'technical') {
      return {
        content: `For ${project.title}, I structured conversation state using a Pydantic ContextBudget model (default max_tokens=4096). Before hitting the model via FastAPI (POST /api/v1/study/explain), assemble() injects the system study rubric, prunes older turns to retain the 6 most recent messages, and appends the new user query.\n\nThis avoids unbounded chat dumps that pollute reasoning or blow past local context limits. Next up is hybrid semantic retrieval and dynamic pruning.`,
        source: `portfolioData.ts · ${snippet.fileName}`,
        isLiveApi: false,
      };
    }

    return {
      content: `${project.title} (${project.status}) is a solo project where I act as Developer & AI Architect. I'm building the FastAPI service layer, prompt workflows, context management, and conversation state persistence to help learners break down technical concepts.\n\nRight now, the core backend and prompt workflows are active, with a focus on keeping multi-turn conversations structured within context budgets.`,
      source: 'portfolioData.ts · AI Study Assistant',
      isLiveApi: false,
    };
  }

  // Agentic AI Lab / loops / guardrails / evals / LangGraph / MCP
  if (
    q.includes('agent') ||
    q.includes('loop') ||
    q.includes('guardrail') ||
    q.includes('eval') ||
    q.includes('langgraph') ||
    q.includes('mcp') ||
    q.includes('tool')
  ) {
    const project = PROJECTS.find((p) => p.id === 'agentic-ai-lab')!;
    const snippet = SNIPPET_DATA.eval_harness;

    if (mode === 'technical') {
      return {
        content: `In ${project.title}, I separate model reasoning from runtime reliability via an explicit harness (agent_runtime.py + eval_harness.py).\n\nTo prevent infinite tool-call loops and unsafe actions, validate_agent_step() enforces two deterministic checks before executing any call:\n1. Step budget guard: raises RuntimeError if step_index >= max_steps.\n2. Tool allowlist check: raises PermissionError if tool_name is not in allowed_tools.\n\nFrom there, I'm exploring LangGraph state graphs for clearer control flow than unconstrained agent loops, plus MCP servers for standardized tool discovery.`,
        source: `portfolioData.ts · ${snippet.fileName}`,
        isLiveApi: false,
      };
    }

    return {
      content: `${project.title} is my ongoing research workspace for testing Agentic AI patterns — including tool calling, context engineering, LangGraph orchestration, and deterministic guardrails.\n\nMy core takeaway so far: an AI system's reliability depends as much on the runtime harness around the model (step budgets, validation, evals) as on the model itself.`,
      source: 'portfolioData.ts · Agentic AI Lab',
      isLiveApi: false,
    };
  }

  // CLIF / System Design / Schema / PostgreSQL
  if (
    q.includes('clif') ||
    q.includes('college') ||
    q.includes('schema') ||
    q.includes('postgres') ||
    q.includes('system design')
  ) {
    const project = PROJECTS.find((p) => p.id === 'clif')!;
    return {
      content: `${project.title} (${project.status}) is a student-focused platform connecting academic resources, course hubs, discussions, and campus info.\n\nMy focus so far has been core architecture planning, resource taxonomy, and REST API / PostgreSQL schema modeling. The main design challenge is keeping the data model modular enough to scale cleanly across different university departments without rigid coupling.`,
      source: 'portfolioData.ts · CLIF: College Life Simplified',
      isLiveApi: false,
    };
  }

  // Tech stack / skills
  if (
    q.includes('stack') ||
    q.includes('skill') ||
    q.includes('tech') ||
    q.includes('language') ||
    q.includes('framework')
  ) {
    return formatTechStackReply(mode);
  }

  // Background / experience / education / contact / about
  if (
    q.includes('about') ||
    q.includes('background') ||
    q.includes('who') ||
    q.includes('student') ||
    q.includes('resume') ||
    q.includes('contact') ||
    q.includes('hire') ||
    q.includes('experience')
  ) {
    return {
      content: `I'm Anshul Prajapati, a 3rd Year B.Tech Computer Science Engineering student focused on AI Engineering, LLMs, and Agentic AI.\n\nMy engineering workflow follows four steps: Understand → Architect → Implement → Validate. You can explore my code at ${SOCIAL_LINKS.github} or reach me directly at ${SOCIAL_LINKS.emailRaw}.`,
      source: 'portfolioData.ts · SOCIAL_LINKS',
      isLiveApi: false,
    };
  }

  // Learning journey / roadmap
  if (q.includes('learn') || q.includes('journey') || q.includes('roadmap')) {
    const implemented = JOURNEY_TOPICS.filter((t) => t.status === 'IMPLEMENTED')
      .map((t) => t.title)
      .join(', ');
    const inProgress = JOURNEY_TOPICS.filter((t) => t.status === 'IN PROGRESS')
      .map((t) => t.title)
      .join(', ');
    return {
      content: `I track 12 AI Engineering tracks honestly by status:\n\n• Implemented: ${implemented}\n• In Progress: ${inProgress}\n\nNext planned milestones include Model Context Protocol (MCP), Agent-to-Agent communication, AI security guardrails, and evaluation suites.`,
      source: 'portfolioData.ts · JOURNEY_TOPICS',
      isLiveApi: false,
    };
  }

  // Default helpful grounded reply
  return {
    content:
      mode === 'technical'
        ? `I'm running in preview mode backed by portfolioData.ts while the FastAPI RAG service is prepared. Try asking about the Red Thread Ollama streaming pipeline, ContextBudget state management, deterministic loop guardrails in Agentic AI Lab, or the CLIF schema design.`
        : `I'm currently answering in preview mode from Anshul's portfolio record (portfolioData.ts). You can ask about Red Thread AI Detective, AI Study Assistant, Agentic AI Lab, CLIF, his tech stack, or his learning roadmap.`,
    source: 'portfolioData.ts · Overview',
    isLiveApi: false,
  };
}

export async function sendInterviewMessage(
  query: string,
  mode: InterviewMode,
  history: InterviewMessage[]
): Promise<InterviewReply> {
  const apiBase = getApiBaseUrl();

  if (apiBase) {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch(`${apiBase}/api/interview`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query,
          mode,
          history: history.slice(-8).map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = (await response.json()) as {
        reply?: unknown;
        content?: unknown;
        source?: unknown;
      };
      const text =
        typeof data.reply === 'string'
          ? data.reply
          : typeof data.content === 'string'
            ? data.content
            : '';

      if (text) {
        return {
          content: text,
          source:
            typeof data.source === 'string' && data.source.trim()
              ? data.source.trim()
              : 'FastAPI RAG Backend',
          isLiveApi: true,
        };
      }
      throw new Error('Malformed API payload');
    } catch {
      const fallback = getMockInterviewReply(query, mode);
      return {
        ...fallback,
        content: `${fallback.content}\n\n(Note: Live RAG endpoint could not be reached, showing preview fallback.)`,
      };
    } finally {
      window.clearTimeout(timeoutId);
    }
  }

  // Smooth simulated latency for natural preview interaction
  await new Promise((resolve) => window.setTimeout(resolve, 680));
  return getMockInterviewReply(query, mode);
}
