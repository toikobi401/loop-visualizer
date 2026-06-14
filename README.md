# 🔁 Mô hình hóa vòng lặp For bằng AI

Trang web tĩnh (React + Vite) giúp **mô hình hóa trực quan một vòng lặp `for`**. Bạn nhập
một đoạn vòng lặp bất kỳ, AI (Claude) sẽ phân tích và trả về một **kịch bản từng bước
(storyboard)**; giao diện ráp các **component dựng sẵn** lại thành hoạt cảnh động, có nút
điều khiển để bạn tự nhảy qua từng vòng lặp.

## Ý tưởng kiến trúc

- **AI không vẽ ảnh.** Nó trả về JSON mô tả trạng thái từng bước (dòng code đang chạy,
  giá trị các biến, vị trí con trỏ trên mảng, nội dung console...).
- Phần "sinh động" do **React + framer-motion** đảm nhiệm ở client, qua các module:
  - `CodePanel` — làm nổi dòng code đang chạy + nhãn pha (init/condition/body/update/exit)
  - `VariablesPanel` — hộp biến, lóe sáng khi giá trị đổi
  - `ArrayView` — mảng với con trỏ (mũi tên) trượt mượt
  - `OutputConsole` — kết quả in ra, tích luỹ dần
  - `Controls` — nút Lùi / Chạy / Tiến, tua, chỉnh tốc độ
- Đầu ra của AI được ràng buộc bằng **structured outputs** (JSON Schema) nên luôn parse an toàn.

## Chạy thử

```bash
cd loop-visualizer
npm install
npm run dev
```

Mở đường link Vite in ra (mặc định `http://localhost:5173`).

### Build ra file tĩnh để deploy

```bash
npm run build      # tạo thư mục dist/
npm run preview    # xem thử bản build
```

Thư mục `dist/` là web tĩnh thuần — deploy được lên GitHub Pages, Netlify, Vercel...

## Đa dạng nhà cung cấp API

Hỗ trợ nhiều nguồn, chọn ngay trên UI:

| Nhà cung cấp | Loại | Gọi trực tiếp từ browser |
|---|---|---|
| **Anthropic (Claude)** | native messages | ✅ |
| **Groq** | OpenAI-compatible | ✅ |
| **Mistral AI** | OpenAI-compatible | ✅ |
| **OpenRouter** | OpenAI-compatible | ✅ |
| **OpenAI** | OpenAI-compatible | ❌ (cần proxy) |
| **Tùy chỉnh** | OpenAI-compatible | tùy endpoint |

> Mọi nguồn OpenAI-compatible (Together, DeepSeek, LM Studio nội bộ...) đều dùng được
> qua mục **Tùy chỉnh**: nhập Base URL `https://.../v1/chat/completions` + key.

## Lưu key trong file `.env`

1. Copy `.env.example` → `.env`, điền key cho (các) nguồn bạn dùng. Biến **bắt buộc** có
   tiền tố `VITE_`, ví dụ:
   ```
   VITE_GROQ_API_KEY=gsk_...
   VITE_ANTHROPIC_API_KEY=sk-ant-...
   ```
2. App tự nạp key từ `.env` khi khởi động. Bạn vẫn có thể nhập/ghi đè key ngay trên UI
   (lưu vào `localStorage`).

> ⚠️ Vite nhúng biến `VITE_*` vào bundle phía client → key sẽ lộ trong file JS đã build.
> Chỉ dùng cho học tập/local. **Không** commit `.env` (đã có trong `.gitignore`) và không
> dùng key sản phẩm cho web công khai — khi đó hãy dựng backend proxy.

## Cách dùng

1. Chọn **nhà cung cấp** → nhập/điền **API key** (tự nạp từ `.env` nếu có).
2. Chọn **model** từ danh sách, hoặc gõ tên model bất kỳ vào ô **Thêm model tùy chỉnh** → **➕ Thêm**.
3. Nhập vòng lặp `for` (hoặc bấm ví dụ mẫu) → **✨ Tạo mô hình**.
4. Dùng thanh điều khiển hoặc phím `←` `→` để nhảy bước, `Space` để chạy tự động.
