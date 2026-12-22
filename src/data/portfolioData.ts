export type SnippetId =
  | 'agent_runtime'
  | 'ollama_pipeline'
  | 'context_manager'
  | 'eval_harness';

export interface SnippetItem {
  id: SnippetId;
  fileName: string;
  description: string;
  tag: string;
  raw: string;
  trace: string[];
}

export type JourneyStatus = 'IMPLEMENTED' | 'LEARNED' | 'IN PROGRESS' | 'PLANNED';

export interface JourneyTopic {
  title: string;
  status: JourneyStatus;
  concept: string;
  tech: string;
  learned: string;
  implemented: string;
  project: string;
  future: string;
}

export interface ProjectItem {
  id: string;
  eyebrow: string;
  status: 'IMPLEMENTED' | 'IN PROGRESS' | 'PROPOSED + PROTOTYPE' | 'EXPERIMENTAL';
  statusVariant: 'primary' | 'warning' | 'neutral';
  title: string;
  summary: string;
  details: {
    leadLabel?: string;
    leadValue?: string;
    leadAccent?: string;
    rows: Array<{ label: string; text: string; mutedNote?: string }>;
  };
  tags: string[];
  terminal: {
    file: string;
    stateLabel: string;
    stateColor: 'success' | 'primary' | 'neutral';
    line1: string;
    line2: string;
    line2Color: 'accent' | 'success' | 'neutral';
    footerRight: string;
    snippetId?: SnippetId;
  };
}

export interface SkillGroup {
  title: string;
  icon: 'code' | 'brain' | 'tree' | 'server' | 'wrench' | 'database';
  items: Array<{ name: string; usage?: string; highlight?: string; primary?: boolean }>;
}

export const SOCIAL_LINKS = {
  github: 'https://github.com/Anshul036',
  linkedin: 'https://www.linkedin.com/in/anshul-prajapati-a60340336/',
  email: 'mailto:anshulp0369@gmail.com',
  emailRaw: 'anshulp0369@gmail.com',
  resumeMailto:
    'mailto:anshulp0369@gmail.com?subject=Resume%20Request%20-%20Anshul%20Prajapati',
};

