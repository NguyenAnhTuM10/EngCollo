# Spec: EngCollo — luyện IELTS Speaking từ chính câu trả lời của bạn

> Tên app: **EngCollo** (trước đây là "Nói Lên"). Bundle ID / package: `com.engcollo.app`.

## 1. Mục tiêu

Một app di động (iOS và Android cùng là chính; web chạy cùng code và luyện được trọn bài, quyết định 27/11/2026) giúp người Việt luyện IELTS Speaking theo vòng:

**tự trả lời → được sửa thành bản tự nhiên + bản nâng band → rút collocation → ghép câu → nói lại không nhìn → sổ tay cá nhân → ôn lại đúng lỗi của mình.**

Khác biệt so với thị trường:

| App | Mạnh ở | EngCollo khác ở |
|---|---|---|
| ELSA Speak | Chấm phát âm từng âm | Dạy cách xây ý và câu, không chỉ phát âm |
| Duolingo | Thói quen, bài ngắn, game hoá | Nội dung sinh ra từ câu người học tự nói, không phải câu có sẵn |
| App thi thử IELTS | Chấm band | Không chỉ chấm: dẫn từng bước từ câu hiện tại lên câu tốt hơn |
| ChatGPT | Linh hoạt | Không cần prompt, có lộ trình, tự lưu sổ tay, tự nhắc ôn |
| Web luyện nói có chấm điểm (web tham khảo trong [SPEAKING.md](SPEAKING.md)) | Chấm 4 tiêu chí, ghi chú thành câu mẫu, bảng vàng | App iOS và Android (web cùng code); hai đường vào (học cụm trước hoặc sau khi nói); gợi ý ngay trong lúc nói; shadowing và học thuộc từng bước; sổ tay và ôn tập; chạy được không cần AI |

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
- **Bảng màu "Sương sớm":** xanh trời nhạt, bạc hà, nền trắng sương, chữ xanh đen. Vẫn theo mệnh Thủy. Chỉ có giao diện sáng (xem 1f). Mọi cặp chữ/nền ≥ 4.5:1.
- **Bốn giao diện người học tự chọn (chốt 27/11/2026, chưa làm):** Sương sớm, Biển sâu (mặc định cho người mới, chủ app chọn), Hồ băng, Chạng vạng, chọn ở Hồ sơ → Giao diện. Theo quy tắc 60-30-10: nền sương và cảnh bản đồ giữ nguyên ở cả bốn bản; chỉ 10% màu nhấn đổi (nút chính, thẻ câu hỏi, vệt dạ quang trên từ khoá, nhãn, icon). Mỗi màn chỉ một nút chính nổi bật (kiểu nút dưới đây), nút khác để viền hoặc chữ. Bản thiết kế: canvas, bảng `Palette.dc.html`.
- **Nút chính (chốt tạm 27/11/2026, bảng `Buttons.dc.html`, kiểu B):** gradient xanh sương sớm (giao diện Biển sâu: `#3E95D6 → #7CC4F5 → #BFE3FB`, mỗi giao diện một gradient nhạt riêng), chữ xanh đen, không có vệt bóng trắng; một tia sáng trắng dài lướt quanh viền một vòng nhanh (khoảng 0,9 giây) rồi nghỉ 2,5 giây. Chỉ nút chính của màn có tia sáng; tắt khi bật Giảm chuyển động. Bấm: nút lún rồi bật lại, gợn nước từ chỗ chạm, vài giọt nước bắn lên, âm thanh tuỳ chọn (chưa chọn kiểu tiếng; không bao giờ kêu khi đang ghi âm hay phát mẫu).
- **Font:** Baloo 2 (tiêu đề) và Nunito (nội dung), cả hai có tiếng Việt.
- **Icon:** một bộ MaterialCommunityIcons, không dùng emoji làm icon.
- **Linh vật "Giọt":** giọt nước tự vẽ bằng khối, có các tâm trạng thở nhẹ, vui, cổ vũ, suy nghĩ.
- **Chuyển động** (Reanimated, cấu hình chung ở `src/lib/motion.ts`):
  - nút co lại có độ nảy khi bấm, kèm rung nhẹ trên điện thoại;
  - nút bài hiện tại có gợn sóng lan ra; bong bóng "Bắt đầu" nhún vài lần rồi dừng;
  - thanh tiến độ chạy bằng lò xo; chữ "+XP" bay lên mỗi khi được điểm;
  - quiz: đáp án đúng nảy lên, đáp án sai lắc nhẹ; thanh phản hồi trượt lên với Giọt;
  - xong bài: pháo giấy một lần, Giọt nhảy, XP đếm tăng dần.
