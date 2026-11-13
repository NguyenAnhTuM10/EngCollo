# EngCollo

App luyện IELTS Speaking: bạn tự trả lời trước, app sửa thành bản tự nhiên và bản hướng tới band mục tiêu, rồi dẫn bạn qua cụm từ → quiz → ghép câu → nói lại → sổ tay → ôn tập.

Thiết kế sản phẩm, phạm vi và các mốc nằm trong [SPEC.md](SPEC.md).

## Chạy app

```bash
npm install
```

```bash
npx expo start
```

- **Trên iPhone:** cài Expo Go từ App Store, mở Camera quét mã QR hiện trong terminal. Máy tính và điện thoại phải cùng mạng Wi-Fi.
- **Trên trình duyệt:** bấm `w` trong terminal, hoặc chạy `npm run web`.

Chưa cấu hình AI thì app vẫn học được mọi bài: cụm từ được chọn theo từ khoá trong câu bạn viết, còn phần sửa câu là **bài mẫu** (ghi rõ trên màn hình) để bạn tự so sánh.

## Bật AI thật

1. Lấy API key tại https://platform.claude.com, rồi trong thư mục `server`: chép `.env.example` thành `.env`, điền `ANTHROPIC_API_KEY`, và chạy:

   ```bash
   cd server
   npm install
   npm run dev
   ```

   Kiến trúc backend (tầng route → controller → service → provider) xem ở [docs/architecture.md](docs/architecture.md).

2. Tạo file `.env` ở thư mục gốc của app (xem `.env.example`):

   ```
   EXPO_PUBLIC_API_URL=http://<IP máy tính trong Wi-Fi>:8787
   ```

   Chạy trên trình duyệt cùng máy thì dùng `http://localhost:8787`.

3. Khởi động lại `npx expo start`.
4. Trong app, chọn "Đồng ý, dùng AI để chữa bài" (hoặc Hồ sơ → "Thay đổi lựa chọn AI"). Chưa đồng ý thì app không gửi gì ra ngoài.

Model mặc định là `claude-opus-5-5`. Đổi bằng biến môi trường `AI_MODEL` (ví dụ `claude-haiku-5-5` rẻ hơn nhiều). Backend in số token mỗi lượt để bạn ước tính chi phí.

## Nói bằng giọng

Ở mỗi ô trả lời có nút **🎙️ Bấm để nói**: chữ hiện dần khi bạn nói, bạn sửa lại rồi mới gửi.

| Chạy ở đâu | Nút micro |
|---|---|
| Trình duyệt Chrome trên máy tính (`npm run web`) | Có. Cách thử nhanh nhất, không tốn gì |
| Expo Go trên iPhone | Không có (Expo Go thiếu phần native). App tự hiện gợi ý dùng micro của bàn phím |
| Development build trên iPhone | Có. Cần tài khoản Apple Developer và build bằng EAS: https://docs.expo.dev/develop/development-builds/introduction/ |

## Lên store

Những gì đã làm và còn thiếu để lên App Store và Google Play: [docs/store-checklist.md](docs/store-checklist.md). Bản nháp chính sách quyền riêng tư và điều khoản: [docs/legal/](docs/legal/).

## Kiểm tra

```bash
npm test
```

```bash
npm run typecheck
```

```bash
npm run lint
```

```bash
npm --prefix server run check   # typecheck + test backend
```

## Cấu trúc

| Thư mục | Nội dung |
|---|---|
| `src/app` | Màn hình: onboarding, 4 tab, vòng học `lesson/[id]` |
| `src/components` | Thành phần giao diện |
| `src/data` | Chủ đề, câu hỏi, ngân hàng cụm từ, bài mẫu |
| `src/lib` | Logic chuỗi ngày và ôn tập, store, lớp gọi AI, chọn cụm từ khi không có AI |
| `tests` | Test logic |
| `server` | Backend gọi AI (giữ API key) |