export const SNIPPET_DATA: Record<SnippetId, SnippetItem> = {
  agent_runtime: {
    id: 'agent_runtime',
    fileName: 'agent_runtime.py',
    description: 'Agent Harness & async tool-calling execution loop',
    tag: 'Python 3.12 • Asyncio',
    raw: `from dataclasses import dataclass
from context_manager import ContextWindow
from llm_client import OllamaProvider, ToolRegistry

@dataclass
class AgentHarness:
    model: OllamaProvider
    context: ContextWindow
    tools: ToolRegistry

    async def run_step(self, query: str) -> dict:
        prompt = self.context.assemble(query)
        response = await self.model.generate(
            prompt=prompt,
            tools=self.tools.schemas()
        )
        if response.tool_call:
            result = await self.tools.execute(response.tool_call)
            self.context.append_observation(result)
        return {"status": "verified", "output": response.text}`,
    trace: [
      '[step 1] AgentHarness initialized (model=ollama/llama3, tools=3)',
      '[step 2] ContextWindow assembled within token budget',
      "[step 3] Model returned tool_call: search_architecture_notes(query='MCP')",
      '[step 4] Tool observation appended to context state',
      "[step 5] Step returned status='verified'",
    ],
  },
  ollama_pipeline: {
    id: 'ollama_pipeline',
    fileName: 'ollama_pipeline.py',
    description:
      'Red Thread AI Detective — Local Ollama streaming & inference metrics',
    tag: 'Ollama • Streaming',
    raw: `import time
from typing import AsyncIterator

async def stream_interrogation(suspect_id: str, prompt: str) -> AsyncIterator[str]:
    start = time.perf_counter()
    token_count = 0
    async for chunk in ollama_client.chat_stream(
        model="llama3:8b",
        messages=[{"role": "system", "content": f"persona:{suspect_id}"}, {"role": "user", "content": prompt}],
        options={"temperature": 0.4}
    ):
        token_count += 1
        yield chunk["message"]["content"]
    elapsed = time.perf_counter() - start
    metrics.log(suspect=suspect_id, tokens=token_count, tok_per_sec=round(token_count / elapsed, 1))`,
    trace: [
      "[step 1] Loaded suspect persona: 'suspect_03_archivist'",
      '[step 2] Connected to local Ollama runtime (llama3:8b)',
      '[step 3] Streaming response chunks to client SSE',
      '[step 4] Stream finished; token count and elapsed time logged',
      '[step 5] Inference metrics saved',
    ],
  },
  context_manager: {
    id: 'context_manager',
    fileName: 'context_manager.py',
    description:
      'AI Study Assistant — Stateful context budget & conversation compression',
    tag: 'FastAPI • Context Engineering',
    raw: `from pydantic import BaseModel

class ContextBudget(BaseModel):
    max_tokens: int = 4096
    system_prompt: str
    history: list[dict]

    def assemble(self, user_query: str) -> list[dict]:
        messages = [{"role": "system", "content": self.system_prompt}]
        recent = self.history[-6:]
        messages.extend(recent)
        messages.append({"role": "user", "content": user_query})
        return messages`,
    trace: [
      '[step 1] ContextBudget validated via Pydantic (max_tokens=4096)',
      '[step 2] Retained 6 most recent conversation messages',
      '[step 3] System study rubric prepended',
      '[step 4] Payload ready for POST /api/v1/study/explain',
    ],
  },
  eval_harness: {
    id: 'eval_harness',
    fileName: 'eval_harness.py',
    description:
      'Agentic AI Lab — Deterministic guardrail & loop-budget evaluator',
    tag: 'Evals • Guardrails',
    raw: `def validate_agent_step(step_index: int, max_steps: int, tool_name: str, allowed_tools: set[str]) -> bool:
    if step_index >= max_steps:
        raise RuntimeError(f"Loop guard triggered at step {step_index}")
    if tool_name not in allowed_tools:
        raise PermissionError(f"Blocked unapproved tool: {tool_name}")
    return True`,
    trace: [
      '[step 1] Checked step budget against max_steps',
      "[step 2] Checked tool name against allowed_tools",
      '[step 3] Returned True when both checks pass',
    ],
  },
};