- **Giới hạn:** không có hoạt hình trang trí lặp mãi; ngoại lệ duy nhất do chủ app chọn là tia sáng trên nút chính (có nghỉ 2,5 giây giữa các vòng). Mọi chuyển động tôn trọng cài đặt "giảm chuyển động" của máy; pháo giấy và gợn sóng tắt hẳn khi bật cài đặt này.

## 1d. Thương mại hoá: chuẩn store và kiến trúc (14/11/2026)

- Tên app **EngCollo**, ID `com.engcollo.app`. Cấu hình store, quyền riêng tư và checklist: [docs/store-checklist.md](docs/store-checklist.md).
- **Đồng ý AI** (màn `consent`): hỏi một lần sau onboarding, đổi được trong Hồ sơ. Không đồng ý → học bằng bài mẫu, không gửi dữ liệu.
- **Báo cáo câu trả lời AI** ngay dưới phần sửa bài → `POST /v1/reports`.
- Backend tách tầng (TypeScript + Hono): [docs/architecture.md](docs/architecture.md). API: `GET /health`, `POST /v1/feedback`, `POST /v1/reports`.

## 1e. Luyện cụm và "mỗi màn hình một việc" (14/11/2026)

Dựa trên [nghiên cứu luyện collocation](docs/nghien-cuu-luyen-collocation.md).

**Vấn đề:**
- Người học gặp cụm từ rồi chỉ làm một câu quiz, nên chưa đủ để nhớ và dùng được.
- Nhiều màn hình bài học phải cuộn: phần "làm quen" dài hơn màn hình khoảng 1.100px, phần sửa bài khoảng 400px.

**Luyện cụm** (1–3 cụm, mỗi màn hình một bài, nút "Kiểm tra" → "Tiếp tục"):

1. **Gặp cụm mới:** nghĩa, câu ví dụ có tô đậm cụm, nút nghe. Ngay sau đó chọn cụm theo nghĩa tiếng Việt.
2. **Ghép cặp** cụm với nghĩa (từ 2 cụm). **Nghe và chọn**, có nút nghe chậm và "Không nghe được lúc này".
3. **Câu khuyết cả cụm,** chọn cụm hợp. Đây là dạng có bằng chứng tốt nhất với người học Việt Nam.
4. **Điền từ đi kèm** (chỉ khi luyện 1–2 cụm), đặt muộn. Sau khi trả lời luôn hiện và đọc cả cụm đúng.
5. **Xếp câu ví dụ** bằng thẻ từ: chạm để đặt, chạm để bỏ, không cần kéo.
6. **Nói hoặc viết câu của mình** với cụm tự chọn.

Quy tắc:
- Phương án sai luôn là cụm khác nguyên vẹn, không in bản viết sai của cụm đúng.
- Bài làm sai quay lại một lần ở cuối, đáp án được xáo lại.
- Không trừ điểm. Màn hoàn thành ghi "Cụm cần ôn thêm".
- Không có AI vẫn chạy đủ, nhờ ngân hàng cụm từ. Cụm do AI rút ra mà không có trong ngân hàng thì bỏ bài điền từ.

**Thứ tự bài học mới:**
- Chọn cụm: chọn cụm → luyện cụm → (chuẩn bị Part 2) → trả lời → sửa bài → điểm cần nhớ → (cụm từ ý riêng) → ghép câu → nói lại → xong.
- Tự nói: (chuẩn bị Part 2) → trả lời → sửa bài → điểm cần nhớ → luyện các cụm rút ra từ ý của bạn → ghép câu → nói lại → xong.

**Ghép câu:** khi đã có từ 2 cụm, người học ghép hai câu ví dụ của hai cụm. Họ tự chọn từ nối trong 4 từ theo trình độ (`CONNECTOR_CHOICES`). Khi không có AI, câu mẫu được ghép tự động.

