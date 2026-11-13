# Kiến trúc EngCollo

Hai phần độc lập, nói chuyện với nhau qua HTTP + JSON:

```
App (Expo / React Native)  ──POST /v1/feedback──▶  API (Node + Hono)  ──▶  Claude (Anthropic)
        │                    ──POST /v1/reports──▶        │
        └── lưu tiến độ trên máy (AsyncStorage)           └── không lưu câu trả lời; log chỉ ghi số lượng
```

- App **chỉ gọi AI khi người học đã đồng ý** (`aiConsent = granted`) và bản build có `EXPO_PUBLIC_API_URL`. Ngược lại, hoặc khi API lỗi, app dùng ngân hàng cụm từ và bài mẫu (`src/lib/offline.ts`).
- API key của Anthropic **chỉ nằm ở server**, không bao giờ nằm trong app.

## Backend (`server/`): kiến trúc theo tầng

Mỗi tầng một việc, và chỉ phụ thuộc vào tầng bên trong nó:

```
routes ─▶ controllers ─▶ services ─▶ domain (rules, errors)
                              │
                              ├─▶ providers/llm   (interface LlmProvider ← claude.provider)
                              └─▶ repositories    (interface ReportRepository ← log-report.repository)
middleware: request id, security headers, CORS, body limit, rate limit, error handler
main.ts: nơi DUY NHẤT chọn cài đặt cụ thể (Claude, log, bộ đếm trong RAM) và nối chúng lại
```

| Thư mục | Trách nhiệm | Không được làm |
|---|---|---|
| `src/main.ts` | Composition root: đọc env, tạo các đối tượng thật, khởi động server | Chứa logic nghiệp vụ |
| `src/app.ts` | Tạo ứng dụng Hono: middleware chung + gắn routes | Biết Claude hay database |
| `src/routes/` | Bảng URL → hàm controller, có tiền tố phiên bản `/v1` | Kiểm tra dữ liệu, gọi AI |
| `src/controllers/` | Đọc + kiểm tra body (Zod), gọi service, trả JSON + mã HTTP | Viết prompt, quy tắc sản phẩm |
| `src/services/` | Use case: chữa bài (`feedback.service`), nhận báo cáo (`report.service`) | Biết HTTP (Context, status code) |
| `src/domain/` | Quy tắc thuần (tối đa 2 lỗi, 2 cụm, quiz 3 đáp án…) và các lỗi nghiệp vụ có mã | I/O bất kỳ |
| `src/prompts/` | Prompt hệ thống + cách dựng phần prompt theo từng request | Gọi mạng |
| `src/schemas/` | Hợp đồng dữ liệu: request từ app, output bắt buộc của AI, báo cáo | Logic |
| `src/providers/llm/` | `LlmProvider` (interface) + `claude.provider` (Anthropic SDK, đổi lỗi SDK thành lỗi domain) | Biết về bài học |
| `src/repositories/` | `ReportRepository` (interface) + bản ghi ra log | Logic |
| `src/infra/` | Hạ tầng thay được: `RateLimiter` (bản RAM) | |
| `src/middleware/` | Rate limit theo IP, error handler (lỗi → JSON có `error` code) | |
| `src/config/env.ts` | Kiểm tra biến môi trường một lần khi khởi động | |
| `src/lib/logger.ts` | Log JSON; quy tắc: không bao giờ log câu trả lời của người học | |

### Một request đi như thế nào

`POST /v1/feedback` → middleware (request id, CORS, giới hạn 16 KB, rate limit) → `feedback.controller` kiểm tra body bằng `FeedbackRequestSchema` → `feedback.service` dựng prompt, gọi `LlmProvider` với schema output theo `kind` → `applyFeedbackRules` → JSON 200. Lỗi ở bất kỳ đâu → `error-handler` trả `{ error, message }` với mã 400 / 413 / 429 / 502 / 500.

### API

| Method | Path | Mục đích | Mã trả về |
|---|---|---|---|
| GET | `/health` | Kiểm tra sống | 200 |
| POST | `/v1/feedback` | Chữa câu trả lời (`kind`: answer / combine / recall) | 200, 400, 413, 429, 502 |
| POST | `/v1/reports` | Báo cáo câu trả lời AI (chính sách Google Play) | 202, 400 |

### Mở rộng thế nào

- **Đổi model / nhà cung cấp AI:** viết `providers/llm/<ten>.provider.ts` theo `LlmProvider`, đổi một dòng trong `main.ts`. Service không đổi.
- **Thêm database** (lưu báo cáo, tài khoản, thanh toán): viết repository mới theo interface, nối trong `main.ts`.
- **Chạy nhiều server / serverless:** thay `createMemoryRateLimiter` bằng bản dùng Redis / Cloudflare KV.
- **Thêm tính năng** (vd. hỏi tiếp bằng giọng): thêm schema → service → controller → route, mỗi thứ một file, kèm test.
- **Đổi hợp đồng API theo kiểu phá vỡ:** mở `/v2`, giữ `/v1` cho các bản app cũ đang chạy.

### Kiểm thử

`npm --prefix server run check` = typecheck + test. `tests/api.test.ts` chạy cả chuỗi HTTP với model giả (không tốn tiền, không cần mạng); `tests/units.test.ts` kiểm tra env, quy tắc, rate limiter, prompt, schema.

## Frontend (`src/`)

| Thư mục | Trách nhiệm |
|---|---|
| `app/` | Màn hình (Expo Router): onboarding, consent, privacy, 4 tab, `lesson/[id]` |
| `components/` | Giao diện dùng lại: `ui.tsx`, `lesson.tsx`, `fun.tsx` (linh vật, hoạt hình), `choice.tsx` |
| `services/` | Giao tiếp ra ngoài: `api/client.ts` (HTTP + timeout), `feedback.ts` (AI hoặc bài mẫu, kiểm tra đồng ý), `reports.ts` |
| `lib/` | Logic thuần và trạng thái: `logic.ts`, `offline.ts`, `store.ts`, `voice.ts`, `motion.ts`, `types.ts` |
| `data/` | Nội dung: chủ đề, câu hỏi, ngân hàng cụm từ, bài mẫu |
| `config/app.ts` | Biến `EXPO_PUBLIC_*` (URL API, URL chính sách, email hỗ trợ). Không chứa bí mật |
| `constants/theme.ts` | Màu, font, khoảng cách |

Quy ước: màn hình không gọi `fetch` trực tiếp mà đi qua `services/`; logic thuần nằm trong `lib/` để test được bằng `node --test`.