export const SNIPPET_ORDER: SnippetId[] = [
  'agent_runtime',
  'ollama_pipeline',
  'context_manager',
  'eval_harness',
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'red-thread',
    eyebrow: 'PROJECT 01 • AI / LLM Engineering',
    status: 'IMPLEMENTED',
    statusVariant: 'primary',
    title: 'Red Thread AI Detective',
    summary:
      'An AI-powered detective application involving local LLM inference and intelligent interrogation workflows.',
    details: {
      leadLabel: 'My Role:',
      leadValue: 'LLM Integration Team Lead',
      leadAccent: 'text-accent',
      rows: [
        {
          label: 'My Contribution:',
          text: 'Python backend integration, Ollama local LLM inference, prompt engineering, generation pipelines, streaming responses, and inference metrics.',
          mutedNote: '(Team handled UI/frontend and game narrative state.)',
        },
        {
          label: 'Key Challenge:',
          text: 'Maintaining low-latency token streaming and consistent character personas on local hardware.',
        },
      ],
    },
    tags: ['Python', 'Ollama', 'Local LLM Inference', 'Streaming'],
    terminal: {
      file: 'ollama_pipeline.py',
      stateLabel: 'stream: active',
      stateColor: 'success',
      line1: '$ ollama run suspect-interrogation',
      line2: '> streaming tokens... inference_metrics logged',
      line2Color: 'accent',
      footerRight: 'Repo link on profile',
      snippetId: 'ollama_pipeline',
    },
  },
  {
    id: 'ai-study-assistant',
    eyebrow: 'PROJECT 02 • AI Application / Agentic AI',
    status: 'IN PROGRESS',
    statusVariant: 'warning',
    title: 'AI Study Assistant',
    summary:
      'An intelligent learning assistant designed to help users understand technical concepts and interact with AI-powered learning workflows.',
    details: {
      leadLabel: 'Status:',
      leadValue: 'Core Backend & Prompt Workflows Active',
      leadAccent: 'text-warning',
      rows: [
        {
          label: 'My Role:',
          text: 'Solo Developer & AI Architect — FastAPI service design, prompt engineering, context management, and conversation state persistence.',
        },
        {
          label: 'Key Challenge:',
          text: 'Structuring multi-turn conversation state without exceeding context window budgets.',
        },
      ],
    },
    tags: ['Python', 'FastAPI', 'Context Management', 'Prompt Engineering'],
    terminal: {
      file: 'POST /api/v1/study/explain',
      stateLabel: 'stateful',
      stateColor: 'primary',
      line1: '{ "topic": "Context Engineering", "state": "loaded" }',
      line2: '> 200 OK — structured explanation generated',
      line2Color: 'success',
      footerRight: 'Active development',
      snippetId: 'context_manager',
    },
  },
  {
    id: 'clif',
    eyebrow: 'PROJECT 03 • Full-Stack / Student Tech',
    status: 'PROPOSED + PROTOTYPE',
    statusVariant: 'neutral',
    title: 'CLIF: College Life Simplified',
    summary:
      'A student-focused platform intended to simplify college life by connecting academic resources, student communities and campus information.',
    details: {
      rows: [
        {
          label: 'Implemented:',
          text: 'Core architecture planning, resource taxonomy, and initial UI/data schema exploration.',
        },
        {
          label: 'Proposed Features:',
          text: 'Course management, exam preparation hubs, learning resources, student discussions, and campus info.',
        },
        {
          label: 'Key Challenge:',
          text: 'Designing a modular schema that scales across diverse university departments and student workflows.',
        },
      ],
    },
    tags: ['System Design', 'REST APIs', 'PostgreSQL'],
    terminal: {
      file: 'clif_roadmap.md',
      stateLabel: 'architecture',
      stateColor: 'neutral',
      line1: '[x] Domain & schema modeling',
      line2: '[ ] Course & discussion modules (Planned)',
      line2Color: 'neutral',
      footerRight: 'Concept & design',
    },
  },
  {
    id: 'agentic-ai-lab',
    eyebrow: 'PROJECT 04 • AI Engineering / Research',
    status: 'EXPERIMENTAL',
    statusVariant: 'primary',
    title: 'Agentic AI Lab',
    summary:
      'A technical workspace for exploring and implementing advanced AI Engineering concepts, agent harnesses, and evaluation loops.',
    details: {
      rows: [
        {
          label: 'Active Experiments:',
          text: 'AI Agent development, tool calling, context engineering, and LangGraph orchestration.',
        },
        {
          label: 'Planned Research:',
          text: 'Multi-agent collaboration, MCP servers, agent evaluation, token optimization, and guardrails.',
        },
        {
          label: 'Key Challenge:',
          text: 'Preventing infinite tool-call loops and measuring deterministic agent reliability.',
        },
      ],
    },
    tags: ['LangGraph', 'MCP', 'Tool Calling', 'Guardrails'],
    terminal: {
      file: 'eval_harness.py',
      stateLabel: 'sandbox',
      stateColor: 'primary',
      line1: '[exp] tool_calling_loop • [exp] context_budget',
      line2: '[plan] mcp_a2a_bridge • [plan] guardrail_evals',
      line2Color: 'accent',
      footerRight: 'Ongoing research',
      snippetId: 'eval_harness',
    },
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    title: 'LANGUAGES',
    icon: 'code',
    items: [
      { name: 'Python', usage: 'Red Thread AI Detective & AI Study Assistant', primary: true },
      { name: 'JavaScript', usage: 'Frontend & web tooling' },
      { name: 'SQL', usage: 'CLIF schema design & queries' },
    ],
  },
  {
    title: 'AI & LLM TOOLS',
    icon: 'brain',
    items: [
      { name: 'Ollama', usage: 'Local inference in Red Thread AI Detective', primary: true },
      { name: 'OpenAI API', usage: 'Model API experimentation', primary: true },
      { name: 'Hugging Face', usage: 'Model hub & fundamentals study' },
      { name: 'LangChain', usage: 'Tool-calling prototypes in Agentic AI Lab' },
      { name: 'LangGraph', usage: 'State-graph workflows in Agentic AI Lab' },
      { name: 'MCP', usage: 'Planned local server in Agentic AI Lab' },
    ],
  },
  {
    title: 'BACKEND & DATA',
    icon: 'server',
    items: [
      { name: 'FastAPI', usage: 'Backend service in AI Study Assistant', primary: true },
      { name: 'REST APIs', usage: 'Service design & CLIF architecture', primary: true },
      { name: 'Pydantic', usage: 'Schema validation & context budgets', primary: true },
      { name: 'PostgreSQL', usage: 'CLIF relational database design' },
      { name: 'SQLite', usage: 'Local persistence & prototypes', primary: true },
    ],
  },
  {
    title: 'DEV TOOLING',
    icon: 'wrench',
    items: [
      { name: 'Git & GitHub', usage: 'Version control across all projects', primary: true },
      { name: 'VS Code', usage: 'Primary development environment', primary: true },
      { name: 'Docker', usage: 'Containerization study & setup' },
    ],
  },
];

