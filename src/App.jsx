import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { generateStoryboard } from "./api.js";
import { PROVIDERS, getEnvKey, getEnvCustomBaseURL } from "./providers.js";
import CodePanel from "./components/CodePanel.jsx";
import VariablesPanel from "./components/VariablesPanel.jsx";
import ArrayView from "./components/ArrayView.jsx";
import OutputConsole from "./components/OutputConsole.jsx";
import Controls from "./components/Controls.jsx";

const EXAMPLES = [
  {
    name: "Tính tổng mảng",
    code: `let arr = [3, 1, 4, 1, 5, 9];
let sum = 0;
for (let i = 0; i < arr.length; i++) {
  sum += arr[i];
}
console.log(sum);`,
  },
  {
    name: "Giai thừa n!",
    code: `let n = 5;
let kq = 1;
for (let i = 1; i <= n; i++) {
  kq *= i;
}
console.log(kq);`,
  },
  {
    name: "Tìm phần tử lớn nhất",
    code: `let arr = [7, 2, 9, 4, 9, 1];
let max = arr[0];
for (let i = 1; i < arr.length; i++) {
  if (arr[i] > max) max = arr[i];
}
console.log(max);`,
  },
  {
    name: "Đếm ngược",
    code: `for (let i = 5; i >= 1; i--) {
  console.log("Còn " + i);
}
console.log("Hết!");`,
  },
];

const PROVIDER_IDS = Object.keys(PROVIDERS);