**Mỗi màn hình một việc** (skill ui-ux-pro-max: `primary-action`, `progressive-disclosure`), kiểm tra ở 375×812:
- Gợi ý ý tưởng, bài mẫu, nghĩa các cụm và cách đặt từ nối mở trong bottom sheet, không đẩy nội dung.
- Các bản sửa (Của bạn / Tự nhiên / Bước tiếp / Mục tiêu) nằm trong một thẻ có tab. Bài dài hơn 70 từ chỉ hiện 6 dòng, kèm nút "Đọc cả bài".
- Lỗi và khung trả lời có màn riêng "Điểm cần nhớ".
- Part 2 có màn chuẩn bị riêng: thẻ đề, đồng hồ 1 phút, ghi chú. Khi trả lời, thẻ đề thu gọn còn một dòng.
- Hồ sơ là danh sách cài đặt, mỗi dòng mở sheet riêng.
- Ẩn thanh cuộn. Ô nhập có chiều cao tối đa, bài dài cuộn bên trong ô.

## 1f. Hành trình núi sông và tab Giao tiếp (15/11/2026)

**Chỉ giao diện sáng:** bỏ bản tối "Sương đêm". App giữ màu trời, mây, sông, núi kể cả khi điện thoại bật chế độ tối.

**Hai hành trình** (bản đồ vẽ bằng `react-native-svg`, miễn phí, có trong Expo Go):

| Tab | Hành trình | Các chặng |
|---|---|---|
| IELTS | Leo núi, chinh phục đỉnh band mục tiêu | Làng chân núi → Đồi cỏ → Rừng thông → Hồ trên núi → Vách đá → Đỉnh mây (cắm cờ) |
| Giao tiếp | Xuôi dòng sông ra biển | Nguồn suối → Suối rừng → Làng ven sông → Bến đò → Cánh đồng → Cửa biển |

- Mỗi bài là một trạm trên đường mòn hoặc dòng sông. Chạm vào trạm sẽ mở bottom sheet có nội dung bài và nút "Bắt đầu".
- Không khoá bài nào.
- Màu nền đổi dần: thung lũng xanh cỏ ở dưới, vách đá xám xanh ở giữa, trời xanh ở đỉnh. Không dùng màu vàng đất hay nâu.

**Tab Giao tiếp** (collocation nói chuyện hằng ngày, không gắn với IELTS):
- 6 chủ đề: Làm quen, Ăn uống, Mua sắm, Đi lại, Việc hằng ngày, Cảm xúc & ý kiến.
- 36 cụm, chia thành 12 bài, mỗi bài 3 cụm.
- Cách học giống chuỗi luyện cụm (1e). Bài cuối là một tình huống: một người bạn nói một câu (app đọc to), người học trả lời bằng một cụm vừa học.
- Không cần AI. Các cụm vào chung bộ thẻ ôn ở tab Ôn tập.

**Chuyển động** (chỉ chuyển động có ý nghĩa, không lặp vô hạn, đứng yên khi bật "giảm chuyển động"):
- Mây trôi chậm hơn trang khi cuộn (parallax).
- Trạm hiện tại có gợn sóng lan ra, Giọt đứng bên cạnh.
- Học xong một bài, Giọt nhảy sang trạm kế tiếp và bản đồ tự cuộn theo.
- Chuyển cảnh giữa các bài tập mặc định là "Gợn nước". Vẫn đổi được ở `/motion-lab` (chỉ có khi phát triển).

## 1g. Luyện nói: học theo web tham khảo, gợi ý ngay khi đang nói (27/11/2026)

