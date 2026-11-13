# Spec: Nói Lên — luyện IELTS Speaking từ chính câu trả lời của bạn

> "Nói Lên" là tên tạm. Đổi tên chỉ cần sửa `app.json` và vài chuỗi hiển thị.

## 1. Mục tiêu

Một app di động (iOS trước, Android sau) giúp người Việt luyện IELTS Speaking theo vòng:

**tự trả lời → được sửa thành bản tự nhiên + bản nâng band → rút collocation → ghép câu → nói lại không nhìn → sổ tay cá nhân → ôn lại đúng lỗi của mình.**

Khác biệt so với thị trường:

| App | Mạnh ở | Nói Lên khác ở |
|---|---|---|
| ELSA Speak | Chấm phát âm từng âm | Dạy cách xây ý và câu, không chỉ phát âm |
| Duolingo | Thói quen, bài ngắn, game hoá | Nội dung sinh ra từ câu người học tự nói, không phải câu có sẵn |
| App thi thử IELTS | Chấm band | Không chỉ chấm: dẫn từng bước từ câu hiện tại lên câu tốt hơn |
| ChatGPT | Linh hoạt | Không cần prompt, có lộ trình, tự lưu sổ tay, tự nhắc ôn |

### Người dùng

Người Việt đang luyện IELTS Speaking, trình độ từ khoảng 4.0 đến 7.0+. Giải thích bằng tiếng Việt, nội dung luyện bằng tiếng Anh. Lộ trình "giao tiếp" để sau, dùng lại cùng một lõi học.

### Nhiều trình độ, không khoá ở 6.5

- Lúc mở app, người học tự chọn **trình độ hiện tại** (4.0–4.5 / 5.0–5.5 / 6.0–6.5 / 7.0+).
- App đề xuất **band mục tiêu** cao hơn một bậc (nguyên tắc "vừa sức + 1"), người học đổi được bất cứ lúc nào: 5.0, 5.5, 6.0, 6.5, 7.0, 7.5, 8.0.
- Mỗi lần sửa bài luôn có 3 bản: **Câu của bạn → Bản tự nhiên → Bản band mục tiêu**.
- Bản band mục tiêu chỉ là cách diễn đạt hướng tới band đó, không phải điểm chấm chính thức. App luôn ghi rõ điều này.

## 1b. Thiết kế lại cho người học A2–B1 → Speaking 6.5–7 (13/11/2026)

Dựa trên [nghiên cứu IELTS Speaking](docs/nghien-cuu-ielts-speaking.md).

**Đối tượng chính:** người Việt nghe và đọc ở mức A2–B1 (khoảng IELTS 3.5–5.0) muốn Speaking 6.5–7 (khoảng B2+/C1). Khoảng cách này là 300–600 giờ học có hướng dẫn, nên app phải:
- chia nhỏ từng bậc;
- nói thật về thời gian cần;
- định vị mình là phần luyện nói 10–15 phút mỗi ngày.

**Nguyên tắc rút ra từ nghiên cứu:**
1. Giám khảo trừ điểm câu học thuộc → mọi nội dung xuất phát từ ý của người học (freestyle hoặc tự chọn cụm).
2. Từ 5 lên 6 chủ yếu là nói dài ra có logic → kiểm tra khung trả lời ngay trên mỗi câu.
3. Nhảy thẳng tới bản band 7 quá xa với A2–B1 → thêm bản "bước tiếp theo".
4. Lỗi đặc trưng của người Việt lặp lại → theo dõi "lỗi quen tay" của từng người.
5. Nói lại nhiều lần giúp trôi chảy (nghiên cứu trên sinh viên Việt Nam) → cho nói lại tối đa 3 lần, không bắt buộc.
6. Part 2 là phần khó nhất với B1 → cue card có 1 phút chuẩn bị và độ dài mục tiêu tăng dần theo trình độ.

**Trình độ và kỳ vọng theo mức:**

| Mức | ≈ IELTS | Part 1 nên có | Part 2 mục tiêu | Từ nối luyện |
|---|---|---|---|---|
| A2 | 3.5–4.0 | Ý + lý do (2 câu) | ~30–45 giây (~40 từ) | and, but, because, so, when |
| B1 | 4.5–5.0 | Ý + lý do + ví dụ (3 câu) | ~1 phút (~80 từ) | thêm although, while, if, which |
| B1+/B2 | 5.5–6.0 | 3–4 câu, có mệnh đề phức | ~1,5 phút (~120 từ) | thêm whereas, as a result, even though |
| B2+ | 6.5+ | 4 câu, có ý đối lập hoặc hệ quả | ~2 phút (~170 từ) | thêm having said that, not only… but also |

