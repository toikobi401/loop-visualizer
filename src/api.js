// Biên dịch một vòng lặp for thành "storyboard" — danh sách các bước (steps).
// Hỗ trợ nhiều nhà cung cấp: Anthropic (Claude) và mọi nguồn OpenAI-compatible
// (Groq, OpenRouter, OpenAI, custom...).
//
// AI KHÔNG vẽ ảnh. Nó chỉ trả JSON mô tả trạng thái từng bước; phần "sinh động"
// do React + framer-motion đảm nhiệm ở client.

// JSON Schema ràng buộc đầu ra (dùng cho structured outputs của Anthropic).
const STORYBOARD_SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    title: { type: "string", description: "Tên ngắn gọn của vòng lặp" },
    summary: { type: "string", description: "1-2 câu mô tả mục tiêu vòng lặp" },
    code: { type: "array", items: { type: "string" }, description: "Mã nguồn tách theo dòng" },
    arrayName: { type: "string", description: "Tên mảng đang duyệt, rỗng nếu không có" },
    steps: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          lineIndex: { type: "integer" },
          phase: { type: "string", enum: ["init", "condition", "body", "update", "exit"] },
          narration: { type: "string" },
          variables: {
            type: "array",
            items: {
              type: "object",
              additionalProperties: false,
              properties: {
                name: { type: "string" },
                value: { type: "string" },
                changed: { type: "boolean" },
              },
              required: ["name", "value", "changed"],
            },
          },
          array: {
            type: "object",
            additionalProperties: false,
            properties: {
              values: { type: "array", items: { type: "string" } },
              pointerIndex: { type: "integer" },
              highlightIndices: { type: "array", items: { type: "integer" } },
            },
            required: ["values", "pointerIndex", "highlightIndices"],
          },
          output: { type: "string" },
        },
        required: ["lineIndex", "phase", "narration", "variables", "array", "output"],
      },
    },
  },
  required: ["title", "summary", "code", "arrayName", "steps"],
};

const RULES = `Bạn là một "trình biên dịch trực quan" cho vòng lặp for. Người dùng đưa một đoạn vòng lặp for (JS, Python, C/C++, Java...) hoặc mô tả bằng lời. Hãy MÔ PHỎNG việc thực thi và xuất ra "storyboard" gồm các bước nhỏ.

QUY TẮC:
1. Tách "code" thành từng dòng đã chuẩn hoá thụt lề. lineIndex (0-based) trỏ tới dòng đang chạy.
2. Sinh step theo ĐÚNG trình tự máy chạy: init → condition → body (có thể nhiều step) → update → condition... → khi điều kiện sai thì exit.
3. Mỗi step chỉ thể hiện MỘT hành động nhỏ để hoạt cảnh mượt.
4. "variables" liệt kê TẤT CẢ biến quan trọng kèm giá trị sau step; changed=true cho biến vừa đổi.
5. Nếu duyệt mảng: điền "array.values", "pointerIndex" = vị trí biến đếm trỏ tới, "highlightIndices" = phần tử đã xử lý xong. Nếu không có mảng: values=[], pointerIndex=-1, highlightIndices=[].
6. "output" = nội dung console TÍCH LUỸ (cộng dồn) tới step đó, dùng \\n để xuống dòng. Rỗng nếu chưa in gì.
7. "narration" viết bằng tiếng Việt, ngắn gọn, đúng bản chất.
8. Tổng số step tối đa khoảng 80. Vòng lặp dài thì mô phỏng đầy đủ vài vòng đầu rồi tóm tắt trung thực.`;

// Anthropic dùng structured outputs nên không cần mô tả schema trong prompt.
const SYSTEM_ANTHROPIC = RULES + `\n\nChỉ trả về JSON đúng schema, không thêm lời dẫn.`;