Chi tiết đầy đủ trong [SPEAKING.md](SPEAKING.md); từng màn hình và tiêu chí nghiệm thu trong [docs/speaking/man-hinh.md](docs/speaking/man-hinh.md). Tóm tắt:
- iOS và Android đều là trải nghiệm chính. Web chạy cùng code và luyện được trọn bài. Bố cục đổi theo chiều rộng thật: điện thoại, web trên điện thoại (một tay), tablet, xoay ngang, chia đôi màn hình.
- Không đối đầu trực tiếp với web tham khảo; học chức năng của nó rồi thiết kế lại cho điện thoại, giữ giao diện EngCollo.
- Hai đường vào trên mỗi câu hỏi: tự nói (nói ngay hoặc ghi ý trước) và học cụm trước. Từ 01/12/2026 đường học cụm là **Học cùng Giọt** (SPEAKING §2.8): kể cho Giọt, chạm hai lần chọn ý, hoặc nghe bài mẫu; câu nào cũng chứa cụm của chủ đề và người học nói lại ngay. Thay đường Chọn cụm học kỹ (§2.7: hiểu cụm, ráp câu theo khung, nối ý), vì khi chạy thử nó nhàm và ít nói.
- Một lượt học là một lượt nói, xong ở màn kết quả (rút gọn cùng ngày, SPEAKING §2): Nói ngay 3 màn, Ghi ý trước 4. Ở Học cùng Giọt, lượt chỉ nhắc theo mẫu cũng được lưu và giữ chuỗi ngày, nhưng chặng chỉ tick khi có lượt tự trả lời. Nói lại, luyện kỹ cụm, câu mẫu từ ghi chú, shadowing, học thuộc là **Học thêm**: chỉ hiện sau lượt nói, tách riêng, lưu tiến trình từng phần. Back không làm mất thứ đã xong.
- Điểm khác biệt: gợi ý ngay trong lúc ghi âm, 3 nấc Ý → Cụm từ → Khung câu, micro không dừng.
- Shadowing và học thuộc chính bài mẫu: nghe và nhại, chia nhịp, học cụm, rút gợi ý dần, ghép bài, tự kiểm tra, lưu để ôn.
- Sau cùng: gợi ý theo ngữ cảnh bằng AI, hội thoại trực tiếp với AI.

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

Mỗi bài là một câu hỏi IELTS (Part 1, Part 2 hoặc Part 3) thuộc một chủ đề.

Từ 27/11/2026 (SPEAKING §2) một lượt học chỉ gồm phần **Lượt nói**; bài tính là xong khi màn kết quả hiện ra. Bảng dưới là luồng mới; luồng 7 bước cũ (sửa bài → điểm cần nhớ → luyện cụm → ghép câu → nói lại → tổng kết) vẫn là code hiện tại cho tới khi làm xong mục G1.

| Phần | Màn hình | Người học làm gì | App làm gì |
|---|---|---|---|
| Lượt nói | Câu hỏi | Chọn Nói ngay, Ghi ý trước hoặc Chọn cụm | Đọc to câu hỏi; "Gợi ý ý" mở trong bottom sheet. Không có bài mẫu trước khi nói |
| Lượt nói | (Ghi ý / chọn cụm, hiểu cụm, ráp câu, nối ý) | Ghi vài ý, hoặc chọn 1–3 cụm, luyện 4 dạng đầu, ráp mỗi cụm một câu theo khung tự chọn (Dễ/Vừa/Khó), nối hai ý theo quan hệ logic | Tự lưu ghi chú, cụm đã chọn, câu đã ráp và câu đã nối |
| Lượt nói | Ghi âm | Trả lời 2–4 câu (micro, hoặc gõ khi không nhận dạng được giọng) | Gợi ý 3 nấc khi người học chạm, micro không dừng |
| Lượt nói | Kết quả (điểm hoàn thành) | Nghe lại, xem bản tự nhiên và một góp ý chính, chạm cụm để lưu, bấm Xong | Lưu lượt nói, XP, chuỗi ngày, tick bản đồ ngay khi màn hiện ra; tối đa 2 lỗi (lỗi thứ hai gập) |
| Học thêm | Nói lại có mục tiêu | Nói lại cả câu, vd. "Thử dùng *do well at school*" (tối đa 3 lần) | So với lần trước: cụm đã dùng, chỗ rõ hơn |
| Học thêm | Luyện kỹ cụm | 6–14 bài ngắn (xem 1e), gồm ghép câu | Ưu tiên cụm vừa bí |
| Học thêm | Câu mẫu từ ý đã ghi, Shadowing, Học thuộc | Xem SPEAKING §2.4, §4 | Lưu tiến trình từng phần, học thuộc lưu từng đoạn |