**Các bản sửa sau mỗi câu trả lời:**
- **Bản tự nhiên:** giữ ý của bạn, sửa cho đúng.
- **Bước tiếp theo:** cao hơn trình độ hiện tại khoảng 1 band.
- **Mục tiêu (band bạn chọn):** chỉ hiện khi bấm "Xem bản mục tiêu" nếu cao hơn bước tiếp theo, để không choáng.

**Khung trả lời** (tick ngay sau khi sửa):
- Part 1: Ý chính · Lý do · Ví dụ.
- Part 3: thêm "Mặt khác/hệ quả" từ mức B1+.
- Part 2: Đủ độ dài (tính theo số từ) · Chi tiết cụ thể (tên, con số, thời gian) · Cảm xúc/lý do.
- Kèm một gợi ý cho phần còn thiếu.

**Lỗi quen tay:** mỗi lỗi AI sửa được gắn nhãn: chia thì, đuôi -s, mạo từ, dạng từ, trật tự từ, giới từ, cấu trúc động từ, diễn đạt kiểu tiếng Việt. Hồ sơ hiện 3 nhóm lỗi gặp nhiều nhất để người học tự để ý (giống "favourite mistakes" ở mức B2 của CEFR).

**Lộ trình:**
- Mỗi chủ đề đi theo thứ tự Part 1 → Part 2 → Part 3, các chủ đề xếp từ cụ thể đến trừu tượng.
- **Không khoá bài:** app chỉ gợi ý bài tiếp theo; Part 3 với người mới được gắn nhãn "Thử thách".
- Hiện có 6 chủ đề. Mục tiêu 16 chủ đề theo danh sách trong tài liệu nghiên cứu.

## 1c. Giao diện và chuyển động (14/11/2026)

- **Phong cách:** Soft UI Evolution (skill ui-ux-pro-max): thẻ bo tròn có bóng mềm, nút hình viên thuốc, độ tương phản đo được.
- **Bảng màu "Sương sớm":** xanh trời nhạt, bạc hà, nền trắng sương, chữ xanh đen. Vẫn theo mệnh Thủy. Có bản tối "Sương đêm". Mọi cặp chữ/nền ≥ 4.5:1.
- **Font:** Baloo 2 (tiêu đề) và Nunito (nội dung), cả hai có tiếng Việt.
- **Icon:** một bộ MaterialCommunityIcons, không dùng emoji làm icon.
- **Linh vật "Giọt":** giọt nước tự vẽ bằng khối, có các tâm trạng thở nhẹ, vui, cổ vũ, suy nghĩ.
- **Chuyển động** (Reanimated, cấu hình chung ở `src/lib/motion.ts`):
  - nút co lại có độ nảy khi bấm, kèm rung nhẹ trên điện thoại;
  - nút bài hiện tại có gợn sóng lan ra; bong bóng "Bắt đầu" nhún vài lần rồi dừng;
  - thanh tiến độ chạy bằng lò xo; chữ "+XP" bay lên mỗi khi được điểm;
  - quiz: đáp án đúng nảy lên, đáp án sai lắc nhẹ; thanh phản hồi trượt lên với Giọt;
  - xong bài: pháo giấy một lần, Giọt nhảy, XP đếm tăng dần.
- **Giới hạn:** không có hoạt hình trang trí lặp mãi. Mọi chuyển động tôn trọng cài đặt "giảm chuyển động" của máy; pháo giấy và gợn sóng tắt hẳn khi bật cài đặt này.

## 2. Nguyên tắc trải nghiệm (học thoải mái, không ép)

1. **Mỗi lượt sửa tối đa 2 lỗi.** Phần còn lại để dành cho lần sau.
2. **Khen cụ thể trước, sửa sau.** Câu khen phải chỉ ra điều người học làm đúng.
3. **Giữ ý của người học.** Không thay ý, chỉ giúp diễn đạt tốt hơn.
4. **Không có "mạng sống", không trừ điểm, không khoá vì sai.** Sai là dữ liệu để ôn.
5. **Gợi ý luôn có sẵn và không bị phạt.** Mọi bước đều bỏ qua được.
6. **Chuỗi ngày học không gây áp lực:** nghỉ 1 ngày không mất chuỗi; mục tiêu tính theo tuần (3, 5 hoặc 7 ngày) do người học tự chọn.
7. **Mỗi buổi 5–10 phút, mỗi màn hình một việc.**
8. **Thông báo nhắc học nhẹ nhàng, tối đa 1 lần/ngày, tắt được** (làm ở mốc 3).

