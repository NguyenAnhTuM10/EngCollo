# Kiến trúc EngCollo

Hai phần độc lập, nói chuyện với nhau qua HTTP + JSON:

```
App (Expo / React Native)  ──POST /v1/feedback──▶  API (Node + Hono)  ──▶  Claude (Anthropic)
        │                    ──POST /v1/reports──▶        │
        └── lưu tiến độ trên máy (AsyncStorage)           └── không lưu câu trả lời; log chỉ ghi số lượng
```

- App **chỉ gọi AI khi người học đã đồng ý** (`aiConsent = granted`) và bản build có `EXPO_PUBLIC_API_URL`. Ngược lại, hoặc khi API lỗi, app dùng ngân hàng cụm từ và bài mẫu (`src/lib/offline.ts`).
- API key của Anthropic **chỉ nằm ở server**, không bao giờ nằm trong app.

## Hợp đồng chung (`shared/api.ts`)

Một file định nghĩa mọi thứ app và server nói với nhau: đường dẫn API, các bộ giá trị (trình độ, band, loại lỗi, loại bài, lý do báo cáo), giới hạn độ dài, kiểu request/response, và `isFeedbackResponse` (app kiểm tra response trước khi dùng).

- **Không phụ thuộc thư viện nào** (kể cả Zod), không import `src/` hay `server/`. Vì vậy Metro, Node và `node --test` đều đọc được mà không cần cài thêm; triển khai server chỉ cần thư mục `shared/` nằm cạnh `server/` (không cần `node_modules` của app). `shared/package.json` chỉ có `"type": "module"`.
- Server giữ schema Zod (`server/src/schemas`), dựng từ hằng số trong `shared/`, và **trình biên dịch kiểm tra schema khớp đúng từng trường** với kiểu trong `shared/` (`Expect<Same<…>>`). App kiểm tra kiểu của mình với `shared/` ở cuối `src/lib/types.ts`. Lệch một bên là `typecheck` báo lỗi.
- App import bằng `@shared/api`; file thuần được test bằng node (`logic.ts`) dùng đường dẫn tương đối có đuôi `.ts`.
- Đổi hợp đồng theo kiểu bản app cũ không đọc được → mở `/v2`, không sửa tại chỗ.
- **Khi triển khai server:** host phải có cả `shared/` (vd. Render: Root Directory để trống, build `npm --prefix server ci`, start `npm --prefix server start`; Docker: build context là thư mục app, không phải `server/`).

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
| `src/schemas/` | Schema Zod cho request từ app, output bắt buộc của AI, báo cáo; dựng từ `shared/api.ts` và được kiểm tra khớp với nó | Logic |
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
| `data/` | Chỉ nạp nội dung từ `content/*.json` và tra cứu (`findLesson`, `usesFor`, …); không chứa dữ liệu bài |
| `content/` (ngoài `src/`) | Nội dung bài học dạng JSON thuần: `ielts.json`, `talk.json`, `patterns.json`, `uses.json`, `meta.json` (phiên bản + đổi tên bài/cụm). Đóng gói trong app (offline-first). Kiểu và bộ kiểm tra `validateContent` nằm ở `shared/content.ts` |
| `config/app.ts` | Biến `EXPO_PUBLIC_*` (URL API, URL chính sách, email hỗ trợ). Không chứa bí mật |
| `constants/theme.ts` | Màu, font, khoảng cách |

Quy ước: màn hình không gọi `fetch` trực tiếp mà đi qua `services/`; logic thuần nằm trong `lib/` để test được bằng `node --test`.

### Tiến độ đi qua những lớp nào

```
màn hình ─▶ useStore (lib/store.ts) ─▶ quy tắc thuần (lib/progress.ts)
                    │
                    └─▶ ProgressRepository (repositories/progress.repository.ts)
                              ▲ chọn cài đặt cụ thể ở repositories/index.ts (hôm nay: AsyncStorage)
```

| File | Trách nhiệm | Không được làm |
|---|---|---|
| `lib/progress.ts` | Kiểu `Progress` và mọi thay đổi (xong bài, xong bài Giao tiếp, chấm thẻ, cho phép AI) dưới dạng hàm thuần, có test | Biết React Native hay nơi lưu |
| `lib/store.ts` | API cho màn hình (state + action), gọi `progress.ts`, nâng phiên bản dữ liệu | Tự viết quy tắc; gọi AsyncStorage |
| `repositories/progress.repository.ts` | Interface `ProgressRepository` (load / save / clear) + bản lưu trên máy, chịu được dữ liệu hỏng | Logic nghiệp vụ |
| `repositories/index.ts` | Nơi DUY NHẤT chọn cài đặt (giống `server/src/main.ts`) | |

Màn hình chỉ import `useStore`. Khi có đồng bộ: viết `createSyncedProgressRepository` (giữ bản trên máy để học offline, đẩy/kéo bản trên server), đổi một dòng trong `repositories/index.ts`. Server có thể dùng lại nguyên `progress.ts`.

### Dữ liệu lưu trên máy có phiên bản

Repository lưu dưới khoá `engcollo-v1` (không bao giờ đổi tên khoá) kèm `version: STORE_VERSION` (`src/lib/persist.ts`). Khi đọc lại:

- khác phiên bản → `migratePersisted` nâng dữ liệu qua từng bước `STEPS[n]` (n → n+1), rồi sửa theo giá trị mặc định;
- cùng phiên bản → `merge` vẫn sửa theo mặc định: trường thiếu hoặc sai kiểu dùng mặc định, trường lạ (từ bản mới hơn) được giữ lại.