### Hai cách học mỗi câu hỏi (người học tự chọn)

Nguyên tắc: không áp đặt nội dung. Ý tưởng luôn là của người học; app chỉ giúp nói ý đó tốt hơn.

| | 🗣️ Tự nói theo ý mình (freestyle) | 🧩 Chọn cụm từ để luyện |
|---|---|---|
| Bắt đầu | Nói ngay, hoặc ghi ý trước (Việt hoặc Anh) | Xem các cụm của chủ đề (cụm hợp câu hỏi xếp trước, nghe và xem nghĩa ngay trên thẻ), chọn 1–3 cụm |
| Trước khi trả lời | Có thể mở gợi ý ý tưởng (không có bài mẫu) | Từ 01/12/2026 (Học cùng Giọt, SPEAKING §2.8): chạm 2 chip ý → câu chứa cụm → nghe rồi nhắc; hoặc chọn bài mẫu → nghe rồi nhắc từng câu. Lượt tự trả lời chỉ hiện từ khoá. (Trước đó: Hiểu cụm → Ráp câu theo khung → Nối ý → mức hỗ trợ, §2.7) |
| Khi trả lời | Ghi âm, ý đã ghi nằm sẵn trong khay gợi ý | Như bên trái, cụm đã chọn nằm sẵn trong khay và tự tick khi đã nói ra |
| Kết quả (xong bài) | Bản tự nhiên, một góp ý chính, chạm cụm rút từ ý mình để lưu | Xem cụm đã chọn nào đã dùng được; cụm mới từ ý riêng cũng chạm để lưu |
| Học thêm | Nói lại có mục tiêu, luyện kỹ cụm, câu mẫu từ ý đã ghi, shadowing, học thuộc | như bên trái; luyện kỹ ưu tiên cụm đã chọn mà chưa nói được |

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
  - 💡 Gợi ý ý tưởng: 3 hướng trả lời bằng tiếng Việt + 3–4 cụm từ hợp với câu hỏi. Có trước khi nói.
  - 📘 Xem bài mẫu: bài mẫu dễ (khoảng 5.5); band mục tiêu từ 6.0 trở lên thì có thêm bài mẫu nâng cao (khoảng 7.0). Từ 27/11/2026 chỉ mở sau lượt nói (Học thêm), để ý của người học luôn đi trước.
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
| 1 — Prototype | Onboarding, lộ trình 6 chủ đề × 4 bài (Part 1 → 2 → 3), hai cách học, vòng học, sổ tay, ôn tập, hồ sơ, chạy được không cần AI | Xong, đã chạy thử trên web |
| 1b — Chuẩn store | Tên EngCollo, ID `com.engcollo.app`, EAS, đồng ý AI, báo cáo nội dung AI, màn quyền riêng tư, backend chia tầng | Xong trong code; còn việc ngoài code trong [store-checklist](docs/store-checklist.md) |
| 2 — Giọng nói | Nút micro ở mọi ô trả lời (`expo-speech-recognition`); trong Expo Go tự chuyển về micro bàn phím | Đã code, chưa thử trên iPhone (cần development build) |
| 2b — Hỏi tiếp bằng giọng | Sau bài nói, AI hỏi 1–2 câu follow-up và đọc to, người học trả lời bằng giọng | Chưa làm |
| 2c — Nền móng phần nói | Giai đoạn 0 trong [SPEAKING.md](SPEAKING.md) §9: chạy trên iPhone và Android, responsive, phòng trưng bày màn hình, lõi ghi âm | Chưa làm |
| 2d — Lượt nói ngắn, hai đường vào, gợi ý khi nói, kết quả và Học thêm | Giai đoạn 1–2: rút gọn luồng (xong ở kết quả, luật Back, lưu tiến trình), Nói ngay / Ghi ý trước, khay gợi ý 3 nấc, nghe lại, bản sửa chạm được, nói lại có mục tiêu, luyện kỹ cụm, câu mẫu từ ghi chú | Chưa làm |
| 2e — Shadowing và học thuộc | Giai đoạn 3 (kiểm tra trước, chỉ sửa đoạn quên) | Chưa làm |
| 2f — Phần còn lại của web tham khảo, AI trực tiếp | Giai đoạn 4–5: câu mẫu nhiều kiểu, thi thử, bài mẫu theo band, gợi ý bằng AI, hội thoại với AI | Chưa làm |
| 3 — Ra mắt | Icon, ảnh store, đăng chính sách, server HTTPS, thử nghiệm kín (TestFlight, Google Play closed testing ≥12 người × 14 ngày), thông báo nhắc học, gói trả phí (IAP) | Chưa làm |
| 4 — Sau ra mắt | Thêm chủ đề (mục tiêu 16), đăng nhập và đồng bộ, lộ trình giao tiếp | Chưa làm |