## 3. Vòng học của một bài

Mỗi bài là một câu hỏi IELTS (Part 1 hoặc Part 3) thuộc một chủ đề.

| Bước | Màn hình | Người học làm gì | App làm gì |
|---|---|---|---|
| 1 | Câu hỏi | Trả lời 2–4 câu (bấm micro để nói, hoặc gõ) | Đọc to câu hỏi, có gợi ý ý tưởng |
| 2 | Sửa bài | Đọc 3 bản, nghe bản mẫu | AI trả về lời khen, bản tự nhiên, bản band mục tiêu, tối đa 2 lỗi |
| 3 | Cụm từ | Bấm thẻ để xem nghĩa và các cách nói khác | 1–2 collocation rút từ bản nâng cấp |
| 4 | Quiz nhanh | Chọn 1 trong 3 đáp án | Kiểm tra giới từ / dạng từ của cụm vừa học |
| 5 | Ghép câu | Nối 2 câu đơn bằng từ nối cho sẵn | AI sửa câu ghép, vẫn 3 bản |
| 6 | Nói lại | Trả lời lại cả câu hỏi, không nhìn bài | AI sửa, đếm số cụm đã dùng lại được |
| 7 | Tổng kết | Xem sổ tay vừa cập nhật, nhận XP | Lưu sổ tay, tạo thẻ ôn tập |

### Hai cách học mỗi câu hỏi (người học tự chọn)

Nguyên tắc: không áp đặt nội dung. Ý tưởng luôn là của người học; app chỉ giúp nói ý đó tốt hơn.

| | 🗣️ Tự nói theo ý mình (freestyle) | 🧩 Chọn cụm từ để luyện |
|---|---|---|
| Bắt đầu | Trả lời tự do | Xem các cụm của chủ đề (cụm hợp câu hỏi xếp trước), chọn 1–3 cụm |
| Trước khi trả lời | Có thể mở gợi ý ý tưởng hoặc bài mẫu | Làm quen nhanh: nghĩa, ví dụ, nghe, 1 câu điền từ cho mỗi cụm |
| Khi trả lời | Ô trả lời + micro | Như bên trái, thêm danh sách cụm đã chọn tự tick khi câu trả lời có cụm đó |
| Sau khi sửa | Cụm từ rút ra từ chính ý vừa nói → quiz | Xem cụm đã chọn nào đã dùng được; thêm 0–2 cụm từ ý riêng nếu đáng nâng cấp |
| Phần chung | Ghép câu → nói lại (danh sách cụm tự tick) → sổ tay → ôn tập | như bên trái |

- Freestyle được gắn nhãn "Nhớ lâu nhất", vì cụm từ đến từ ý của chính người học.
- Ở chế độ chọn cụm, AI sửa cách dùng cụm đã chọn trước tiên, không ép thêm cụm người học không dùng, và không gợi ý lại cụm đã chọn.
- Sổ tay ghi rõ nguồn của từng cụm: "Cụm bạn chọn để luyện" hoặc "Từ ý của bạn: …".

### Bài học theo câu trả lời của từng người (không rập khuôn)

- Chủ đề và câu hỏi là mẫu cố định; **nội dung học thì sinh ra từ câu trả lời của mỗi người**.
- Cụm từ (collocation) luôn nâng cấp một ý người học đã nói, và hiển thị rõ: “Từ ý của bạn: *experience* → thử nói: *hands-on experience*”. Hai người trả lời khác nhau sẽ nhận cụm khác nhau.
- Mỗi chủ đề có một **ngân hàng cụm từ** (7–8 cụm, kèm nghĩa, ví dụ, cách nói khác, từ khoá nhận diện, câu quiz). Ngân hàng chỉ là kho gợi ý:
  - Có AI: AI tự chọn cụm từ câu của người học, chỉ mượn từ ngân hàng khi cụm đó diễn đạt đúng ý họ đã nói.
  - Không có AI (chưa cấu hình, mất mạng, máy chủ lỗi): app tự dò từ khoá trong câu trả lời để chọn cụm phù hợp; bỏ qua cụm người học đã dùng đúng; câu quá ngắn thì gợi ý cụm hợp với câu hỏi và ghi rõ là “gợi ý thêm”.
