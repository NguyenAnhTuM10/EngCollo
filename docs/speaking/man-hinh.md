# Hợp đồng màn hình: phần luyện nói

Mỗi màn có một mã. Code, bản thiết kế (canvas https://claude.ai/artifact/SNBhHjYNwjEcTdp136C9vk, bản lưu ở `docs/design/speaking/project/`), phòng trưng bày màn hình và test đều dùng cùng mã đó. Hướng đi và luật chung ở [SPEAKING.md](../../SPEAKING.md).

Cách dùng:
1. Trước khi làm một màn: đọc mục của màn đó và xem artboard cùng mã.
2. Làm xong: đi hết danh sách **Nghiệm thu**, mỗi dòng phải trả lời được "có / không" khi nhìn màn hình hoặc chạy test.
3. Đổi thiết kế: sửa file này và bản thiết kế cùng lúc, ghi ngày.

Đổi ngày 27/11/2026 (lần 2): rút gọn luồng theo SPEAKING §2. Lượt học xong ở K-01; Học thêm chỉ hiện sau lượt nói; thêm Q-02, C-02 (nhớ nhanh), C-03 (luyện kỹ), luật Back; câu mẫu từ ghi chú tách khỏi N-01 thành N-02 (Học thêm); K-03 thành Nói lại có mục tiêu; S-01 và M-05 theo kiểu kiểm tra trước.

Đổi ngày 29/11/2026: đường Chọn cụm thành đường học kỹ (SPEAKING §2.7): C-02 thành Hiểu cụm (4 dạng đầu), thêm C-04 Ráp câu, C-05 Nối ý, R-03 Mức hỗ trợ, khối "Bạn đã dùng" và thẻ Tiếp theo ở K-01; Học thêm thêm C-06, C-07, N-03; C-03 thành Luyện sâu ở đường này; ví dụ chuẩn E8–E10. Bản thiết kế C-02, C-04 (4 trạng thái) và C-05 (2 bước) có trên canvas từ 29/11 (`BuildSentence.dc.html`, `Connect.dc.html`); R-03, K-01 đường Chọn cụm, C-01/Q-02 khi đã học vài cụm, C-06, C-07, N-03 vẽ ngày 29/11 (`SupportLevel.dc.html`, `ChunksResult.dc.html`, `LearnedChunks.dc.html`, `ChunksExtras.dc.html`).

Tick ngày 28/11/2026 sau G1–G4 (đã merge vào `main`): chỉ những ô đã kiểm trên web (375×812, 360×640) hoặc bằng `node --test`. Ô cần máy thật (Back Android, vuốt iOS, micro, âm thanh), cần AI, hoặc thuộc phần chưa làm (file ghi âm N4, xoay máy N2, N-02, S-01, M-01…M-05, L-01…L-03) vẫn để trống.

## Chung cho mọi màn

- **Lớp chiều rộng** (SPEAKING §5): Gọn < 600, Vừa 600–839, Rộng ≥ 840; Thấp khi cao < 480.
- **Khung bài học** (đã có, `LessonFrame`): nút đầu màn, chỉ báo tiến độ, thanh hành động dưới cùng. Ở lớp Rộng thanh hành động nằm dưới ô luyện, không kéo dài hết màn.
- **Nút đầu màn:** Q-01, Q-02, K-01 có ✕ bên trái (về bản đồ; ✕ luôn là "lưu rồi thoát"). Các màn khác trong lượt nói (N-01, C-01, C-02, C-04, C-05, R-01, K-03) có ‹ bên trái (về một bước, theo bảng Back) và ✕ bên phải. Màn Học thêm (C-03, N-02, S-01, M-01 … M-05) chỉ có ‹ về nơi đã mở.
- **Chỉ báo tiến độ trong lượt nói:** các chấm, chỉ đếm màn của đường đã chọn: Nói ngay 3 (Câu hỏi · Nói · Kết quả), Ghi ý trước 4, Chọn cụm 7 từ P2–P3 (Câu hỏi · Chọn · Hiểu · Ráp · Nối · Nói · Kết quả; C-02 và C-04 mỗi màn tính một chấm dù có nhiều cụm; trước đó 5); Part 2 thêm thẻ đề vào Nói ngay. Q-01 chưa có chấm vì chưa chọn đường. Mỗi phần Học thêm có chỉ báo riêng của nó.
- **Thứ tự** (SPEAKING §2.1): trước lượt nói không có bài mẫu, câu mẫu, shadowing. Học thêm chỉ hiện từ K-01 trở đi. Không dùng icon ổ khoá.
- **Token:** màu, font, bo góc, khoảng cách lấy từ `src/constants/theme.ts`. Không thêm màu mới khi chưa hỏi chủ app.
- **Chỗ chạm** ≥ 48px; nút ghi âm 72px. Chữ đọc ≥ 16px; chữ trong khay gợi ý ≥ 18px.
- **Chuyển động:** khay và sheet trượt bằng ease-out có thời lượng, không dùng lò xo; tắt khi máy bật giảm chuyển động.
- **Không AI:** màn vẫn chạy, nhãn ghi rõ "bài mẫu" hoặc "khung câu".

## Điều hướng và Back (mọi màn)

Back = nút Back của Android, vuốt từ mép trái trên iOS, nút ‹ trên màn.

| Đang ở | Back sẽ |
|---|---|
| Khay gợi ý hoặc sheet đang mở | Thu lại trước |
| R-01, K-03 đang ghi âm | Hỏi "Bỏ lượt đang ghi?" với **Ghi tiếp** (chính) và **Bỏ lượt này** |
| N-01, C-01, C-02, C-04, C-05 | Về màn trước, giữ ghi chú, cụm đã chọn, câu đã ráp và câu đã nối |
| K-01 | Về bản đồ (lượt nói đã lưu), không hỏi |
| Q-02 | Về bản đồ |
| C-03, K-03 (chưa ghi), N-02, S-01, M-01 … M-05 | Về nơi đã mở nó (K-01 hoặc Q-02), giữ tiến trình phần đó |

- **Nghiệm thu:**
  - [ ] Back Android ở từng dòng của bảng cho đúng cột "Back sẽ".
  - [ ] Vuốt mép trái trên iOS cho cùng kết quả; khi đang ghi âm không thoát cả bài.
  - [x] Không có đường Back hay ✕ nào làm mất lượt nói đã có kết quả, ghi chú, cụm đã lưu hay đoạn đã thuộc.

## Trước lượt nói

### Q-01 · Câu hỏi và hai đường vào (chưa nói lần nào)
- **Việc chính:** chọn cách luyện câu này.
- **Bắt buộc có:** tag chủ đề · Part; câu hỏi tiếng Anh; nghĩa tiếng Việt; nút "Nghe câu hỏi"; nút nhỏ "Gợi ý ý" (sheet câu hỏi gợi mở tiếng Việt, như `QuestionHelp` hiện có nhưng bỏ phần bài mẫu); thẻ *Tự nói theo ý mình* (tag "Nhớ lâu nhất") với hai nút **Nói ngay** và **Ghi ý trước**; thẻ *Chọn cụm từ để luyện*; dòng "Cách nào cũng kết thúc bằng câu trả lời của chính bạn"; dòng "Nói xong sẽ mở thêm: Shadowing · Học thuộc · Luyện kỹ cụm".
- **Không có:** bài mẫu, câu mẫu (chuyển vào Học thêm, xem Q-02).
- **Trạng thái:** lần đầu; đã có ghi chú (nút Ghi ý trước đổi thành "Xem ý đã ghi"); đã chọn cụm nhưng chưa nói (thẻ Chọn cụm ghi "Đã chọn 2 cụm"). Đã nói ít nhất một lượt thì mở Q-02 thay cho Q-01.
- **Bố cục:** Gọn như thiết kế. Rộng: hai thẻ nằm cạnh nhau, ô hỗ trợ hiện Gợi ý ý.
- **Nghiệm thu:**
  - [x] Ở 375×812 thấy đủ cả hai thẻ và hai nút của thẻ Tự nói mà không cuộn.
  - [x] Ở 360×640 hai thẻ vẫn thấy được, chỉ cuộn trong vùng nội dung.
  - [x] Nói ngay → R-01 (Part 2: → N-01 dạng Part 2); Ghi ý trước → N-01; Chọn cụm → C-01.
  - [x] Không có nút hay liên kết nào mở bài mẫu hoặc câu mẫu.

### N-01 · Ghi ý trước
- **Việc chính:** ghi vài ý của mình trước khi nói.
- **Bắt buộc có:** câu hỏi thu gọn một dòng, nút nghe; ô ghi chú (chữ gợi ý "Ghi ý bằng tiếng Việt hoặc tiếng Anh đều được…", tự lưu, dòng trạng thái "Đã lưu"); dòng "Ý này sẽ nằm sẵn trong khay gợi ý khi bạn nói"; hành động **Bắt đầu nói** (sang R-01).
- **Dạng Part 2:** thẻ đề (các ý cần nói) ngay trên ô ghi chú, đồng hồ chuẩn bị 1 phút tuỳ chọn (chạy khi chạm, hết giờ không tự chuyển màn). Chỉ một chỗ ghi; Nói ngay ở Part 2 cũng qua màn này nhưng không bắt chờ.
- **Không có:** Tạo câu mẫu, Shadowing câu mẫu (chuyển sang N-02, sau lượt nói; 27/11/2026, lần 2).
- **Trạng thái:** trống (Bắt đầu nói vẫn bật); đang gõ; đã lưu; mở lại (ghi chú cũ).
- **Bố cục:** Gọn: ghi chú trên, hành động ở thanh dưới. Rộng: ghi chú ở ô luyện, ô hỗ trợ hiện Gợi ý ý.
- **Nghiệm thu:**
  - [x] Gõ rồi thoát app, mở lại: ghi chú còn nguyên.
  - [x] Ô nhập chữ ≥ 16px (Safari trên iPhone không tự phóng to).
  - [x] Ghi chú xuất hiện lại làm gợi ý trong R-02 nấc Ý.
  - [x] Part 2: không phải nhập ý hai lần.

### N-02 · Câu mẫu từ ý đã ghi (Học thêm)
- **Việc chính:** xem ý mình đã ghi được nói thành câu mẫu có khung, rồi nghe hoặc nhại.
- **Mở từ:** K-01 hoặc Q-02, chỉ khi câu đó có ghi chú.
- **Bắt buộc có:** ghi chú gốc (thu gọn, chạm để xem đủ); kết quả 3 phần có nhãn **Trả lời trực tiếp**, **Giải thích**, **Ví dụ**, mỗi phần một câu tiếng Anh và một nút nghe; hành động **Shadowing câu mẫu này** (sang S-01) và **Xong**.
- **Trạng thái:** đang tạo; đã tạo; không AI (3 khung câu kèm ý đã ghi, nhãn "Khung câu, chưa phải bản sửa"); lỗi mạng (giữ ghi chú, nút thử lại).
- **Bố cục:** Gọn: một cột. Rộng: trong ô hỗ trợ, tab Học thêm.
- **Nghiệm thu:**
  - [ ] Không thấy được màn này trước lượt nói đầu tiên của câu.
  - [ ] Kết quả luôn đủ 3 phần theo đúng thứ tự, mỗi phần nghe được riêng.
  - [ ] Shadowing câu mẫu này mở S-01 với tag "Từ ý đã ghi của bạn".

> **Đã xoá ngày 02/12/2026 (Y6):** các màn C-01…C-07, N-03 và R-03 bên dưới không còn trong app (đường Chọn cụm và Ráp câu được thay bằng Học cùng Giọt, SPEAKING.md §2.8). Giữ lại để tra cứu. C-03 "Luyện kỹ cụm" của đường Tự nói vẫn còn.

### C-01 · Chọn cụm
- **Bố cục Rộng (phương án B, chủ app chọn 30/11/2026, `WideChunksB.dc.html`):** trái 440px: câu hỏi, tiến độ chủ đề "Đã học N/M cụm"; phải: danh sách cụm (chưa học trước, đã học có ✓ "Đã học"), đếm "2/3"; nút chính "Học N cụm" ở chân, căn phải.
- Giữ `ChunkPicker` hiện có. Thêm: mỗi thẻ cụm có nút nghe và nghĩa tiếng Việt ngay trên thẻ; tối đa 3 cụm; nút chính "Học nhanh N cụm" (sang C-02).
- **Nghiệm thu:** [x] nghe được từng cụm mà không rời màn; [x] chọn cụm thứ 4 không được và có lời nhắc nhẹ.
- **Từ P1b/P5 (29/11/2026):** chỉ liệt kê cụm có đủ dữ liệu `vi` / `role` / `hint` cho câu hỏi này. Cụm chưa học xếp trước (cụm hợp câu hỏi đầu tiên như nay); cụm **đã học** có dấu ✓ "Đã học", xếp sau, vẫn chọn được để ôn. Đầu màn: "Đã học 3/8 cụm của chủ đề". Nút chính đổi thành "Học N cụm".
  - [x] Đã học 3 cụm ở câu khác cùng chủ đề → 3 cụm đó có ✓ ở đây và nằm sau các cụm chưa học (test E11.2 kiểm tra thứ tự và cờ đã học).
  - [x] Chọn lại cụm đã học vẫn đi trọn đường như cụm mới.

### C-02 · Hiểu cụm *(thay "Nhớ nhanh" từ P2, 29/11/2026)*
- **Bố cục Rộng (phương án B, chủ app chọn 30/11/2026, `WideChunksB.dc.html`):** trái: cụm đang học (nghe, nghĩa, câu ví dụ); phải: bài của bước (gặp cụm, chọn theo nghĩa, nghe, cụm trong câu); chân: "Bỏ qua, nói luôn" + Kiểm tra.
- **Việc chính:** hiểu nghĩa, nghe và nhận ra cụm trong câu, trước khi ráp câu.
- **Bắt buộc có:** 4 dạng đầu của `buildDrill` cho mỗi cụm đã chọn: `intro` (nghe, nghĩa, ví dụ), `meaning`, `listen`, `chunk`. Câu sai quay lại một lần ở cuối (`withRetry`), không bắt làm lại ngay. Liên kết nhỏ "Bỏ qua, nói luôn" (sang R-01; không phải nút chính, vì SPEC §2.5: mọi bước bỏ qua được).
- **Không có:** `match`, `gap`, `order`, `write`, ghép câu (chuyển sang C-03 Luyện sâu).
- **Chỉ báo tiến độ:** cả C-02 tính một chấm; bên trong có thanh nhỏ riêng.
- **Nghiệm thu:**
  - [x] Chọn 3 cụm → đúng 12 bài (4 × 3) cộng các bài sai quay lại, rồi sang C-04 (test + web 29/11).
  - [x] Không có bài nào thuộc 4 dạng sau.
  - [x] Sai không phải làm lại ngay; bài sai xuất hiện lại đúng một lần ở cuối (web: bài nghĩa sai quay lại với nhãn "Thử lại").
  - [ ] Ở 375×812 và 360×640 mỗi bài không cần cuộn trang, nút Kiểm tra trong 1/3 dưới.

### C-04 · Ráp câu *(P2)*
- **Bố cục Rộng (phương án B, chủ app chọn 30/11/2026, `WideChunksB.dc.html`):** trái: cụm (nghe, nghĩa), ý tiếng Việt, 2–3 khung Dễ/Vừa/Khó xếp dọc (một khung "gợi ý cho bạn"); phải: công thức khung đã chọn, ô ráp (thẻ từ hoặc ô gõ), dòng kiểm tra cơ bản; chân: Xem gợi ý câu + Kiểm tra.
- **Từ P6:** đường Tự nói cũng mở C-04 trong Học thêm ở K-01 và Q-02 khi bản tự nhiên có cụm phù hợp. Nút **Xong** về nơi mở, Q-02 đếm lượt ráp.
- **Việc chính:** mỗi cụm ráp được một câu của mình theo một khung.
- **Bắt buộc có**, mỗi cụm một màn: cụm (nút nghe, nghĩa); 2–3 chip khung có nhãn mức **Dễ / Vừa / Khó**, một chip có tag "gợi ý cho bạn" theo mức của cụm; công thức khung khi đã chọn, vd. *I'm not used to + N*; ý tiếng Việt gợi ý (vd. "Tôi chưa quen nhịp sống hối hả"); ô ráp câu (thẻ từ ở mức cụm 1–2, ô gõ ở mức 3+); nút **Kiểm tra**. Đúng: câu hiện với cụm tô bạc hà, sang cụm sau. Chưa đạt: chỉ ra phần thiếu ("Thiếu cụm *a fast pace of life*" hoặc "Khung cần *I'm not used to* ở đầu câu"), sửa lại hoặc **Xem gợi ý câu** (hiện câu ví dụ của khung với cụm này, không tính lỗi).
- **Luật:** chỉ hiện khung có loại chỗ trống khớp loại cụm (E8). Người học chọn khung nào cũng được. Cụm đã ở mức 4–5 được bỏ qua. Có AI: sửa câu đầy đủ (tối đa 2 lỗi); không AI: nhãn "Kiểm tra cơ bản: đúng cụm và đúng khung".
- **Trạng thái:** chưa chọn khung (ô ráp ẩn); đã chọn; đang kiểm (AI); đạt; chưa đạt; đã ráp trước đó (mở lại bài: câu cũ hiện sẵn, sửa được).
- **Nghiệm thu:**
  - [x] Với E8, *a fast pace of life* chỉ có các khung nhận N; *do well at school* chỉ có khung nhận V hoặc V-ing, và câu ví dụ dùng *doing well at school* khi khung cần V-ing.
  - [x] Câu "I'm not used to the fast pace of life." đạt với khung *I'm not used to + N* (chấp nhận *the* thay *a*).
  - [x] Câu không có cụm thì chưa đạt và màn ghi đúng phần thiếu (test; web: thiếu khung → "Có cụm rồi. Khung cần “because of” trong câu.").
  - [x] Câu đã ráp còn nguyên khi thoát và mở lại bài (web: tải lại trang, mở lại C-04 thấy câu cũ và "Ráp lại câu này").
  - [x] Ô gõ ≥ 16px; chip khung ≥ 48px cao (web 375×812: không chỗ chạm nào < 48px).
  - [x] 375×812: không cuộn trang, kể cả khi đã xếp hết thẻ và có câu nhắc; 360×640: chỉ cuộn trong vùng nội dung, nút chính vẫn thấy.
- **Chưa làm ở P2:** sửa câu bằng AI (mới có kiểm tra cơ bản); mức của cụm chưa lưu nên mọi cụm đang ở mức 1 (thẻ từ khi chọn khung Dễ, gõ chữ khi chọn khung khác), lưu mức ở P5.

### C-05 · Nối ý *(P3)*
- **Bố cục Rộng (phương án B, chủ app chọn 30/11/2026, `WideChunksB.dc.html`):** trái: hai câu đã ráp, bước 1 quan hệ (Vì… nên / Trái ngược / Thêm ý) và lời nhắc nhẹ của app; phải: bước 2 cách nối có công thức, câu ghép sửa được, Nghe. Hai bước thấy cùng lúc (trên điện thoại là hai màn con).
- **Việc chính:** nối hai ý thành một câu có quan hệ logic rõ.
- **Bắt buộc có:** hai câu (cụm tô bạc hà); **Bước 1** "Hai ý này quan hệ thế nào?" với 3 chip *Vì… nên* / *Trái ngược* / *Thêm ý*; **Bước 2** (chỉ hiện sau Bước 1) các cách nối của quan hệ đó, mỗi cách một dòng kèm công thức: *although* → "Although + ý 1, ý 2.", *while* → "While + ý 1, ý 2.", *however* → "Ý 1. However, ý 2.", *so* → "Nguyên nhân, so + kết quả.", *because* → "Kết quả + because + nguyên nhân." (app tự đảo thứ tự), *as a result* → "Nguyên nhân. As a result, kết quả."; *and* → "Ý 1, and ý 2.", *also* → "Ý 1. Also, ý 2." cho Thêm ý (`CONNECTORS` trong `src/lib/sentence.ts`); nút **Ghép câu** → câu đã ghép (người học sửa được) và nút nghe.
- **Luật:** quan hệ suy ra từ `role` của hai cụm (lợi + hại → Trái ngược; nguyên nhân + kết quả → Vì… nên; còn lại → Thêm ý), nên cặp nào cũng nối được. Hai câu lấy từ C-04 (câu người học đã ráp); 3 cụm thì nối cặp có quan hệ Trái ngược hoặc Vì… nên trước, không có thì cặp đầu. Chọn khác quan hệ suy ra: nhắc nhẹ "App nghĩ hai ý này trái ngược, bạn vẫn có thể giữ cách của mình" và cho đi tiếp với lựa chọn của người học (không AI), hoặc AI xét theo đúng câu họ viết. Không bao giờ báo sai, không tính lỗi. Chỉ chọn 1 cụm: bỏ C-05. Câu ghép bỏ *I think* / *I find that* ở đầu vế đi sau *Although* / *While* ("Although big cities offer…", không phải "Although I think big cities…"); thêm vào `joinWith` ở P3, có test.
- **Nghiệm thu:**
  - [x] Với E9, chọn Trái ngược rồi although → đúng câu E9; chọn however → đúng câu E9 dạng hai câu (test; web home-3: "Although big cities offer more job opportunities, because of the cost of living, …", đã bỏ "I think").
  - [x] Bước 2 không hiện trước khi chọn quan hệ (web: "Chọn quan hệ ở trên trước").
  - [x] Mỗi cách nối đều hiện công thức của nó.
  - [x] Chọn 1 cụm thì đi thẳng từ C-04 sang R-01 (web: 6 chấm, nút "Sang phần nói").
  - [x] Chọn khác quan hệ app suy ra: lời nhắc với "Đổi sang …" / "Giữ …", cả hai đi tiếp; câu đã sửa được lưu (`joined`) với quan hệ người học giữ (web 29/11).
  - [x] 3 cụm: 7 chấm, Nối ý là chấm 5; Part 2 (edu-p2): 8 chấm, sau Nối ý sang thẻ đề N-01.
  - [x] 375×812 không cuộn ở mọi trạng thái, nút chính trong 1/3 dưới; 360×640 chỉ vùng nội dung cuộn.
- **Biết trước (29/11):** câu ghép máy từ hai câu người học có thể gượng ("Although X, because of Y, Z", "Also, I think…"); người học sửa được trong ô, AI làm mượt ở vòng sau. Ô câu ghép là ô gõ thường (không có nút đọc chính tả) để vừa 375×812.

### C-02 cũ · Nhớ nhanh cụm *(G4, còn trong code tới P2)*
- **Việc chính:** nhớ lại mỗi cụm một lần rồi đi nói.
- **Bắt buộc có:** mỗi cụm đã chọn một màn: nghĩa tiếng Việt (vd. "làm bố mẹ tự hào"), nút nghe, cụm có một chỗ trống (vd. *make my parents ___*), chọn hoặc gõ phần còn thiếu. Đúng: hiện cả cụm và câu ví dụ. Sai: hiện đáp án ngay, không bắt làm lại. Nút **Dùng cụm này để nói ngay** (bỏ qua các cụm còn lại, sang R-01).
- **Luật:** phương án sai lấy từ cụm khác (đã chọn hoặc của bài), không bao giờ là chữ viết sai của đáp án (luật luyện cụm hiện có trong `drill.ts`).
- **Nghiệm thu:**
  - [x] Chọn 3 cụm → tối đa 3 màn, rồi sang R-01.
  - [x] Sai không phải làm lại.
  - [x] Ở R-02b có sẵn đúng các cụm đã chọn.

### C-03 · Luyện kỹ cụm (Học thêm)
- Tám dạng luyện cụm hiện có (`DrillRun`), gồm ghép câu. Mở từ K-01, Q-02 hoặc tab Ôn tập. Cụm vừa bí đứng đầu (E7).
- **Từ P5, ở đường Chọn cụm là "Luyện sâu cụm":** chỉ `match`, `gap`, `order`, `write` và ghép câu (4 dạng đầu đã làm ở C-02); đứng đầu hàng Học thêm.
- **Nghiệm thu:** [x] mở từ K-01 thì xong quay về K-01; [x] tiến trình lưu khi xong một lượt; [x] câu sai quay lại một lần ở cuối như hiện tại; [x] mở từ K-01 của đường Chọn cụm thì không có `intro`, `meaning`, `listen`, `chunk`.

### C-06 · Mở rộng câu (Học thêm) *(P6)*
- **Bố cục Rộng (phương án B, chủ app chọn 30/11/2026, `WideChunksB.dc.html`):** trái: 3 bậc, câu gốc, câu hỏi gợi mở, công thức, thẻ "Bậc sau"; phải: ô viết (bậc đối lập: ô chỉ cho vế sau Although, câu có lý do hiện cố định dưới ô); chân: Xem gợi ý + Kiểm tra. Màn xong: câu cuối 3 phần ở cột phải.
- Từ một câu đã ráp ở C-04: câu đơn → **thêm lý do** (người học tự viết vế *because…*) → **thêm đối lập** (*Although…, …*). Mỗi bậc người học tự nối trước; "Xem gợi ý" mới hiện câu mẫu của bậc đó.
- **Nghiệm thu:** [ ] không bậc nào hiện câu hoàn chỉnh trước khi người học thử; [ ] xong quay về K-01, Q-02 đếm số lần.

### C-07 · Đổi khung (Học thêm) *(P6)*
- **Bố cục Rộng (phương án B, chủ app chọn 30/11/2026, `WideChunksB.dc.html`):** trái: câu đã ráp (tag khung cũ) và các khung khác dạng radio Dễ → Khó; phải: công thức khung đang chọn, ô viết trống, dòng kiểm tra; chân: Xem gợi ý câu + Kiểm tra.
- Cùng một ý, nói bằng khung khác cùng chức năng, vd. *I don't like the fast pace of life* → *I'm not comfortable with…*. Chỉ đề xuất khi cụm đã ráp đạt ở khung Dễ.
- **Nghiệm thu:** [ ] khung đưa ra khác khung đã dùng và khớp loại cụm; [ ] xong quay về K-01.

### N-03 · Bài mẫu từ cụm đã chọn (Học thêm) *(P6)*
- **Bố cục Rộng (phương án B, chủ app chọn 30/11/2026, `WideChunksB.dc.html`):** trái: bài ghép (Trả lời → Lý do → Ví dụ, mỗi câu một nút nghe) và Nghe cả bài; phải: Điền cụm vào bài hiện luôn cùng lúc với bài mẫu (không chuyển chế độ như điện thoại); chân: Kiểm tra.
- Ghép các câu người học đã ráp (C-04) và câu đã nối (C-05) thành một câu trả lời ngắn có nhãn **Trả lời** → **Lý do** → **Ví dụ**; câu nào cũng nghe được. Hành động: **Shadowing bài này** (S-01) và **Thử nói khi ẩn mẫu** (M-05). Có AI: AI làm mượt bài, giữ đúng các câu của người học; không AI: nối bằng câu ví dụ của cụm, nhãn "Ghép từ câu của bạn".
- **Tạm thời (30/11/2026):** bản offline có **Điền cụm vào bài** và **Nghe cả bài**. Nút **Shadowing bài này** chờ S2, **Thử nói khi ẩn mẫu** chờ S3.
- **Nghiệm thu:** [ ] không thấy trước lượt nói; [ ] mỗi câu người học đã ráp có trong bài; [ ] Shadowing mở S-01 với tag "Từ cụm bạn chọn".

## Ghi âm và gợi ý

### R-01 · Đang ghi âm
- **Việc chính:** nói một lượt liền.
- **Bắt buộc có:** câu hỏi một dòng (chạm để xem đủ); chấm đang ghi và đồng hồ đếm lên (mm:ss); vạch mức âm thanh; transcript hiện dần (dòng cuối luôn thấy); nút dừng 72px ở giữa dưới; bên trái nút **Gợi ý**, bên phải nút **Cụm từ** (có icon và chữ); ở đường chọn cụm có thêm hàng cụm đã chọn tự tick.
- **Trạng thái:** xin quyền micro; đang nghe, chưa có tiếng; có tiếng; có chữ; im lặng hơn 4 giây (nút Gợi ý nhún một lần); lỗi micro (câu hướng dẫn như `ListeningStatus` hiện nay); trình duyệt không nhận dạng được (vẫn ghi âm, sau khi dừng cho gõ lại chữ); Back khi đang ghi (hỏi, xem mục Điều hướng); đã dừng (sang K-01).
- **Bố cục:** Gọn như thiết kế. Thấp (xoay ngang): trái câu hỏi + transcript, phải đồng hồ + 3 nút xếp dọc theo mép phải. Rộng: ô luyện như Gọn; ô hỗ trợ hiện khay gợi ý ở dạng bảng (vẫn mở dần). Đường Chọn cụm theo phương án B: trái đồng hồ + transcript, phải các dòng hỗ trợ tự tick, khay R-02 và hàng Gợi ý · nút dừng · Cụm từ.
- **Nghiệm thu:**
  - [ ] Mở khay, đổi nấc, đóng khay: đồng hồ không dừng, file ghi âm cuối cùng là một file liền.
  - [ ] Xoay máy hoặc đổi kích thước cửa sổ khi đang ghi: vẫn ghi tiếp, không mất chữ.
  - [x] Space trên bàn phím bắt đầu và dừng ghi (web, tablet có phím).
  - [x] Ba nút dưới cùng nằm trong 1/3 dưới của màn ở 375×812 và 360×640.
  - [ ] Không có âm thanh nào của app phát ra khi đang ghi.

### R-02 · Khay gợi ý (3 nấc)
- **Việc chính:** liếc một gợi ý rồi nói tiếp.
- **Bắt buộc có:** khay thấp nằm ngay trên hàng nút của R-01; tiêu đề nấc ("Ý", "Cụm từ", "Khung câu") kèm icon; chấm tiến độ 1·2·3; nội dung một gợi ý; nút **Thêm gợi ý ›** (trừ nấc 3); nút thu khay.
  - **R-02a Ý:** một câu hỏi gợi mở tiếng Việt, hoặc "Ý bạn đã ghi: …" khi có ghi chú.
  - **R-02b Cụm từ:** 1–2 thẻ cụm, mỗi thẻ: cụm tiếng Anh đậm, nghĩa tiếng Việt nhỏ bên dưới. Cụm đã nói ra thì có dấu tick.
  - **R-02c Khung câu:** một câu có chỗ trống "___".
- **Trạng thái:** mở từ nút Gợi ý (vào R-02a); mở từ nút Cụm từ (vào thẳng R-02b); hết gợi ý ở nấc hiện tại ("Bạn đã xem hết gợi ý cho câu này").
- **Bố cục:** Gọn: khay rộng hết cột, cao tối đa khoảng 30% màn. Thấp: khay ở cột phải. Rộng: trong ô hỗ trợ.
- **Nghiệm thu:**
  - [x] Với ví dụ chuẩn E1, ba nấc hiện đúng chữ của E1.
  - [x] Mỗi nấc tối đa 2 dòng hoặc 2 thẻ cụm; chữ ≥ 18px.
  - [x] Khay không che dòng transcript cuối cùng.
  - [ ] Back trên Android thu khay trước, không thoát bài.
  - [x] Màn kết quả ghi đúng số gợi ý đã mở; dùng gợi ý không trừ điểm, không mất XP.

### R-03 · Chọn mức hỗ trợ (đường Chọn cụm) *(P4)*
- **Bố cục Rộng (phương án B, chủ app chọn 30/11/2026, `WideChunksB.dc.html`):** trái: câu hỏi và 3 mức (mặc định Chỉ từ khoá); phải: "Bạn sẽ thấy khi nói" (các dòng từ khoá) và micro 72px ở giữa dưới cột phải; chân: Gõ chữ thay.
- **Việc chính:** chọn mình cần nhìn bao nhiêu khi nói. Là trạng thái đầu của R-01 trước khi chạm micro, không phải màn riêng (không thêm chấm).
- **Bắt buộc có:** 3 lựa chọn: **Nhìn cả câu** (các câu đã ráp và câu đã nối) / **Chỉ từ khoá** (cụm + từ nối + đầu khung, vd. "a fast pace of life · although · I'm not used to…") / **Tự nói** (chỉ câu hỏi). Mặc định theo E10. Chạm micro là bắt đầu với mức đang chọn.
- **Khi đang ghi:** phần hỗ trợ nằm ngay trên khay R-02, mỗi dòng tự tick khi cụm của nó được nói ra. Khay R-02 vẫn mở được ở mọi mức; nấc Khung câu thêm nút **Xem cả câu** (hiện câu đã ráp của cụm đang thiếu). Mở thêm không trừ gì; K-01 chỉ ghi lại.
- **Nghiệm thu:**
  - [x] Lần đầu học ba cụm mới, mặc định là Chỉ từ khoá (web 29/11).
  - [ ] Đổi mức không dừng micro nếu đang ghi (đổi được cả khi đang ghi): mới kiểm bằng nhận dạng giả lập trên Chrome, chưa kiểm micro thật.
  - [x] Ở Chỉ từ khoá không hiện câu đầy đủ nào, trừ khi chạm Xem cả câu (web; Xem cả câu tính 1 gợi ý, K-01 ghi "Dùng 4 gợi ý").
  - [x] Ở 375×812 phần hỗ trợ không che dòng transcript cuối và nút 72px (cả khi khay nấc 3 mở và ở Nhìn cả câu).
  - [x] Dòng tự tick khi cụm được nói; dòng câu nối cần đủ hai cụm. Lượt nói lưu `support` (đường Chọn cụm).

## Kết quả: điểm hoàn thành

### K-01 · Kết quả: đã lưu lượt nói
- **Việc chính:** biết mình đã xong, thấy câu của mình tốt hơn, lưu được một cụm.
- **Lưu ngay khi màn hiện ra** (trước khi chạm gì): lượt nói, XP, chuỗi ngày học, tick chặng trên bản đồ (SPEAKING §2.6).
- **Bắt buộc có**, theo thứ tự trên màn:
  1. Dải **"Đã lưu lượt nói"** kèm +XP; confetti nhẹ một lần (tắt khi giảm chuyển động).
  2. Trình phát: nút phát, sóng âm, vị trí đang nghe "0:12 / 0:26".
  3. Transcript của người học; "Dùng N gợi ý" khi N > 0.
  4. Thẻ bản sửa có tab **Bản tự nhiên** / **Bản nâng cấp · band**; các cụm đáng học tô nền bạc hà, chạm được (K-02); nút **Shadowing bản này** trong thẻ, theo tab đang mở.
  5. **Một góp ý chính** ngay dưới thẻ: một câu khen cụ thể và một điều nên sửa (lỗi quen tay hoặc phần khung còn thiếu), vd. "Thử: study good → do well at school". "Xem góp ý thứ hai" gập lại.
  6. Hàng **Học thêm** (nút nhỏ): Luyện kỹ cụm (đứng đầu và ghi "cụm vừa bí: …" khi có), Câu mẫu từ ý đã ghi (chỉ khi có ghi chú), Học thuộc, Bài mẫu. Shadowing đã nằm trong thẻ bản sửa.
  7. Thanh dưới: **Xong** (nút chính, về bản đồ) và **Nói lại** (phụ, sang K-03 với mục tiêu từ E7).
  8. Nút báo cáo AI khi bản sửa do AI viết.
- **Trạng thái:** có AI; không AI (nhãn "Bài mẫu để so sánh", không tô cụm như bản sửa, lượt nói vẫn được lưu); lần nói lại (từ K-03: thêm dòng so với lần trước: cụm đã dùng thêm, chỗ rõ hơn, độ dài); bài dài hơn 70 từ (xem trước + "Đọc cả bài"); đang phát.
- **Bố cục:** Gọn như thiết kế. Rộng: phương án B ở cả hai đường (chủ app 30/11/2026, thay L-01). Đường Tự nói: trái đã lưu, câu hỏi, nghe lại bản ghi, bạn đã nói (số gợi ý), góp ý chính; phải một thẻ có tab Bản tự nhiên / Bản nâng cấp / Bài mẫu theo band (bài mẫu theo band chỉ có từ K-01), cụm tô màu chạm để lưu, lưới Học thêm. Đường Chọn cụm: trái đã lưu + cụm đã học, "Bạn đã dùng", thẻ Tiếp theo; phải bạn đã nói, bản tự nhiên/nâng cấp, góp ý chính, lưới Học thêm; Xong thấy mà không cuộn.
- **Nghiệm thu:**
  - [x] Thoát app ngay khi K-01 hiện ra, không chạm gì: bài đã tính xong, bản đồ có tick, XP đã cộng.
  - [x] Ở 375×812 thấy dải "Đã lưu lượt nói", thẻ bản sửa với ít nhất 3 dòng, góp ý chính và nút Xong mà không cuộn trang.
  - [x] Chỉ một góp ý hiện sẵn; góp ý thứ hai phải chạm mới thấy.
  - [x] Nút nổi nhất là Xong; không có nút "Tiếp tục".
  - [ ] Shadowing bản này mở S-01 với đúng bản ở tab đang chọn.
  - [x] Back và ✕ ở đây về bản đồ, không hỏi lại.
  - [ ] Cả hai bản giữ ý của người học (kiểm bằng bộ câu trả lời mẫu khi đánh giá AI).
- **K-01 ở đường Chọn cụm** *(P5)*: thêm khối "Bạn đã dùng" ngay dưới dải đã lưu: "N/3 cụm", khung đã dùng, "1 ý nối: although" (hoặc "Chưa có ý nối"), "Mức hỗ trợ: Chỉ từ khoá". Thẻ **Tiếp theo** (một việc, có lý do: vd. "Lần sau thử mức Tự nói · cụm còn thiếu: heavy traffic"; nút Học tiếp mở đúng việc đó). Nút phụ đổi thành **Nói lại, ít gợi ý hơn** (K-03 với mức hỗ trợ thấp hơn một bậc). Hàng Học thêm: Luyện sâu cụm đứng đầu, rồi Mở rộng câu, Bài mẫu từ cụm đã chọn.
  - Ghi nhận cụm đã học (E11): dòng "Bạn đã học xong 3 cụm: …" và "Chủ đề: 3/8 cụm"; thẻ Tiếp theo đề xuất "Học cụm khác" khi chủ đề còn cụm chưa học.
  - [x] Với E10, khối "Bạn đã dùng" ghi đúng số cụm, khung, ý nối và mức.
  - [x] Với E11, dòng ghi nhận đúng số cụm; thoát app rồi mở lại thì ✓ vẫn còn ở C-01.
  - [x] Vẫn thấy dải đã lưu, khối "Bạn đã dùng", góp ý chính và nút Xong mà không cuộn ở 375×812.
  - [x] Nút nổi nhất vẫn là Xong; không có chữ nào chê vì dùng nhiều gợi ý.

### K-02 · Thẻ cụm
- **Việc chính:** hiểu một cụm và lưu lại, ngay trên K-01.
- **Bắt buộc có:** cụm; nút nghe; nghĩa tiếng Việt; một câu ví dụ (cụm in đậm); "Từ ý của bạn: …" khi cụm nâng cấp lời người học; nút **Lưu vào sổ tay** (đổi thành "Đã lưu").
- Thay cho màn "Thêm cụm từ ý riêng của bạn" cũ (bỏ ngày 27/11/2026, lần 2).
- **Bố cục:** Gọn: sheet từ dưới. Rộng: trong ô hỗ trợ.
- **Nghiệm thu:**
  - [x] Lưu xong cụm xuất hiện ở Sổ tay và tạo thẻ ôn.
  - [x] Lưu lại lần hai không tạo bản trùng.
  - [x] Đóng thẻ thì vẫn ở K-01, đúng chỗ đang xem.

### K-03 · Nói lại có mục tiêu (Học thêm) *(chưa có bản thiết kế)*
- Như R-01, thêm chip mục tiêu ở trên (từ `suggestExtras`, vd. "Thử dùng *do well at school*") và tag "Lần 2". Dừng → K-01 ở trạng thái lần nói lại. Tối đa 3 lần.
- Gộp nút "Nói lại lần hai" cũ và bước "Nói lại" cuối bài cũ.
- **Nghiệm thu:** [x] mục tiêu đúng E7; [x] phần so sánh nói về cụm đã dùng và chỗ rõ hơn, không chỉ một con số.

### K-04 · Trôi chảy, sửa lỗi dạng so sánh, band ước lượng *(chưa có bản thiết kế)*
Band ước lượng và 4 tiêu chí dạng tab (SPEAKING §6); tab Trôi chảy gạch chân từ đệm và khoảng lặng trên transcript; xem so sánh từng từ (chữ bỏ gạch ngang màu `warning`, chữ thêm nền `successSoft`). Nằm trong K-01 dạng gập, không thêm màn vào lượt nói.

## Trang câu đã nói

### Q-02 · Câu đã nói
- **Việc chính:** xem mình đã làm gì với câu này, rồi học thêm hoặc nói lượt mới.
- **Mở từ:** chạm chặng đã nói trên bản đồ → sheet → **Mở lại**.
- **Bắt buộc có:** câu hỏi (thu gọn như N-01); thẻ **Lượt gần nhất** (ngày, nút nghe lại, một dòng bản tự nhiên, "Đã nói N lần · Xem lịch sử ›"); danh sách **Học thêm**, mỗi mục có tiến trình riêng: Nói lại, Luyện kỹ cụm, Câu mẫu từ ý đã ghi (khi có ghi chú), Shadowing, Học thuộc (vd. "3/4 đoạn · Tiếp đoạn còn thiếu"), Bài mẫu chủ đề; các cụm đã lưu từ câu này; dòng **Học cụm khác · còn N cụm** (từ P5, mở C-01; ẩn khi đã học hết, thay bằng "Đã học hết 8 cụm"); nút chính **Nói lượt mới** (mở hai đường vào như Q-01).
- **Bố cục:** Gọn: một cột. Rộng (phương án B): trái câu hỏi, lượt gần nhất, Học cụm khác, cụm đã lưu; phải mọi phần Học thêm kèm số lần; nút chính Nói lượt mới ở chân.
- **Nghiệm thu:**
  - [ ] Học thuộc đang dở mở thẳng đoạn còn thiếu.
  - [x] Nói lượt mới không xoá lượt cũ.
  - [x] Ở 375×812 thấy lượt gần nhất, ít nhất 3 mục Học thêm và nút chính mà không cuộn trang.

## Shadowing và học thuộc (Học thêm)

Bài mẫu chuẩn: xem E2. Mọi màn từ S-01 tới M-05 dùng cùng một *bài học thuộc* (chữ, thứ tự, cách chia, giọng, tốc độ).

Đường mặc định (kiểm tra trước): S-01 → **Thử nói khi ẩn mẫu** (M-05) → nếu thiếu đoạn: M-01 / M-03 / M-04 chỉ cho đoạn đó → về M-05. Liên kết **Học từng bước** đi M-01 → M-05 như một chuỗi.

### S-01 · Shadowing
- **Việc chính:** nghe hiểu rồi nhại bám theo giọng mẫu.
- **Mở từ:** nút Shadowing bản này ở K-01, Shadowing câu mẫu này ở N-02, mục Shadowing / Bài mẫu chủ đề ở Q-02.
- **Bắt buộc có:** tag nguồn bài ("Bản tự nhiên của bạn", "Bản nâng cấp của bạn", "Từ ý đã ghi của bạn", "Bài mẫu chủ đề"); chữ của bài chia theo câu, đoạn đang đọc được tô; nút phát/tạm dừng; tốc độ 0.75× · 0.9× · 1×; công tắc **Hiện chữ**; chọn kiểu **Nhại theo** / **Nghe rồi nhắc**; công tắc **Thu giọng mình**; gợi ý "Đeo tai nghe để micro không thu tiếng mẫu" khi bật thu giọng; sau lượt thu: nghe đối chiếu mẫu ↔ giọng mình theo từng câu.
- **Sau một lượt nhại:** dòng "Đã lưu buổi shadowing"; nút chính **Thử nói khi ẩn mẫu** (M-05), nút phụ **Xong**; liên kết **Học từng bước** (M-01).
- **Trạng thái:** nghe lần đầu (có nghĩa tiếng Việt từng câu); đang nhại; nghe rồi nhắc (sau mỗi câu có khoảng nghỉ để nhắc); đã thu giọng; giọng đã lưu không có trên máy này (báo và chọn giọng gần nhất).
- **Bố cục:** Gọn như thiết kế. Thấp: chữ bên trái, điều khiển bên phải. Rộng: chữ ở ô luyện, bảng điều khiển và nghe đối chiếu ở ô hỗ trợ.
- **Nghiệm thu:**
  - [ ] Đổi tốc độ không đổi giọng, không đổi chữ.
  - [ ] Tắt chữ vẫn phát và vẫn thấy câu thứ mấy.
  - [ ] Nhại xong một lượt: buổi shadowing đã lưu trước khi chạm gì.
  - [ ] Thử nói khi ẩn mẫu mở M-05, Học từng bước mở M-01, cả hai với đúng bài đang nhại.

### M-01 · Chia nhịp, nghe từng đoạn
- **Mở khi:** chọn Học từng bước, hoặc từ M-05 cho đúng đoạn thiếu (khi đó chỉ hiện câu chứa đoạn đó).
- **Việc chính:** nghe và lặp từng đoạn có nghĩa.
- **Bắt buộc có:** thang bước học thuộc (Nhịp · Cụm · Rút dần · Ghép · Kiểm tra); các câu đánh số; câu dài chia đoạn bằng dấu "/"; chạm một đoạn → phát đúng đoạn đó; nút **Lặp lại** (phát → chừa khoảng để nhắc); chú thích phân biệt đoạn nhịp và cụm đáng lưu.
- **Nghiệm thu:**
  - [ ] Câu 2 của E2 hiện đúng hai đoạn, *do well at school* không bị cắt.
  - [ ] Chạm đoạn chỉ phát đoạn đó, đúng giọng và tốc độ của S-01.

### M-02 · Cụm dùng lại được
- **Mở khi:** Học từng bước. Ở đường mặc định, các cụm này nằm trong danh sách lưu của M-05.
- **Việc chính:** học và lưu các cụm có thể dùng ở câu khác.
- **Bắt buộc có:** thẻ cụm (vd. *do well at school*, loại "cụm") và thẻ mẫu (vd. *make someone proud*, loại "mẫu"); mỗi thẻ: nghe, nghĩa, nút lưu; bài điền cụm vào chính câu gốc ("I try to ___ because I want to make them proud.") với 3 lựa chọn là các cụm nguyên vẹn.
- **Nghiệm thu:**
  - [ ] Phương án sai luôn là cụm khác nguyên vẹn (luật luyện cụm hiện có).
  - [ ] Đoạn nhịp và cụm đáng lưu trông khác nhau ở cả hình dạng, không chỉ màu.

### M-03 · Rút gợi ý dần
- **Mở khi:** Học từng bước, hoặc sửa đoạn thiếu từ M-05.
- **Việc chính:** nói lại một câu với ít chữ hơn mỗi lần.
- **Bắt buộc có:** chỉ báo bậc 1–4; nội dung theo bậc (E3); nút ghi âm; nút **Xem lại chữ** (lùi một bậc); kết quả từng lần: đoạn nào đã nói được thì tick.
- **Nghiệm thu:**
  - [ ] Bốn bậc của câu 2 hiện đúng chữ của E3.
  - [ ] Lùi bậc không trừ gì, không reset tiến độ các câu khác.

### M-04 · Ghép bài
- **Mở khi:** Học từng bước, hoặc sau M-03 khi sửa đoạn thiếu (ghép đoạn vừa sửa vào câu và câu trước nó).
- **Việc chính:** nói nối dần cho tới cả bài.
- **Bắt buộc có:** các bước theo E4 (1 → 1+2 → 1+2+3); bước hiện tại nổi bật; sau mỗi lần nói, đoạn thiếu được đánh dấu và có nút **Nghe riêng đoạn này** rồi **Ghép lại**.
- **Nghiệm thu:**
  - [ ] Quên nửa sau câu 2 thì nút Nghe riêng phát đúng "because I want to make them proud."
  - [ ] Từ bất kỳ bước nào cũng quay lại được M-01 ở đúng đoạn thiếu.

### M-05 · Thử nói khi ẩn mẫu, tự kiểm tra, lưu
- **Mở từ:** S-01 (đường mặc định), cuối Học từng bước, hoặc Q-02 khi học thuộc đang dở.
- **Việc chính:** nói cả bài không nhìn, đối chiếu, sửa đúng đoạn quên, lưu để ôn.
- **Bắt buộc có:** chữ ẩn khi ghi; sau khi dừng: bản gốc với từng đoạn được đánh dấu *đã nói* / *thiếu* / *khác* (khác cả màu lẫn icon); số đoạn đã nói; trên mỗi đoạn thiếu nút **Luyện đoạn này** (M-01 → M-03 → M-04 cho đúng đoạn đó, rồi về đây); **Lưu bài để ôn nói lại**; danh sách cụm có nút lưu; thẻ **Thử câu mới** với câu hỏi chuyển giao (vd. "How do you make your family happy?") mở R-01 với các cụm này trong nấc Cụm từ; nút **Xong**.
- **Lưu tiến trình:** trạng thái từng đoạn (đã thuộc / còn thiếu) và bậc gợi ý, lưu sau mỗi lần nói.
- **Nghiệm thu:**
  - [ ] Với E5, đúng một đoạn bị đánh dấu thiếu.
  - [ ] Thoát khi đã thuộc 3/4 đoạn, mở lại từ Q-02: vào thẳng đoạn còn thiếu.
  - [ ] Bài đã lưu xuất hiện ở tab Ôn tập dưới dạng thẻ "bài thuộc" và mở lại đúng bản đã chụp.

## Bố cục theo chiều rộng

### L-01 · Màn rộng hai ô (tablet ngang, web máy tính)
- Thanh điều hướng dọc bên trái; ô luyện (tối đa 640) và ô hỗ trợ (360–440), mỗi ô cuộn riêng; phần đáng lẽ mở sheet thì mở trong ô hỗ trợ.
- Ô hỗ trợ theo luật thứ tự: trước lượt nói có tab **Gợi ý · Ý đã ghi**; từ K-01 trở đi có tab **Học thêm · Lịch sử · Bài mẫu theo band**.
- **Phương án B "Bàn ráp hai cột"** (chủ app chọn 30/11/2026 trong 4 phương án A–D, `WideChunks.dc.html`; đủ các màn ở `WideChunksB.dc.html`): cho C-01, C-02, C-04, C-05, R-03, R-01 đường Chọn cụm, K-01 (cả hai đường), Q-02, C-06, C-07, N-03. Thanh điều hướng dọc 88px; vùng làm việc hai cột: trái 440px (380px ở 1024) là thứ để chọn hoặc đọc, phải là chỗ làm; không có ô hỗ trợ riêng; hàng nút ở chân, căn phải, nút chính rộng tối thiểu 240px; chấm tiến độ ở đầu, bên phải. Bản L-01 hai ô có ô hỗ trợ (`Wide.dc.html`) không còn dùng cho K-01 từ 30/11/2026; các màn chưa vẽ ở B (Q-01, N-01, N-02, S-01, M-01…M-05) sẽ vẽ theo B khi làm tới.
- **Nghiệm thu phương án B:** [ ] 1280×800 và 1024×768: không cuộn trang ở C-01…N-03 với dữ liệu mẫu, hành động chính thấy ngay; [ ] cột trái không hẹp hơn 360px, chữ ≥ 16px; [ ] Tab/Space đi đúng thứ tự trái → phải → chân.
- **Nghiệm thu:** [ ] 1024×768 và 1280×800 không có vùng trống quá nửa màn; [ ] chữ đọc không quá khoảng 70 ký tự mỗi dòng; [ ] trước lượt nói ô hỗ trợ không có bài mẫu.

### L-02 · Điện thoại xoay ngang khi ghi âm
- Hai cột; nút ghi âm và khay gợi ý ở cột phải; không dùng sheet cao.
- **Nghiệm thu:** [ ] 844×390 thấy đồng hồ, transcript và cả 3 nút mà không cuộn.

### L-03 · Web trên điện thoại (một tay) và chia đôi màn hình
- Như lớp Gọn; tính cả thanh địa chỉ trình duyệt; bàn phím ảo không che nút chính; tablet chia đôi (khoảng 507×800) dùng bố cục Gọn.
- **Nghiệm thu:** [ ] 360×640 trong Chrome Android và 375×667 trong Safari iPhone: nút chính nằm trong 1/3 dưới, không có gì cần rê chuột.

## Ví dụ chuẩn (thành test)

Dữ liệu mẫu cho test và phòng trưng bày, không vào hành trình học. Câu hỏi mẫu: "Do you give gifts to your family?" (chỉ dùng làm dữ liệu test).

**E1 · Gợi ý** (`nextHint`, trình độ `l5`). Dữ liệu câu hỏi: câu gợi mở đầu tiên "Ngoài việc mua quà, bạn còn làm gì để bố mẹ vui?"; cụm *do well at school* (học tốt ở trường), *make my parents proud* (làm bố mẹ tự hào); khung lý do "I try to ___ because I want to ___."; khung ví dụ "For example, the last time I…".
- Đã nói "I rarely buy gifts for my parents", mở nấc 1 → Ý: "Ngoài việc mua quà, bạn còn làm gì để bố mẹ vui?"
- Nấc 2 (hoặc chạm thẳng Cụm từ) → do well at school · học tốt ở trường; make my parents proud · làm bố mẹ tự hào.
- Nấc 3 → "I try to ___ because I want to ___."
- Đã nói thêm "…I try to do well at school because I want to make them proud", nấc 3 → "For example, the last time I…" (đã có lý do, thiếu ví dụ).

**E2 · Chia nhịp** (`splitScript`, cụm bảo vệ: *do well at school*, *make someone proud*, *make their day*)
- Câu 1: `I rarely buy gifts for my parents.`
- Câu 2: `I try to do well at school` / `because I want to make them proud.`
- Câu 3: `For example, a good grade can make their day.`
- Luật: chỉ chia câu dài hơn 10 từ; chia trước từ nối hoặc sau dấu phẩy; không cắt trong cụm bảo vệ ("make them proud" khớp mẫu "make someone proud").

**E3 · Rút gợi ý câu 2** (`fadeSentence`)
1. `I try to do well at school because I want to make them proud.`
2. `I try to ___ because I want to ___.`
3. `học tốt / làm bố mẹ tự hào` (ý tiếng Việt theo ngữ cảnh lưu trong bài, không phải nghĩa chung "làm ai đó tự hào")
4. *(ẩn chữ)* màn hình chỉ ghi "Tự nói câu 2".

**E4 · Ghép bài** (`buildSteps(3)`): `[1]`, `[1, 2]`, `[1, 2, 3]`.

**E5 · Tự kiểm tra** (`compareRecall`): người học nói "I rarely buy gifts for my parents. I try to do well at school. For example a good grade can make their day." → đoạn `because I want to make them proud.` bị đánh dấu *thiếu*; 3/4 đoạn đã nói.

**E6 · Kết quả mẫu cho phòng trưng bày K-01** (dữ liệu, không phải test AI): transcript "I rarely buy gift for my parent. I think study good is the best gift for them." → bản tự nhiên "I rarely buy gifts for my parents. I think doing well at school is the best gift for them." → bản nâng cấp "I rarely buy gifts for my parents. I think doing well at school is the best gift I can give them, because it makes them proud." Cụm chạm được: *do well at school*, *make someone proud*. Góp ý chính: khen "Bạn nói rõ ý chính và có lý do rất riêng: học tốt là món quà cho bố mẹ."; sửa "study good → do well at school".

**E7 · Đề xuất Học thêm** (`suggestExtras`). Thứ tự chọn mục tiêu Nói lại: cụm trong bản sửa mà người học chưa nói → phần khung còn thiếu (lý do, rồi ví dụ). Cụm vừa bí: đã chọn mà chưa nói ra, hoặc chỉ nói ra sau khi mở nấc Cụm từ. Khi viết test, kiểm lại cách `checkFrame` nhận ra lý do và ví dụ.
1. Kết quả E6, đường Tự nói, chỉ mở nấc Ý (2 gợi ý, không mở nấc Cụm từ) → mục tiêu "Thử dùng do well at school"; không có cụm vừa bí (Luyện kỹ vẫn có ở K-01, chỉ không ghi "cụm vừa bí").
2. Đường Chọn cụm, đã chọn *do well at school* và *make my parents proud*; transcript "I rarely buy gifts for my parents. I try to do well at school." → cụm vừa bí: *make my parents proud*; mục tiêu "Thử dùng make my parents proud".
3. Bản sửa không còn cụm nào người học chưa nói; transcript "I rarely buy gifts for my parents." (có ý chính, thiếu lý do) → mục tiêu "Thêm lý do với because…".
4. Như dòng 3, transcript "I rarely buy gifts for my parents because I want to make them proud." (có lý do, thiếu ví dụ) → mục tiêu "Thêm ví dụ: For example, the last time I…".

Dữ liệu cho E8–E10 (chỉ dùng trong test, không vào hành trình học): ba cụm chủ đề thành phố *a fast pace of life* (nhịp sống hối hả, danh từ), *heavy traffic congestion* (ùn tắc giao thông nghiêm trọng, danh từ), *better career opportunities* (cơ hội nghề nghiệp tốt hơn, danh từ); thêm *do well at school* (động từ, V-ing *doing well at school*) để kiểm loại chỗ trống. Câu hỏi "Do you prefer living in a big city or the countryside?".

**E8 · Khung khớp cụm và kiểm câu** (`patternsFor`, `checkBuilt`). Khung mẫu: P-a *I'm not used to + N* (Dễ, nhận N hoặc V-ing), P-b *I find + N + quite + adj* (Vừa, N), P-c *N + makes it difficult to + V* (Khó, N làm chủ ngữ), P-d *I try to + V* (Dễ, V).
1. *a fast pace of life* → P-a, P-b, P-c; không có P-d.
2. *do well at school* → P-a (với *doing well at school*), P-d; không có P-b, P-c.
3. `checkBuilt("I'm not used to the fast pace of life.", P-a, a fast pace of life)` → đạt (chấp nhận *the* thay *a*).
4. `checkBuilt("I'm not used to the city.", P-a, a fast pace of life)` → chưa đạt, thiếu: cụm.
5. `checkBuilt("The fast pace of life is stressful.", P-a, a fast pace of life)` → chưa đạt, thiếu: phần khung *I'm not used to*.

**E9 · Nối ý** (`joinWith`). Ý 1 "Cities offer better career opportunities." Ý 2 "The fast pace of life can be exhausting." Quan hệ đúng: Trái ngược.
1. although → "Although cities offer better career opportunities, the fast pace of life can be exhausting."
2. while → "While cities offer better career opportunities, the fast pace of life can be exhausting."
3. however → "Cities offer better career opportunities. However, the fast pace of life can be exhausting."
4. `role`: *better career opportunities* = lợi, *a fast pace of life* = hại → `relationOf` = Trái ngược. Người học chọn Vì… nên → lời nhắc "App nghĩ hai ý này trái ngược, bạn vẫn có thể giữ cách của mình", vẫn cho chọn *because* / *so*, không tính lỗi. Khi viết test, kiểm lại `joinSentences` hiện có trong `offline.ts` (viết thường chữ đầu ý 1 sau *Although*).
5. `relationOf(nguyên nhân, kết quả)` = Vì… nên; `relationOf(lợi, lợi)` = Thêm ý; `relationOf(sự thật, hại)` = Thêm ý.

**E11 · Cụm đã học** (`learnedPhrases`, `phraseListFor`). Chủ đề có 8 cụm; lượt nói ở câu A đã ráp câu với *a solid foundation*, *go hand in hand*, *learn from mistakes* và tới K-01.
1. `learnedPhrases` → 3 cụm đó; K-01 ghi "Bạn đã học xong 3 cụm" và "Giáo dục: 3/8 cụm".
2. Mở C-01 ở câu B cùng chủ đề → 5 cụm chưa học đứng trước, 3 cụm có ✓ đứng sau.
3. Một lượt chọn cụm thoát trước K-01 → không cụm nào thành đã học.
4. Chọn lại một cụm đã học và học xong → vẫn 3/8 (không đếm trùng).

**Test mọi tổ hợp** (`tests/sentence.test.mjs`): với mọi bài và mọi tổ hợp 1–3 cụm C-01 liệt kê: cụm nào cũng có ≥ 2 khung khớp (≥ 1 khung Dễ) và đủ `vi` / `role` / `hint`; cặp nào cũng có `relationOf` và ≥ 1 cách nối; `joinWith` ra câu không rỗng, có đủ hai cụm.

**E10 · Mức hỗ trợ và mức cụm** (`supportDefault`, `supportKeywords`, `nextPhraseLevel`).
1. Ba cụm mới (mức 1) → mặc định Chỉ từ khoá; từ khoá: "a fast pace of life · I'm not used to…", "better career opportunities · although", "heavy traffic congestion · … makes it difficult to…" (theo khung đã chọn).
2. Cả ba cụm ở mức 3+ → mặc định Tự nói.
3. Cụm mức 1, đã ráp đạt và nói ra trong lượt → mức 2. Không nói ra → vẫn mức 1 (không tụt). Cụm mức 4–5 → C-04 bỏ qua.
4. K-01: đã nói 2/3 cụm (thiếu *heavy traffic congestion*), có *although*, mức Chỉ từ khoá → khối "Bạn đã dùng": "2/3 cụm", "1 ý nối: although", "Mức hỗ trợ: Chỉ từ khoá"; Tiếp theo: "Luyện sâu: heavy traffic congestion".

## Bảng truy vết: bản mô tả của chủ app → màn → kiểm tra

| # | Ý trong bản mô tả (27/11/2026) | Màn | Kiểm bằng |
|---|---|---|---|
| 1 | iOS và Android là chính; web luyện trọn bài | Mọi màn, L-03 | Đi trọn một bài trên web ở 375×812 và 1280×800; phần ghi âm thử trên iPhone và Android |
| 2 | Giữ phong cách xanh băng (Sương sớm) và cách trình bày hiện tại | Mọi màn | Chỉ dùng token trong `theme.ts` |
| 3 | Tự nói: ghi âm ngay hoặc ghi ý Việt/Anh trước | Q-01, N-01 | Nghiệm thu Q-01, N-01 |
| 4 | Sau lượt nói: nghe lại, transcript, bản tự nhiên và bản nâng cấp vừa sức, giữ ý | K-01 | Nghiệm thu K-01 |
| 5 | Chạm cụm trong câu đã sửa → nghĩa, ví dụ → lưu sổ tay | K-01, K-02 | Nghiệm thu K-02 |
| 6 | Chọn 1–3 cụm, luyện, quay lại câu hỏi (lần 2: chỉ nhớ nhanh, luyện đủ dạng ở Luyện kỹ) | C-01, C-02, R-01, C-03 | Đi đường chọn cụm tới K-01 trong 5 màn |
| 7 | Cụm vừa học thành gợi ý khi ghi âm | R-02b | Cụm đã chọn có sẵn ở nấc Cụm từ |
| 8 | Cuối lượt nghe lại và nói lần hai | K-01, K-03 | Nút Nói lại, so với lần trước |
| 9 | Gợi ý khi đang nói: micro và đồng hồ vẫn chạy, một lượt liền | R-01, R-02 | Nghiệm thu R-01 dòng 1 |
| 10 | Ba nhu cầu: bí ý / thiếu cụm / chưa ráp câu, với ví dụ cụ thể | R-02a/b/c | E1 |
| 11 | Mở dần, và chạm thẳng "Gợi cụm từ" | R-01, R-02 | Nút Cụm từ mở thẳng R-02b |
| 12 | Gợi ý ngắn, liếc là đọc được, bằng chữ | R-02 | Tối đa 2 dòng, chữ ≥ 18px, không phát âm thanh |
| 13 | Bản đầu lấy từ câu hỏi, ghi chú, cụm đã chọn | R-02 | E1; ghi chú hiện ở R-02a |
| 14 | Bản nâng cao: AI theo lời đã nói, vd. "For example, the last time I…" sau lý do | R-02c, AI1 | E1 dòng 4 (bản trên máy), AI1 sau |
| 15 | Hội thoại AI: gợi ý bằng chữ trong lượt người học, AI nói khi tới lượt | AI2 | Chưa thiết kế |
| 16 | Shadowing từ bài mẫu chủ đề, bài từ ghi chú, bản tự nhiên / nâng cấp | S-01, K-01, N-02, Q-02 | Cả bốn nguồn mở S-01, đều sau lượt nói |
| 17 | "Học thuộc bài này" ngay trên bài vừa nhại; nội dung, giọng, thứ tự nhất quán | S-01 → M-05 | Nghiệm thu S-01 dòng 4; bài học thuộc được chụp lại |
| 18 | Bước 1: nghe hiểu, nhại theo, tốc độ, bật/tắt chữ, thu giọng, nghe rồi nhắc | S-01 | Nghiệm thu S-01 |
| 19 | Bước 2: chia câu, chia nhịp, chạm nghe và lặp, cụm nằm liền | M-01 | E2 |
| 20 | Bước 3: cụm dùng lại, nghe, nghĩa, điền vào câu gốc, lưu; phân biệt đoạn nhịp và cụm | M-02 | Nghiệm thu M-02 |
| 21 | Bước 4: đủ câu → khung → ý tiếng Việt → ẩn chữ | M-03 | E3 |
| 22 | Bước 5: 1 → 1+2 → 1+2+3, quay về đúng chỗ quên | M-04 | E4, nghiệm thu M-04 |
| 23 | Bước 6: tự kiểm tra, lưu bài và cụm, câu hỏi mới | M-05 | E5, nghiệm thu M-05 |
| 24 | Responsive theo chiều rộng thật | L-01, L-02, L-03 | Script kiểm tra kích thước (SPEAKING §10) |
| 25 | Web trên điện thoại dùng bằng một tay | L-03 | Nghiệm thu L-03 |
| 26 | Tablet, xoay ngang, chia đôi màn hình tự đổi bố cục | L-01, L-02, L-03 | Nghiệm thu L-01, L-02; đổi `app.json` |
| 27 | Học chức năng của web tham khảo (ảnh 1–13) | K-04, W-01, W-02, W-03 | [web-tham-khao.md](web-tham-khao.md) |

**Bổ sung lần 2 (27/11/2026): rút gọn luồng**

| # | Ý của chủ app | Màn | Kiểm bằng |
|---|---|---|---|
| 28 | Một lượt học vừa đủ, không quá dài; xong ở màn kết quả | K-01 | Nghiệm thu K-01 dòng 1–4; đếm màn (SPEAKING §10.6) |
| 29 | Không nhồi nhánh: shadowing và cụm từ bản mẫu chỉ mở sau lượt nói | Q-01, K-01, Q-02, L-01 | Q-01 dòng 4; L-01 dòng 3 |
| 30 | Tách thành từng phần, luôn ghi nhận tiến trình | Q-02, S-01, M-05 | Nghiệm thu Q-02, S-01 dòng 3, M-05 dòng 2 |
| 31 | Có Back hoặc điều hướng để quay về | Điều hướng và Back | Nghiệm thu mục đó |
| 32 | Chọn cụm: nghe, nghĩa, tự nhớ một lần rồi nói; "Dùng cụm này để nói ngay" | C-01, C-02 | Nghiệm thu C-02 |
| 33 | Gộp hai lần nói lại thành một, có mục tiêu cụ thể | K-03 | E7 |
| 34 | Ghép câu chỉ khi đúng khó khăn | C-03, K-03 | E7 dòng 3 |
| 35 | Shadow xong: Xong hoặc Thử nói khi ẩn mẫu; các bước học thuộc chỉ cho đoạn quên | S-01, M-05 | Nghiệm thu S-01 dòng 4, M-05 |
| 36 | Bỏ màn "Thêm cụm từ ý riêng", lưu cụm ngay trong bản sửa | K-01, K-02 | Nghiệm thu K-02 |
| 37 | Part 2: dùng lại ghi chú cho phút chuẩn bị | N-01 | Nghiệm thu N-01 dòng 4 |
| 38 | Tạo bài mẫu từ ghi chú chỉ khi người học muốn xem cách diễn đạt | N-02 | Nghiệm thu N-02 dòng 1 |

**Bổ sung 29/11/2026: đường Chọn cụm học kỹ (SPEAKING §2.7)**

| # | Ý của chủ app | Màn | Kiểm bằng |
|---|---|---|---|
| 39 | Chọn cụm và luyện cụm phải nằm trên một đường học chính thì mới nhớ được | C-01, C-02, C-04, C-05, R-01 | Đếm màn: Chọn cụm 7; nghiệm thu C-02 |
| 40 | Người học cụm trước thường nói yếu: cần khung câu (pattern) để ghép với cụm thành câu hoàn chỉnh | C-04, Pattern Bank | E8; nghiệm thu C-04 |
| 41 | Khung có mức Dễ / Vừa / Khó, không ép một khung | C-04 | Nghiệm thu C-04 |
| 42 | Nối ý: hiểu quan hệ logic trước, rồi chọn từ nối kèm cấu trúc | C-05 | E9; nghiệm thu C-05 |
| 43 | Khi nói: 3 mức hỗ trợ (cả câu / từ khoá / tự nói) | R-03, R-02 | E10 dòng 1–2; nghiệm thu R-03 |
| 44 | Màn kết quả phải xác định rõ cho đường này | K-01 | E10 dòng 4; nghiệm thu K-01 đường Chọn cụm |
| 45 | Bài học tuỳ chọn: học bài mẫu từ chính các cụm đã chọn | N-03, C-06, C-07 | Nghiệm thu N-03 |
| 46 | Sau mỗi màn người học biết nên làm gì tiếp | K-01 (thẻ Tiếp theo) | Nghiệm thu K-01 đường Chọn cụm; dải lộ trình chờ chốt (SPEAKING §11 câu 9) |
| 47 | Người học tự chọn cụm, nên nội dung phải khớp với mọi cách chọn | C-01, C-04, C-05, dữ liệu bài | Test mọi tổ hợp; E9 dòng 4–5 |
| 48 | Học xong 3 cụm đầu thì được ghi nhận, rồi học tiếp các cụm khác trong danh sách | K-01, C-01, Q-02, sheet chặng | E11; nghiệm thu C-01, K-01 đường Chọn cụm |

## Kiểm tra

- **Phòng trưng bày** (`src/app/dev/screens.tsx`, chỉ khi phát triển): danh sách mã màn × trạng thái, dữ liệu từ E1–E7, không cần AI hay micro. Mỗi mục mở được bằng đường dẫn có `?screen=R-02b`.
- **Script kích thước** (Playwright trên bản web): mở từng mục của phòng trưng bày ở 360×640, 375×812, 412×915, 844×390, 768×1024, 1024×768, 1280×800, 507×800; báo lỗi khi trang tràn ngang, khi hành động chính nằm ngoài màn, khi chỗ chạm nhỏ hơn 48px; lưu ảnh `docs/design/screens/<mã>-<rộng>x<cao>.png`.
- **Đếm màn:** đi trọn ba đường tới K-01 và báo lỗi khi vượt 3 / 4 / 7 màn (SPEAKING §10.6; Chọn cụm 5 cho tới P2).
- **Test thuần** cho E8–E10 trong `tests/sentence.test.mjs` (P1).
- **Test thuần** cho E1–E5 và E7 trong `tests/`.
- **Máy thật:** R-01, S-01, M-03 đến M-05 (micro, phát và thu cùng lúc), Back trên Android và vuốt trên iOS thử trên iPhone và Android trước khi coi là xong.
- **Người thật:** SPEAKING §10.7.