export default function App() {
  const [providerId, setProviderId] = useState(
    () => localStorage.getItem("provider") || "anthropic"
  );

  // Key cho từng nhà cung cấp: ưu tiên localStorage, nếu trống thì lấy từ .env.
  const [keys, setKeys] = useState(() => {
    const stored = JSON.parse(localStorage.getItem("api_keys") || "{}");
    const init = {};
    for (const id of PROVIDER_IDS) init[id] = stored[id] || getEnvKey(id) || "";
    return init;
  });

  // Model do người dùng tự thêm, lưu theo từng nhà cung cấp.
  const [customModels, setCustomModels] = useState(
    () => JSON.parse(localStorage.getItem("custom_models") || "{}")
  );

  const [customBaseURL, setCustomBaseURL] = useState(
    () => localStorage.getItem("custom_base_url") || getEnvCustomBaseURL() || ""
  );

  const provider = PROVIDERS[providerId];
  const availableModels = [...provider.models, ...(customModels[providerId] || [])];

  const [model, setModel] = useState(() => {
    const saved = localStorage.getItem("model");
    return saved || availableModels[0] || "";
  });
  const [newModel, setNewModel] = useState("");

  const [input, setInput] = useState(EXAMPLES[0].code);
  const [storyboard, setStoryboard] = useState(null);
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const timerRef = useRef(null);

  // Lưu cấu hình.
  useEffect(() => localStorage.setItem("provider", providerId), [providerId]);
  useEffect(() => localStorage.setItem("api_keys", JSON.stringify(keys)), [keys]);
  useEffect(
    () => localStorage.setItem("custom_models", JSON.stringify(customModels)),
    [customModels]
  );
  useEffect(() => localStorage.setItem("custom_base_url", customBaseURL), [customBaseURL]);
  useEffect(() => localStorage.setItem("model", model), [model]);

  // Khi đổi nhà cung cấp mà model hiện tại không thuộc danh sách → chọn model đầu tiên.
  useEffect(() => {
    if (!availableModels.includes(model)) setModel(availableModels[0] || "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [providerId, customModels]);

  const setKey = (val) => setKeys((k) => ({ ...k, [providerId]: val }));

  const addModel = () => {
    const name = newModel.trim();
    if (!name) return;
    setCustomModels((cm) => {
      const list = cm[providerId] || [];
      if (list.includes(name) || provider.models.includes(name)) return cm;
      return { ...cm, [providerId]: [...list, name] };
    });
    setModel(name);
    setNewModel("");
  };

  const steps = storyboard?.steps || [];
  const total = steps.length;
  const current = steps[step];

  const handleGenerate = useCallback(async () => {
    const apiKey = keys[providerId];
    const baseURL = provider.custom ? customBaseURL.trim() : provider.baseURL;
    if (!apiKey?.trim()) {
      setError(`Vui lòng nhập API key cho ${provider.label}.`);
      return;
    }
    if (provider.custom && !baseURL) {
      setError("Vui lòng nhập Base URL cho nhà cung cấp tùy chỉnh.");
      return;
    }
    if (!model) {
      setError("Vui lòng chọn hoặc thêm một model.");
      return;
    }
    if (!input.trim()) {
      setError("Vui lòng nhập vòng lặp for cần mô hình hóa.");
      return;
    }
    setLoading(true);
    setError("");
    setPlaying(false);
    try {
      const sb = await generateStoryboard({
        provider,
        baseURL,
        apiKey: apiKey.trim(),
        model,
        userInput: input,
      });
      setStoryboard(sb);
      setStep(0);
    } catch (e) {
      setError(e.message || String(e));
      setStoryboard(null);
    } finally {
      setLoading(false);
    }
  }, [keys, providerId, provider, customBaseURL, model, input]);

  // Autoplay.
  useEffect(() => {
    if (!playing) return;
    if (step >= total - 1) {
      setPlaying(false);
      return;
    }
    timerRef.current = setTimeout(() => setStep((s) => Math.min(s + 1, total - 1)), 1100 / speed);
    return () => clearTimeout(timerRef.current);
  }, [playing, step, total, speed]);

  const go = (target) => {
    setPlaying(false);
    setStep(Math.max(0, Math.min(target, total - 1)));
  };

  // Phím tắt.
  useEffect(() => {
    const onKey = (e) => {
      if (!storyboard) return;
      if (e.target.tagName === "TEXTAREA" || e.target.tagName === "INPUT") return;
      if (e.key === "ArrowRight") go(step + 1);
      else if (e.key === "ArrowLeft") go(step - 1);
      else if (e.key === " ") {
        e.preventDefault();
        setPlaying((p) => !p);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [storyboard, step, total]);

  return (
    <div className="app">
      <header className="app-header">
        <h1>🔁 Mô hình hóa vòng lặp For bằng AI</h1>
        <p className="subtitle">
          Nhập một vòng lặp <code>for</code> — AI sẽ dựng kịch bản từng bước, ráp vào các
          component có sẵn để tạo hoạt cảnh sinh động. Hỗ trợ nhiều nguồn API và tự chọn model.
        </p>
      </header>

      <section className="config-bar">
        <div className="field">
          <label>Nhà cung cấp</label>
          <select value={providerId} onChange={(e) => setProviderId(e.target.value)}>
            {PROVIDER_IDS.map((id) => (
              <option key={id} value={id}>
                {PROVIDERS[id].label}
              </option>
            ))}
          </select>
        </div>

        <div className="field key-field">
          <label>API Key · {provider.label}</label>
          <input
            type="password"
            placeholder={provider.keyHint}
            value={keys[providerId] || ""}
            onChange={(e) => setKey(e.target.value)}
          />
        </div>

        {provider.custom && (
          <div className="field key-field">
            <label>Base URL (OpenAI-compatible)</label>
            <input
              type="text"
              placeholder="https://.../v1/chat/completions"
              value={customBaseURL}
              onChange={(e) => setCustomBaseURL(e.target.value)}
            />
          </div>
        )}
      </section>

      <section className="config-bar">
        <div className="field model-field">
          <label>Model</label>
          <select value={model} onChange={(e) => setModel(e.target.value)}>
            {availableModels.length === 0 && <option value="">(chưa có model — thêm bên phải)</option>}
            {availableModels.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>
        <div className="field add-model-field">
          <label>Thêm model tùy chỉnh</label>
          <div className="add-model-row">
            <input
              type="text"
              placeholder="vd: llama-3.1-70b, gpt-4o..."
              value={newModel}
              onChange={(e) => setNewModel(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addModel()}
            />
            <button onClick={addModel} className="add-model-btn">
              ➕ Thêm
            </button>
          </div>
        </div>
      </section>

      {!provider.browserOk && (
        <div className="warn-box">
          ⚠️ {provider.label} thường chặn gọi trực tiếp từ trình duyệt (CORS). Nếu gặp lỗi
          mạng, hãy dùng nguồn hỗ trợ browser (Anthropic, Groq, OpenRouter) hoặc dựng backend proxy.
        </div>
      )}

      <section className="input-section">
        <div className="input-head">
          <label>Vòng lặp for cần mô hình hóa</label>
          <div className="examples">
            {EXAMPLES.map((ex) => (
              <button key={ex.name} className="example-chip" onClick={() => setInput(ex.code)}>
                {ex.name}
              </button>
            ))}
          </div>
        </div>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          spellCheck={false}
          rows={8}
        />
        <button className="generate-btn" onClick={handleGenerate} disabled={loading}>
          {loading ? "⏳ AI đang dựng mô hình..." : "✨ Tạo mô hình"}
        </button>
        {error && <div className="error-box">⚠️ {error}</div>}
      </section>

      {storyboard && current && (
        <section className="stage">
          <div className="stage-head">
            <h2>{storyboard.title}</h2>
            <p className="stage-summary">{storyboard.summary}</p>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              className="narration"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3 }}
            >
              <span className="narration-step mono">#{step + 1}</span>
              {current.narration}
            </motion.div>
          </AnimatePresence>

          <div className="stage-grid">
            <CodePanel code={storyboard.code} activeLine={current.lineIndex} phase={current.phase} />
            <div className="stage-right">
              <VariablesPanel variables={current.variables} />
              <ArrayView
                name={storyboard.arrayName}
                values={current.array.values}
                pointerIndex={current.array.pointerIndex}
                highlightIndices={current.array.highlightIndices}
              />
              <OutputConsole output={current.output} />
            </div>
          </div>

          <Controls
            step={step}
            total={total}
            playing={playing}
            speed={speed}
            onFirst={() => go(0)}
            onPrev={() => go(step - 1)}
            onPlayPause={() => setPlaying((p) => !p)}
            onNext={() => go(step + 1)}
            onLast={() => go(total - 1)}
            onSpeed={setSpeed}
          />
          <p className="hint">
            Mẹo: dùng phím <kbd>←</kbd> <kbd>→</kbd> để tua, <kbd>Space</kbd> để chạy/dừng.
          </p>
        </section>
      )}
    </div>
  );
}