- **Gợi ý và bài mẫu** (đều ẩn, chỉ mở khi người học muốn):
  - 💡 Gợi ý ý tưởng: 3 hướng trả lời bằng tiếng Việt + 3–4 cụm từ hợp với câu hỏi.
  - 📘 Xem bài mẫu: bài mẫu dễ (khoảng 5.5); band mục tiêu từ 6.0 trở lên thì có thêm bài mẫu nâng cao (khoảng 7.0).
- Khi không có AI, phần sửa câu được thay bằng bài mẫu và **ghi rõ là bài mẫu**, không giả làm bản sửa câu của người học.

Sổ tay của mỗi bài gồm: collocation và biến thể, mẫu câu ghép, bài nói bản tự nhiên và bản band mục tiêu, lỗi cá nhân.

### Ôn tập

Thẻ ôn sinh từ sổ tay: thẻ cụm từ (nghĩa tiếng Việt → nhớ lại cụm) và thẻ lỗi (câu sai → câu đúng). Lặp lại ngắt quãng kiểu hộp Leitner 5 mức, cách nhau 1, 2, 4, 7, 14 ngày. Người học tự chấm "Nhớ rồi" / "Chưa nhớ"; chưa nhớ thì thẻ về hộp 1, không bị phạt gì khác.

### Động lực (cảm hứng Duolingo, bỏ phần gây áp lực)

- Lộ trình theo chủ đề, mở dần từng bài.
- XP sau mỗi bước hoàn thành.
- Chuỗi ngày học có "ngày nghỉ" tự động.
- Vòng mục tiêu tuần.

## 4. Phạm vi các mốc

| Mốc | Nội dung | Trạng thái |
|---|---|---|
| 1 — Prototype | Onboarding, lộ trình 6 chủ đề × 3 bài, vòng học 7 bước, sổ tay, ôn tập, hồ sơ, chạy được không cần AI (ngân hàng cụm từ + bài mẫu), backend gọi AI | Đang làm trong đợt này |
| 2 — Giọng nói | Nút micro ở mọi ô trả lời: nói → chữ hiện dần → sửa lại nếu cần → gửi cho AI chữa. Dùng nhận dạng giọng nói của máy (`expo-speech-recognition`), không tốn phí. Chạy trên trình duyệt Chrome và development build; trong Expo Go tự chuyển về micro của bàn phím | Đã code, chưa thử trên iPhone |
| 2b — Hỏi tiếp bằng giọng | Sau bài nói, AI hỏi 1–2 câu follow-up và đọc to, người học trả lời bằng giọng | Chưa làm |
| 3 — Sẵn sàng lên store | Thông báo nhắc học, màn hình giới hạn lượt miễn phí, mua gói (RevenueCat), chính sách quyền riêng tư, icon và ảnh store | Chưa làm |
| 4 — Sau ra mắt | Đăng nhập và đồng bộ, lộ trình giao tiếp, Android | Chưa làm |

Ngoài phạm vi: chấm phát âm từng âm, chấm band chính thức, hội thoại realtime.

## 5. Công nghệ

- **App:** Expo SDK 58, React Native 0.88, TypeScript, Expo Router. Một code chạy iOS, Android và web.
- **Trạng thái:** Zustand, lưu trên máy bằng AsyncStorage. Chưa có đăng nhập.
- **Giọng đọc:** `expo-speech` (dùng giọng có sẵn của máy, không tốn phí).
- **Giọng nói thành chữ:** `expo-speech-recognition` (nhận dạng của iOS/Android/Chrome, không tốn phí). Trên iOS, âm thanh có thể được gửi tới Apple để nhận dạng; cần nêu trong chính sách quyền riêng tư.
- **Backend:** Node.js nhỏ trong `server/`, giữ API key, gọi Claude qua `@anthropic-ai/sdk` với structured output (Zod). App không bao giờ chứa API key.
- **Model:** mặc định `claude-opus-5-5`, đổi bằng biến môi trường `AI_MODEL` (ví dụ `claude-haiku-5-5` rẻ hơn nhiều). Chọn model nào là quyết định về chi phí của chủ dự án, cần đo chất lượng sửa bài trước khi đổi.
- **Không có AI:** khi chưa cấu hình `EXPO_PUBLIC_API_URL` hoặc gọi AI lỗi, mọi bài vẫn học được bằng ngân hàng cụm từ và bài mẫu (`src/lib/offline.ts`).
- **Build iOS từ Windows:** EAS Build trên cloud; thử nhanh bằng Expo Go trên iPhone.

## 6. Lệnh