// OpenAI-compatible: mô tả rõ cấu trúc JSON trong prompt + bật JSON mode.
const SYSTEM_OPENAI =
  RULES +
  `\n\nTrả về DUY NHẤT một object JSON (không bọc trong markdown, không lời dẫn) đúng cấu trúc:
{
  "title": string,
  "summary": string,
  "code": string[],
  "arrayName": string,
  "steps": [
    {
      "lineIndex": number,
      "phase": "init" | "condition" | "body" | "update" | "exit",
      "narration": string,
      "variables": [ { "name": string, "value": string, "changed": boolean } ],
      "array": { "values": string[], "pointerIndex": number, "highlightIndices": number[] },
      "output": string
    }
  ]
}`;

const USER_PREFIX = "Hãy mô hình hóa vòng lặp for sau đây:\n\n";

// ---- Anthropic (Claude) ----
async function callAnthropic({ baseURL, apiKey, model, userInput }) {
  const res = await fetch(baseURL, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
      "anthropic-dangerous-direct-browser-access": "true",
    },
    body: JSON.stringify({
      model,
      max_tokens: 16000,
      system: SYSTEM_ANTHROPIC,
      messages: [{ role: "user", content: USER_PREFIX + userInput }],
      output_config: { format: { type: "json_schema", schema: STORYBOARD_SCHEMA } },
    }),
  });

  if (!res.ok) throw await httpError(res);
  const data = await res.json();
  if (data.stop_reason === "refusal")
    throw new Error("Mô hình đã từ chối yêu cầu này vì lý do an toàn.");
  const textBlock = (data.content || []).find((b) => b.type === "text");
  if (!textBlock) throw new Error("Phản hồi không chứa nội dung văn bản.");
  return textBlock.text;
}

// ---- OpenAI-compatible (Groq, OpenRouter, OpenAI, custom) ----
async function callOpenAI({ baseURL, apiKey, model, userInput }) {
  const res = await fetch(baseURL, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.3,
      max_tokens: 8000,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: SYSTEM_OPENAI },
        { role: "user", content: USER_PREFIX + userInput },
      ],
    }),
  });

  if (!res.ok) throw await httpError(res);
  const data = await res.json();
  const content = data?.choices?.[0]?.message?.content;
  if (!content) throw new Error("Phản hồi không chứa nội dung.");
  return content;
}

async function httpError(res) {
  let detail = "";
  try {
    const err = await res.json();
    detail = err?.error?.message || JSON.stringify(err);
  } catch {
    detail = await res.text();
  }
  return new Error(`Lỗi API (${res.status}): ${detail}`);
}

// Một số model bọc JSON trong ```json ... ``` hoặc thêm chữ thừa — gỡ ra trước khi parse.
function extractJson(text) {
  const fence = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  let s = (fence ? fence[1] : text).trim();
  const start = s.indexOf("{");
  const end = s.lastIndexOf("}");
  if (start !== -1 && end !== -1) s = s.slice(start, end + 1);
  return JSON.parse(s);
}

// Bộ điều phối chính.
export async function generateStoryboard({ provider, baseURL, apiKey, model, userInput }) {
  if (!baseURL) throw new Error("Thiếu Base URL cho nhà cung cấp này.");
  const args = { baseURL, apiKey, model, userInput };

  const rawText =
    provider.type === "anthropic" ? await callAnthropic(args) : await callOpenAI(args);

  let storyboard;
  try {
    storyboard = extractJson(rawText);
  } catch {
    throw new Error("Không phân tích được JSON từ phản hồi của mô hình.");
  }
  if (!Array.isArray(storyboard.steps) || storyboard.steps.length === 0)
    throw new Error("Storyboard không có bước nào.");

  // Chuẩn hoá phòng khi model bỏ sót trường (đặc biệt với JSON mode lỏng hơn schema).
  storyboard.code = storyboard.code || [];
  storyboard.arrayName = storyboard.arrayName || "";
  storyboard.steps = storyboard.steps.map((s) => ({
    lineIndex: s.lineIndex ?? 0,
    phase: s.phase || "body",
    narration: s.narration || "",
    variables: Array.isArray(s.variables) ? s.variables : [],
    array: s.array || { values: [], pointerIndex: -1, highlightIndices: [] },
    output: s.output || "",
  }));
  return storyboard;
}
