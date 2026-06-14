// Cấu hình các nhà cung cấp API.
//
// Có 2 "shape" gọi API:
//   - "anthropic": dùng /v1/messages + structured outputs (Claude).
//   - "openai":    chuẩn OpenAI chat/completions (Groq, OpenAI, OpenRouter, custom...).
//
// "envKey" là tên biến trong file .env (phải có tiền tố VITE_ để Vite nạp vào client).
// "browserOk" = true nghĩa là nhà cung cấp cho phép gọi trực tiếp từ trình duyệt (CORS).

export const PROVIDERS = {
  anthropic: {
    label: "Anthropic (Claude)",
    type: "anthropic",
    baseURL: "https://api.anthropic.com/v1/messages",
    envKey: "VITE_ANTHROPIC_API_KEY",
    keyHint: "sk-ant-...",
    browserOk: true,
    models: ["claude-opus-4-8", "claude-sonnet-4-6", "claude-haiku-4-5"],
  },
  groq: {
    label: "Groq",
    type: "openai",
    baseURL: "https://api.groq.com/openai/v1/chat/completions",
    envKey: "VITE_GROQ_API_KEY",
    keyHint: "gsk_...",
    browserOk: true,
    models: [
      "llama-3.3-70b-versatile",
      "llama-3.1-8b-instant",
      "openai/gpt-oss-120b",
      "openai/gpt-oss-20b",
      "moonshotai/kimi-k2-instruct",
      "qwen/qwen3-32b",
    ],
  },
  mistral: {
    label: "Mistral AI",
    type: "openai",
    baseURL: "https://api.mistral.ai/v1/chat/completions",
    envKey: "VITE_MISTRAL_API_KEY",
    keyHint: "API key Mistral",
    browserOk: true,
    models: [
      "mistral-large-latest",
      "mistral-small-latest",
      "codestral-latest",
      "open-mistral-nemo",
      "ministral-8b-latest",
      "magistral-small-latest",
    ],
  },
  openrouter: {
    label: "OpenRouter",
    type: "openai",
    baseURL: "https://openrouter.ai/api/v1/chat/completions",
    envKey: "VITE_OPENROUTER_API_KEY",
    keyHint: "sk-or-...",
    browserOk: true,
    models: [
      "anthropic/claude-sonnet-4.6",
      "google/gemini-2.0-flash-001",
      "meta-llama/llama-3.3-70b-instruct",
      "deepseek/deepseek-chat",
    ],
  },
  openai: {
    label: "OpenAI",
    type: "openai",
    baseURL: "https://api.openai.com/v1/chat/completions",
    envKey: "VITE_OPENAI_API_KEY",
    keyHint: "sk-...",
    browserOk: false, // OpenAI thường chặn gọi trực tiếp từ trình duyệt (cần backend proxy)
    models: ["gpt-4o", "gpt-4o-mini"],
  },
  custom: {
    label: "Tùy chỉnh (OpenAI-compatible)",
    type: "openai",
    baseURL: "", // người dùng tự nhập trên UI
    envKey: "VITE_CUSTOM_API_KEY",
    keyHint: "API key của bạn",
    browserOk: true,
    custom: true,
    models: [],
  },
};

// Đọc key mặc định từ .env (nếu có). import.meta.env được Vite nạp lúc build.
export function getEnvKey(providerId) {
  const p = PROVIDERS[providerId];
  if (!p) return "";
  return import.meta.env[p.envKey] || "";
}

// Base URL custom đọc từ .env nếu có.
export function getEnvCustomBaseURL() {
  return import.meta.env.VITE_CUSTOM_BASE_URL || "";
}