```
App
  npm install
  npx expo start            # quét QR bằng Expo Go trên iPhone
  npx expo start --web      # chạy trên trình duyệt
  npx tsc --noEmit          # kiểm tra kiểu
  npx expo lint             # lint
  npm test                  # test logic (node:test)

Backend
  cd server
  npm install
  set ANTHROPIC_API_KEY=...   (PowerShell: $env:ANTHROPIC_API_KEY="...")
  npm start                   # http://localhost:8787
```

App trỏ tới backend qua `EXPO_PUBLIC_API_URL` trong file `.env` (xem `.env.example`).

## 7. Cấu trúc thư mục

```
src/app/            màn hình (Expo Router)
  (tabs)/           Học · Ôn tập · Sổ tay · Hồ sơ
  lesson/[id].tsx   vòng học 7 bước
  onboarding.tsx    chọn trình độ, band mục tiêu, mục tiêu tuần
src/components/     thành phần giao diện dùng chung
src/data/           chủ đề, câu hỏi, ngân hàng cụm từ, bài mẫu
src/lib/            kiểu dữ liệu, store, lớp gọi AI, logic chuỗi ngày và ôn tập
tests/              test logic thuần
server/             backend gọi AI
```

## 8. Phong cách code

```ts
// Hàm thuần, tên rõ nghĩa, không phụ thuộc UI — dễ test.
export function nextBox(box: number, remembered: boolean): number {
  return remembered ? Math.min(box + 1, MAX_BOX) : 1;
}
```

- TypeScript strict, không `any`.
- Logic (chuỗi ngày, ôn tập, band) nằm trong `src/lib`, không nằm trong component.
- Chuỗi hiển thị bằng tiếng Việt; tên biến và hàm bằng tiếng Anh.
- Màu lấy từ theme, hỗ trợ sáng và tối.

## 9. Kiểm thử

- Test đơn vị cho logic thuần (chuỗi ngày, hộp Leitner, đề xuất band) bằng `node:test`.
- Kiểm tra kiểu và lint trước mỗi lần bàn giao.
- Chạy thử vòng học đầy đủ trên web khi chưa có AI.
- Chất lượng sửa bài của AI: chưa có bộ đánh giá. Cần làm trước khi chọn model rẻ hơn (lấy 30–50 câu trả lời thật ở nhiều trình độ, chấm tay).

## 10. Ranh giới

- **Luôn làm:** giữ API key ở backend; giới hạn độ dài đầu vào; ghi rõ band chỉ là ước lượng.
- **Hỏi trước:** thêm dịch vụ trả phí, đổi model mặc định, thu thập dữ liệu người dùng, đưa lên store.
- **Không bao giờ:** nhúng API key vào app; hứa điểm IELTS; dùng tên, hình ảnh, nội dung của Duolingo hay ELSA.

## 11. Kiếm tiền (đề xuất, chưa kiểm chứng)

- Miễn phí: 1 bài mới mỗi ngày, ôn tập không giới hạn.
- Trả phí: học không giới hạn, luyện giọng (mốc 2), sổ tay xuất PDF.
- Giá tham chiếu thị trường: ELSA trên App Store Việt Nam 145.000đ/tháng, 1.095.000đ/năm.
- Mua gói qua Apple In-App Purchase (bắt buộc với nội dung số trên iOS).
- Chi phí cố định: Apple Developer 99 USD/năm, Google Play 25 USD một lần.
- Chi phí AI mỗi buổi: chưa đo. Mỗi bài có 3 lần gọi AI; đo bằng `usage` trong log backend.

## 12. Tiêu chí hoàn thành mốc 1

- [ ] Mở app lần đầu → onboarding → vào lộ trình.
- [ ] Hoàn thành trọn một bài khi chưa có AI, không lỗi.
- [ ] Sau bài học: sổ tay có đủ cụm từ, mẫu câu, 2 bản bài nói, lỗi cá nhân.
- [ ] Thẻ ôn xuất hiện ở tab Ôn tập và chuyển hộp đúng.
- [ ] Đổi band mục tiêu trong Hồ sơ có hiệu lực ở bài sau.
- [ ] Đóng mở lại app vẫn giữ tiến độ.
- [ ] `npx tsc --noEmit` và `npm test` đều qua.
- [ ] Backend trả đúng cấu trúc khi có API key (chưa kiểm được nếu chưa có key).

## 13. Câu hỏi còn mở

1. Tên chính thức của app.
2. Model AI nào cân bằng chất lượng và chi phí (cần đo).
3. Giá gói và giới hạn miễn phí.
4. Nơi đặt backend (Cloudflare Workers, Vercel, Render…): chọn khi chuẩn bị TestFlight.
5. Đăng ký Apple Developer dưới tên cá nhân hay tổ chức.