export const JOURNEY_TOPICS: JourneyTopic[] = [
  {
    title: 'Python and Software Engineering',
    status: 'IMPLEMENTED',
    concept:
      'Building modular, type-safe, maintainable Python backends and async execution pipelines.',
    tech: 'Python, FastAPI, Pydantic, Git, Virtual Environments',
    learned:
      'Async/await concurrency, clean module boundaries, API schema validation, and error handling.',
    implemented:
      'Backend LLM integration and streaming APIs in Red Thread AI Detective & AI Study Assistant.',
    project: 'Red Thread AI Detective & AI Study Assistant',
    future:
      'Advanced design patterns, automated pytest suites, and containerized deployments.',
  },
  {
    title: 'AI Foundations and AI Fluency',
    status: 'LEARNED',
    concept:
      'Understanding transformer architectures, tokenization, embeddings, sampling parameters, and inference mechanics.',
    tech: 'OpenAI API, Ollama, Hugging Face, Transformers',
    learned:
      'How temperature, top-p, context limits, and local vs cloud inference trade-offs affect outputs.',
    implemented:
      'Configured local Ollama model parameters for consistent detective character responses.',
    project: 'Red Thread AI Detective',
    future:
      'Fine-tuning fundamentals and quantization trade-offs for local deployment.',
  },
  {
    title: 'Prompt Engineering and Evaluation',
    status: 'IMPLEMENTED',
    concept:
      'Designing structured system prompts, few-shot templates, and output schemas with repeatable verification.',
    tech: 'Structured Outputs, JSON Mode, System Prompting',
    learned:
      'Role framing, constraint enforcement, and diagnosing prompt drift across model versions.',
    implemented:
      'Interrogation prompt pipelines and study explanation templates.',
    project: 'Red Thread AI Detective & AI Study Assistant',
    future: 'Automated regression test suites for prompt iterations.',
  },
  {
    title: 'Context Engineering',
    status: 'IN PROGRESS',
    concept:
      "Managing what enters the model's context window—memory, retrieval, tool outputs, and state compression.",
    tech: 'Python, FastAPI, Conversation State, RAG Patterns',
    learned:
      'Context pollution degrades reasoning; structured state injection outperforms raw chat dumps.',
    implemented: 'Stateful conversation context tracking in AI Study Assistant.',
    project: 'AI Study Assistant & Agentic AI Lab',
    future: 'Hybrid semantic retrieval and dynamic context pruning.',
  },
  {
    title: 'AI Agents and Agentic Tools',
    status: 'IN PROGRESS',
    concept:
      'Enabling LLMs to reason, select tools, execute actions, and incorporate observations into subsequent steps.',
    tech: 'LangChain, Tool Calling Schemas, Pydantic',
    learned:
      'Deterministic tool schemas and clear error messages are critical for reliable tool selection.',
    implemented: 'Experimental tool-calling prototypes inside Agentic AI Lab.',
    project: 'Agentic AI Lab',
    future:
      'Production-hardened tool registries with retry and fallback policies.',
  },
  {
    title: 'AI Orchestration',
    status: 'IN PROGRESS',
    concept:
      'Coordinating multi-step workflows, conditional routing, state transitions, and human-in-the-loop checkpoints.',
    tech: 'LangGraph, Python Asyncio',
    learned:
      'Graph-based state machines provide clearer control flow than unconstrained agent loops.',
    implemented: 'Early state-graph workflow prototypes in Agentic AI Lab.',
    project: 'Agentic AI Lab',
    future:
      'Persistent checkpointing and resumable long-running agent workflows.',
  },
  {
    title: 'Agent Harness and AI Harness',
    status: 'IN PROGRESS',
    concept:
      'Building the runtime scaffolding around an LLM—loop guards, step budgets, logging, and error recovery.',
    tech: 'Python, Custom Runtime Harnesses',
    learned:
      'The reliability of an AI system depends heavily on the harness around the model, not just the model itself.',
    implemented: 'Inference metrics and pipeline guards in local LLM workflows.',
    project: 'Agentic AI Lab',
    future: 'Standardized harness templates with step-level telemetry.',
  },
  {
    title: 'Model Context Protocol',
    status: 'PLANNED',
    concept:
      'Standardizing how AI applications connect to external data sources, tools, and prompts via MCP.',
    tech: 'Model Context Protocol (MCP), JSON-RPC, Python SDK',
    learned: 'Studied MCP client-server architecture and capability discovery.',
    implemented: 'Planned for upcoming integration inside Agentic AI Lab.',
    project: 'Agentic AI Lab',
    future:
      'Build a custom local MCP server for developer and study workflows.',
  },
  {
    title: 'Agent-to-Agent Communication',
    status: 'PLANNED',
    concept:
      'Structured handoffs, task delegation, and shared state protocols between specialized autonomous agents.',
    tech: 'Multi-Agent Systems, LangGraph',
    learned: 'Studied supervisor-worker and peer delegation architectures.',
    implemented: 'Planned multi-agent research experiments.',
    project: 'Agentic AI Lab',
    future:
      'Implement a two-agent planner/executor prototype with shared verification.',
  },
  {
    title: 'AI Security and Guardrails',
    status: 'PLANNED',
    concept:
      'Protecting AI systems against prompt injection, unsafe tool execution, and unvalidated outputs.',
    tech: 'Input/Output Guardrails, Pydantic Validation',
    learned:
      'Studied threat models for tool-using agents and least-privilege execution.',
    implemented: 'Planned guardrail middleware for Agentic AI Lab.',
    project: 'Agentic AI Lab',
    future:
      'Implement schema validation and sandboxing around all agent tool calls.',
  },
  {
    title: 'Token and Context Optimization',
    status: 'IN PROGRESS',
    concept:
      'Reducing latency and token overhead through concise context assembly, caching, and model routing.',
    tech: 'Inference Metrics, Token Counting, Prompt Compression',
    learned:
      'Measuring token-per-step cost reveals bottlenecks early in agent loops.',
    implemented:
      'Inference timing and token tracking in Red Thread AI Detective.',
    project: 'Red Thread AI Detective & Agentic AI Lab',
    future: 'Automated token-budget enforcement per agent step.',
  },
  {
    title: 'AI Agent Evaluation and Observability',
    status: 'PLANNED',
    concept:
      'Measuring trajectory correctness, tool-call accuracy, latency, and failure modes across agent runs.',
    tech: 'Evaluation Suites, Structured Logging',
    learned: 'Studied trace-based debugging and task-completion benchmarks.',
    implemented: 'Planned evaluation harness in Agentic AI Lab.',
    project: 'Agentic AI Lab',
    future:
      'Build an automated eval runner for comparing prompt and model changes.',
  },
];
