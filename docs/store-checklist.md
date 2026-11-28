# Checklist lên App Store và Google Play

Cập nhật 14/11/2026. ✅ đã làm trong code · ⬜ cần làm · 👤 bạn phải tự làm (tài khoản, tiền, pháp lý).

## Cấu hình app (`app.json`, `eas.json`)

- ✅ Tên **EngCollo**, bundle ID / package `com.engcollo.app` (đổi trước lần nộp đầu tiên nếu muốn, sau đó **không đổi được**).
- ✅ Phiên bản `1.0.0`; số build tự tăng qua EAS (`appVersionSource: remote`, `autoIncrement`).
- ✅ Android target API 36 (Expo SDK 58), đạt yêu cầu Google Play từ 31/8/2026.
- ✅ iOS: `usesNonExemptEncryption: false` (khỏi hỏi khai báo mã hoá mỗi lần nộp), privacy manifest (UserDefaults `CA92.1`); các thư viện đã kèm manifest riêng.
- ✅ Câu xin quyền micro và nhận dạng giọng nói nói rõ mục đích và ai xử lý.
- ✅ Android chặn quyền không dùng (SYSTEM_ALERT_WINDOW, đọc/ghi bộ nhớ ngoài).
- ✅ Chỉ iPhone (`supportsTablet: false`): không cần ảnh chụp iPad.
- ⬜ **Icon và splash thật** (đang là icon mẫu của Expo): icon 1024×1024 không trong suốt cho iOS, adaptive icon cho Android.
- ⬜ Ảnh chụp màn hình store: iPhone 6.9" (1320×2868) và điện thoại Android; feature graphic 1024×500 cho Google Play.

## Quyền riêng tư và AI

- ✅ **Đồng ý rõ ràng trước khi gửi dữ liệu tới AI bên thứ ba** (Apple 5.1.2(i)): màn `consent` nêu gửi gì, gửi cho ai (máy chủ EngCollo, Anthropic), không gửi gì; từ chối vẫn học được; đổi ý trong Hồ sơ.
- ✅ **Báo cáo nội dung AI ngay trong app** (Google Play, chính sách AI-Generated Content): nút "Báo cáo câu trả lời này" → `POST /v1/reports`.
- ✅ Màn tóm tắt quyền riêng tư trong app; nút mở chính sách đầy đủ, điều khoản, email hỗ trợ khi có URL.
- ✅ Server không lưu câu trả lời; log không chứa nội dung người học.
- ✅ Không tài khoản → không bắt buộc tính năng xoá tài khoản; "Xoá dữ liệu" trong Hồ sơ xoá toàn bộ trên máy.
- 👤 **Đăng chính sách quyền riêng tư và điều khoản lên một URL công khai** (bản nháp: `docs/legal/`). Repo đang private nên GitHub Pages không dùng được miễn phí; có thể dùng Notion public page hoặc Google Sites (miễn phí). Rồi đặt `EXPO_PUBLIC_PRIVACY_URL`, `EXPO_PUBLIC_TERMS_URL`, `EXPO_PUBLIC_SUPPORT_EMAIL`.
- 👤 Nên nhờ người có chuyên môn pháp lý xem lại bản nháp (Nghị định 13/2023 về dữ liệu cá nhân ở Việt Nam).
- 👤 **App Store Connect → App Privacy:** khai "User Content – Other User Content" (câu trả lời dạng chữ), mục đích App Functionality, không liên kết danh tính, không dùng để theo dõi.
- 👤 **Google Play → Data safety:** khai "App activity / Other user-generated content" được thu thập và chia sẻ (với Anthropic) để App functionality, được mã hoá khi truyền (HTTPS), người dùng có thể từ chối (không đồng ý AI).
- 👤 Age rating: điền bảng câu hỏi (giáo dục, không nội dung nhạy cảm; có nội dung do AI tạo nhưng có lọc và báo cáo).

## Máy chủ (bắt buộc trước khi nộp)