**Quy tắc:** đổi hình dạng dữ liệu đã lưu (đổi tên, tách trường, đổi nghĩa) thì tăng `STORE_VERSION` và thêm một bước mới kèm test trong `tests/persist.test.mjs`. Không sửa bước cũ. Không có `migrate`, zustand sẽ **bỏ hết** dữ liệu cũ khi phiên bản đổi.

## Lộ trình để thương mại hoá (quyết định 15/11/2026)

Hướng giữ nguyên: **offline-first**. Phần học, chấm bài, luyện cụm, lịch ôn chạy trên máy. Server giữ những gì cần tin cậy hoặc tốn tiền: AI, tài khoản, bản chính của tiến độ, quyền gói trả phí. Không viết lại, không tách microservices.

**Trước bản phát hành đầu tiên** (sau khi phát hành, dữ liệu người dùng thật làm việc đổi khó hơn nhiều):

1. ✅ Dữ liệu trên máy có phiên bản và cách nâng cấp (ở trên).
2. ✅ Mỗi máy có một `userId` ẩn danh ngay từ đầu, không bắt đăng nhập (`src/lib/id.ts`, UUID v4, lưu trong store). Dữ liệu cũ chưa có id được cấp id mới mà giữ nguyên tiến độ; "Xoá dữ liệu" cấp id mới. Sau này đăng nhập chỉ cần gắn id đó vào tài khoản. Hiện id **chưa gửi đi đâu**; khi bắt đầu gửi lên server, phải khai báo trong privacy manifest (`app.json`), mục Data safety của Google Play và chính sách riêng tư.
3. ✅ Lớp kho dữ liệu giữa màn hình và nơi lưu (xem "Tiến độ đi qua những lớp nào" ở trên). Khi có đồng bộ chỉ viết thêm một `ProgressRepository` mới.
4. ✅ `shared/api.ts`: hợp đồng chung giữa app và server, không phụ thuộc thư viện (xem "Hợp đồng chung" ở trên). App kiểm tra response bằng `isFeedbackResponse`, sai dạng thì dùng bài mẫu.
5. ✅ Id bài cố định + `CONTENT_VERSION` (`src/data/content.ts`). Tiến độ, sổ tay, thẻ ôn vốn đã gắn theo id; giờ thêm luật bảo vệ:
   - `tests/content.test.mjs` giữ danh sách mọi id đã phát hành (36 id). Id nào biến mất mà không khai báo đổi tên là test báo lỗi; bài mới phải thêm id vào danh sách.
   - Muốn đổi id: đổi trong `content/*.json`, tăng `version` trong `content/meta.json`, thêm cặp cũ → mới vào `changes[<bản trước>].lessons`. Lần mở app sau, `renameLessons` chuyển dấu xong bài, sổ tay, thẻ ôn sang id mới.
   - Sửa câu chữ (câu hỏi, bài mẫu, gợi ý) không cần làm gì.
   - Id thẻ ôn có chứa nguyên văn cụm từ (`lessonId:phrase:<cụm>`). Sửa chính tả một cụm: ghi cặp cũ → mới vào `changes[<bản trước>].phrases` trong `content/meta.json`; `renamePhrases` (`src/lib/progress.ts`) chuyển thẻ ôn, cụm trong sổ tay, câu đã ráp, câu đã nối và cụm đã chọn sang chữ mới, không tạo thẻ trùng. Chưa có id cụm ổn định; làm khi cần.
6. ✅ CI: `.github/workflows/ci.yml` chạy typecheck, lint, test của app và `server run check` mỗi lần push / PR (hai job riêng; job server không cài gói của app). `src/expo-types.d.ts` để bản checkout mới typecheck được mà không cần `expo start`.
   ✅ Sentry đã gắn sẵn (`src/lib/monitoring.ts`) nhưng **tắt** cho tới khi có `EXPO_PUBLIC_SENTRY_DSN`, và luôn tắt khi dev. Không quay màn hình, không chụp ảnh, không gửi thông tin cá nhân hay `userId`, bỏ log console. Các bước bật: `docs/store-checklist.md`, mục "Báo lỗi crash (Sentry)".
   ⬜ Kênh EAS Update: làm khi có bản build EAS đầu tiên.

**Sau khi ra mắt:**

1. Tài khoản + đồng bộ: Supabase (đăng nhập Apple/Google/email + Postgres, có gói miễn phí). Giữ server Hono cho AI; Hono kiểm token Supabase và đếm lượt AI theo người thay vì theo IP. Cần sửa màn đồng ý AI và chính sách riêng tư, vì đồng bộ sổ tay nghĩa là lưu câu đã sửa của người học.
2. Gói trả phí qua RevenueCat (kiểm hoá đơn App Store/Google Play, gửi webhook về server). Miễn phí tới một mức doanh thu, cần xem lại giá trước khi dùng.
3. Nội dung bài học tải từ server, lưu đệm theo `contentVersion`. Bước 1 đã xong (29/11/2026): nội dung tách khỏi code thành `content/*.json` + `shared/content.ts` (`validateContent`). Server sẽ phục vụ đúng các file này, app kiểm tra bằng cùng hàm `validateContent` trước khi dùng bản tải về (hỏng thì giữ bản đóng gói sẵn). Chưa làm: endpoint, lưu đệm, EAS Update.

Yêu cầu store khi có tài khoản: nút **xoá tài khoản trong app** (Apple); có đăng nhập Google thì phải có **Sign in with Apple**.