Ngoài phạm vi: chấm band chính thức (app chỉ hiện band ước lượng, xem SPEAKING.md §6), chấm phát âm từng âm bằng dịch vụ có phí (để sau, hỏi chủ app trước). Hội thoại với AI nay nằm trong mốc 2f.

## 5. Công nghệ

- **App:** Expo SDK 58, React Native 0.88, TypeScript, Expo Router, React Compiler. Một code chạy iOS, Android và web.
- **Trạng thái:** Zustand, lưu trên máy bằng AsyncStorage (khoá `engcollo-v1`). Chưa có đăng nhập.
- **Giao diện:** Reanimated (chuyển động), expo-haptics (rung), Baloo 2 + Nunito, MaterialCommunityIcons.
- **Giọng:** `expo-speech` (đọc to), `expo-speech-recognition` (nói thành chữ, do Apple/Google xử lý).
- **Gọi mạng (app):** `src/services/` (HTTP client có timeout); chỉ gọi AI khi người học đã đồng ý.
- **Backend:** Node ≥ 22.18 chạy TypeScript trực tiếp, framework Hono, Zod, `@anthropic-ai/sdk` (structured output). Chia tầng routes → controllers → services → domain, provider/repository thay được. Chi tiết: [docs/architecture.md](docs/architecture.md). App không bao giờ chứa API key.
- **Model:** mặc định `claude-opus-5-5`, đổi bằng `AI_MODEL` (vd. `claude-haiku-5-5` rẻ hơn nhiều). Đo chất lượng trước khi đổi.
- **Không có AI:** chưa cấu hình `EXPO_PUBLIC_API_URL`, chưa đồng ý, hoặc AI lỗi → ngân hàng cụm từ và bài mẫu (`src/lib/offline.ts`).
- **Build:** EAS Build trên cloud (không cần Mac); profile `development`, `preview`, `production` trong `eas.json`.

## 6. Lệnh

```
App (thư mục gốc)
  npm install
  npx expo start            # Expo Go trên iPhone (cùng Wi-Fi); bấm w để mở web
  npm run typecheck
  npm run lint
  npm test                  # 62 test logic

Backend (server/)
  npm install
  cp .env.example .env      # điền ANTHROPIC_API_KEY
  npm run dev               # http://localhost:8787, tự tải lại khi sửa
  npm run check             # typecheck + 14 test (model giả, không tốn tiền)

Build (cần tài khoản Expo; iOS cần Apple Developer)
  npx eas-cli@latest build --profile preview --platform ios
```

App trỏ tới backend qua `EXPO_PUBLIC_API_URL` trong `.env` ở thư mục gốc (xem `.env.example`).

## 7. Cấu trúc thư mục