- ⬜ Triển khai `server/` lên host có **HTTPS** (Render / Railway / Fly.io; hoặc Cloudflare Workers sau khi đổi rate limiter). App production phải trỏ tới URL HTTPS. Server cần cả thư mục `shared/` bên cạnh (xem `docs/architecture.md`, "Hợp đồng chung").
- ⬜ Đặt `ALLOWED_ORIGINS`, `TRUST_PROXY=true` (nếu sau proxy của host), theo dõi `/health`.
- 👤 Tạo API key Anthropic, đặt hạn mức chi tiêu (spend limit) trong Console.
- ⬜ Đo chất lượng và chi phí mỗi bài; quyết định model (`AI_MODEL`).

## Báo lỗi crash (Sentry)

Code đã sẵn (`src/lib/monitoring.ts`), đang tắt. Để bật:

- ⬜ Tạo tài khoản sentry.io (gói miễn phí có giới hạn số lỗi mỗi tháng; xem lại giá trước khi dùng), tạo project **React Native**, lấy DSN, organization slug, project slug.
- ⬜ Thêm plugin vào `app.json`: `["@sentry/react-native/expo", { "url": "https://sentry.io/", "organization": "<org>", "project": "<project>" }]`, và tạo `metro.config.js` dùng `getSentryExpoConfig(__dirname)` từ `@sentry/react-native/metro` (để stack trace đọc được). Chưa có org/project thì đừng thêm plugin: bản build EAS có thể lỗi khi tải source map.
- ⬜ Trên EAS: biến `SENTRY_AUTH_TOKEN` (visibility **sensitive**, không commit) và `EXPO_PUBLIC_SENTRY_DSN`.
- ⬜ npm trên máy đang chặn script cài đặt của `@sentry/cli` (cảnh báo `allow-scripts`). Khi bật tải source map: `npm approve-scripts @sentry/cli`.
- ⬜ **Khai báo quyền riêng tư** trước khi bật: chính sách riêng tư (dữ liệu sự cố: loại máy, hệ điều hành, lỗi kỹ thuật; gửi tới Sentry), App Store "App Privacy" → Diagnostics: Crash Data, Google Play "Data safety" → App info and performance: Crash logs, Diagnostics.
- ⬜ Thử bằng bản `preview` (không phải Expo Go, và Sentry tắt khi dev): bấm một nút ném lỗi thử, thấy lỗi trên sentry.io kèm đúng dòng code.

## Tài khoản và tiền

- 👤 Apple Developer Program 99 USD/năm; Google Play Console 25 USD một lần (tài khoản cá nhân mới phải **thử nghiệm kín với ≥12 người trong 14 ngày** trước khi lên production).
- 👤 Nếu thu phí: nội dung số trên iOS **bắt buộc dùng In-App Purchase**, trên Android dùng Google Play Billing (chưa làm; cần thêm thư viện thanh toán và tầng backend kiểm tra giao dịch).

## Trước mỗi lần nộp

- ⬜ CI trên GitHub xanh cho commit sẽ build (cùng các lệnh `npm run typecheck && npm run lint && npm test` và `npm --prefix server run check`).
- ⬜ `npx expo-doctor` không còn cảnh báo.
- ⬜ Thử bản `preview` (EAS) trên iPhone thật và một máy Android: đồng ý / từ chối AI, mất mạng, micro, chế độ tối, giảm chuyển động, cỡ chữ lớn.
- ⬜ Thông tin cho người duyệt (App Review notes): app không cần đăng nhập; giải thích màn đồng ý AI và nút báo cáo.

## Nguồn

- Apple App Review Guidelines 5.1.2(i) (cập nhật 11/2025): [TechCrunch](https://techcrunch.com/2025/11/13/apples-new-app-review-guidelines-clamp-down-on-apps-sharing-personal-data-with-third-party-ai), [Apple Developer Forums](https://developer.apple.com/forums/thread/816140)
- Google Play AI-generated content policy: [Android Developers Blog](https://android-developers.googleblog.com/2024/06/enabling-safe-ai-experiences.html), [TechCrunch](https://techcrunch.com/2023/10/25/google-plays-policy-update-cracks-down-on-offensive-ai-apps-disruptive-notifications/)
- Google Play target API: [Android Developers](https://developer.android.com/google/play/requirements/target-sdk), [Play Console Help](https://support.google.com/googleplay/android-developer/answer/11926878)
- Expo privacy manifests: [docs.expo.dev/guides/apple-privacy](https://docs.expo.dev/guides/apple-privacy/)