```
src/app/            màn hình (Expo Router): onboarding, consent, privacy, (tabs)/ (IELTS, Giao tiếp, Ôn tập, Sổ tay, Hồ sơ), lesson/[id], talk/[id]
src/components/     ui.tsx (có Sheet), lesson.tsx, lesson-frame.tsx, drill.tsx (luyện cụm), step-motion.tsx, journey.tsx (bản đồ), fun.tsx (linh vật, hoạt hình), choice.tsx
src/services/       api/client.ts, feedback.ts, reports.ts
src/lib/            logic thuần (logic.ts, offline.ts, drill.ts, journey.ts), store.ts, voice.ts, motion.ts, types.ts
src/data/           lessons.ts (IELTS: chủ đề, câu hỏi, ngân hàng cụm, bài mẫu, cue card), talk.ts (cụm giao tiếp)
src/config/app.ts   biến EXPO_PUBLIC_* (không chứa bí mật)
tests/              test logic thuần của app
server/src/         backend chia tầng (xem docs/architecture.md)
server/tests/       test HTTP và đơn vị của backend
docs/               nghiên cứu IELTS, kiến trúc, checklist store, bản nháp pháp lý
.claude/skills/     skill ui-ux-pro-max (thiết kế giao diện)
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

- App: `node:test` cho logic thuần (chuỗi ngày, Leitner, band, khung trả lời, chọn cụm từ, chuỗi luyện cụm, ghép câu, dữ liệu bài học).
- Backend: test cả chuỗi HTTP với model giả (400, 413, 429, 502, báo cáo, 404, header bảo mật) và test đơn vị (env, quy tắc, rate limiter, prompt, schema).
- Giao diện: chạy thử trên web ở 375px, sáng và tối.
- Chưa có: thử trên máy thật, bộ đánh giá chất lượng sửa bài của AI (30–50 câu trả lời thật nhiều trình độ, chấm tay) trước khi chọn model rẻ hơn.

## 10. Ranh giới

- **Luôn làm:** giữ API key ở backend; hỏi đồng ý trước khi gửi dữ liệu tới AI; không lưu, không log câu trả lời của người học trên server; giới hạn độ dài đầu vào; ghi rõ band chỉ là ước lượng; giữ nút báo cáo nội dung AI.
- **Hỏi trước:** thêm dịch vụ trả phí, đổi model mặc định, thu thập thêm dữ liệu người dùng, đổi bundle ID, nộp lên store.
- **Không bao giờ:** nhúng API key vào app; hứa điểm IELTS; dùng tên, hình ảnh, nội dung của Duolingo, ELSA hay web tham khảo trong SPEAKING.md; chép bộ đề IELTS có bản quyền.

## 11. Kiếm tiền (đề xuất, chưa kiểm chứng)

- Miễn phí: 1 bài mới mỗi ngày, ôn tập không giới hạn.
- Trả phí: học không giới hạn, luyện giọng (mốc 2), sổ tay xuất PDF.
- Giá tham chiếu thị trường: ELSA trên App Store Việt Nam 145.000đ/tháng, 1.095.000đ/năm.
- Mua gói qua Apple In-App Purchase (bắt buộc với nội dung số trên iOS).
- Chi phí cố định: Apple Developer 99 USD/năm, Google Play 25 USD một lần.
- Chi phí AI mỗi buổi: chưa đo. Mỗi bài có 3 lần gọi AI; đo bằng `usage` trong log backend.

## 12. Tiêu chí hoàn thành mốc 1

- [x] Mở app lần đầu → onboarding → đồng ý AI → vào lộ trình.
- [x] Hoàn thành trọn một bài khi chưa có AI, không lỗi.
- [x] Sau bài học: sổ tay có cụm từ, mẫu câu, bài nói, lỗi cá nhân.
- [x] Thẻ ôn xuất hiện ở tab Ôn tập và chuyển hộp đúng.
- [ ] Đổi band mục tiêu trong Hồ sơ có hiệu lực ở bài sau (chưa thử riêng).
- [x] Đóng mở lại app vẫn giữ tiến độ.
- [x] Typecheck, lint, test app và backend đều qua.
- [ ] Backend trả đúng cấu trúc với API key thật (chưa có key).
- [ ] Chạy trên iPhone qua Expo Go.

## 13. Câu hỏi còn mở

1. ~~Tên chính thức của app~~ → **EngCollo** (14/11/2026).
2. Model AI nào cân bằng chất lượng và chi phí (cần đo với key thật).
3. Giá gói và giới hạn miễn phí.
4. Nơi đặt backend có HTTPS (Render, Railway, Fly.io; hoặc Cloudflare Workers sau khi đổi rate limiter).
5. Đăng ký Apple Developer dưới tên cá nhân hay tổ chức (ảnh hưởng tên người bán hiển thị trên store).
6. Nơi đăng chính sách quyền riêng tư công khai (repo private nên chưa dùng GitHub Pages miễn phí được).

