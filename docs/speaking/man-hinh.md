# Hợp đồng màn hình: phần luyện nói

Mỗi màn có một mã. Code, bản thiết kế (canvas https://claude.ai/artifact/SNBhHjYNwjEcTdp136C9vk, bản lưu ở `docs/design/speaking/project/`), phòng trưng bày màn hình và test đều dùng cùng mã đó. Hướng đi và luật chung ở [SPEAKING.md](../../SPEAKING.md).

Cách dùng:
1. Trước khi làm một màn: đọc mục của màn đó và xem artboard cùng mã.
2. Làm xong: đi hết danh sách **Nghiệm thu**, mỗi dòng phải trả lời được "có / không" khi nhìn màn hình hoặc chạy test.
3. Đổi thiết kế: sửa file này và bản thiết kế cùng lúc, ghi ngày.

Đổi ngày 27/11/2026 (lần 2): rút gọn luồng theo SPEAKING §2. Lượt học xong ở K-01; Học thêm chỉ hiện sau lượt nói; thêm Q-02, C-02 (nhớ nhanh), C-03 (luyện kỹ), luật Back; câu mẫu từ ghi chú tách khỏi N-01 thành N-02 (Học thêm); K-03 thành Nói lại có mục tiêu; S-01 và M-05 theo kiểu kiểm tra trước.

Tick ngày 28/11/2026 sau G1–G4 (đã merge vào `main`): chỉ những ô đã kiểm trên web (375×812, 360×640) hoặc bằng `node --test`. Ô cần máy thật (Back Android, vuốt iOS, micro, âm thanh), cần AI, hoặc thuộc phần chưa làm (file ghi âm N4, xoay máy N2, N-02, S-01, M-01…M-05, L-01…L-03) vẫn để trống.

## Chung cho mọi màn

- **Lớp chiều rộng** (SPEAKING §5): Gọn < 600, Vừa 600–839, Rộng ≥ 840; Thấp khi cao < 480.
- **Khung bài học** (đã có, `LessonFrame`): nút đầu màn, chỉ báo tiến độ, thanh hành động dưới cùng. Ở lớp Rộng thanh hành động nằm dưới ô luyện, không kéo dài hết màn.
- **Nút đầu màn:** Q-01, Q-02, K-01 có ✕ bên trái (về bản đồ; ✕ luôn là "lưu rồi thoát"). Các màn khác trong lượt nói (N-01, C-01, C-02, R-01, K-03) có ‹ bên trái (về một bước, theo bảng Back) và ✕ bên phải. Màn Học thêm (C-03, N-02, S-01, M-01 … M-05) chỉ có ‹ về nơi đã mở.
- **Chỉ báo tiến độ trong lượt nói:** các chấm, chỉ đếm màn của đường đã chọn: Nói ngay 3 (Câu hỏi · Nói · Kết quả), Ghi ý trước 4, Chọn cụm 5 (C-02 tính là một chấm dù có nhiều cụm); Part 2 thêm thẻ đề vào Nói ngay. Q-01 chưa có chấm vì chưa chọn đường. Mỗi phần Học thêm có chỉ báo riêng của nó.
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
| N-01, C-01, C-02 | Về màn trước, giữ ghi chú và cụm đã chọn |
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

### C-01 · Chọn cụm
- Giữ `ChunkPicker` hiện có. Thêm: mỗi thẻ cụm có nút nghe và nghĩa tiếng Việt ngay trên thẻ; tối đa 3 cụm; nút chính "Học nhanh N cụm" (sang C-02).
- **Nghiệm thu:** [x] nghe được từng cụm mà không rời màn; [x] chọn cụm thứ 4 không được và có lời nhắc nhẹ.

### C-02 · Nhớ nhanh cụm
- **Việc chính:** nhớ lại mỗi cụm một lần rồi đi nói.
- **Bắt buộc có:** mỗi cụm đã chọn một màn: nghĩa tiếng Việt (vd. "làm bố mẹ tự hào"), nút nghe, cụm có một chỗ trống (vd. *make my parents ___*), chọn hoặc gõ phần còn thiếu. Đúng: hiện cả cụm và câu ví dụ. Sai: hiện đáp án ngay, không bắt làm lại. Nút **Dùng cụm này để nói ngay** (bỏ qua các cụm còn lại, sang R-01).
- **Luật:** phương án sai lấy từ cụm khác (đã chọn hoặc của bài), không bao giờ là chữ viết sai của đáp án (luật luyện cụm hiện có trong `drill.ts`).
- **Nghiệm thu:**
  - [x] Chọn 3 cụm → tối đa 3 màn, rồi sang R-01.
  - [x] Sai không phải làm lại.
  - [x] Ở R-02b có sẵn đúng các cụm đã chọn.

### C-03 · Luyện kỹ cụm (Học thêm)
- Tám dạng luyện cụm hiện có (`DrillRun`), gồm ghép câu. Mở từ K-01, Q-02 hoặc tab Ôn tập. Cụm vừa bí đứng đầu (E7).
- **Nghiệm thu:** [x] mở từ K-01 thì xong quay về K-01; [x] tiến trình lưu khi xong một lượt; [ ] câu sai quay lại một lần ở cuối như hiện tại.

## Ghi âm và gợi ý

### R-01 · Đang ghi âm
- **Việc chính:** nói một lượt liền.
- **Bắt buộc có:** câu hỏi một dòng (chạm để xem đủ); chấm đang ghi và đồng hồ đếm lên (mm:ss); vạch mức âm thanh; transcript hiện dần (dòng cuối luôn thấy); nút dừng 72px ở giữa dưới; bên trái nút **Gợi ý**, bên phải nút **Cụm từ** (có icon và chữ); ở đường chọn cụm có thêm hàng cụm đã chọn tự tick.
- **Trạng thái:** xin quyền micro; đang nghe, chưa có tiếng; có tiếng; có chữ; im lặng hơn 4 giây (nút Gợi ý nhún một lần); lỗi micro (câu hướng dẫn như `ListeningStatus` hiện nay); trình duyệt không nhận dạng được (vẫn ghi âm, sau khi dừng cho gõ lại chữ); Back khi đang ghi (hỏi, xem mục Điều hướng); đã dừng (sang K-01).
- **Bố cục:** Gọn như thiết kế. Thấp (xoay ngang): trái câu hỏi + transcript, phải đồng hồ + 3 nút xếp dọc theo mép phải. Rộng: ô luyện như Gọn; ô hỗ trợ hiện khay gợi ý ở dạng bảng (vẫn mở dần).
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
- **Bố cục:** Gọn như thiết kế. Rộng: ô luyện là K-01; ô hỗ trợ có tab Học thêm / Lịch sử / Bài mẫu theo band (L-01).
- **Nghiệm thu:**
  - [x] Thoát app ngay khi K-01 hiện ra, không chạm gì: bài đã tính xong, bản đồ có tick, XP đã cộng.
  - [x] Ở 375×812 thấy dải "Đã lưu lượt nói", thẻ bản sửa với ít nhất 3 dòng, góp ý chính và nút Xong mà không cuộn trang.
  - [x] Chỉ một góp ý hiện sẵn; góp ý thứ hai phải chạm mới thấy.
  - [x] Nút nổi nhất là Xong; không có nút "Tiếp tục".
  - [ ] Shadowing bản này mở S-01 với đúng bản ở tab đang chọn.
  - [x] Back và ✕ ở đây về bản đồ, không hỏi lại.
  - [ ] Cả hai bản giữ ý của người học (kiểm bằng bộ câu trả lời mẫu khi đánh giá AI).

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
- **Bắt buộc có:** câu hỏi (thu gọn như N-01); thẻ **Lượt gần nhất** (ngày, nút nghe lại, một dòng bản tự nhiên, "Đã nói N lần · Xem lịch sử ›"); danh sách **Học thêm**, mỗi mục có tiến trình riêng: Nói lại, Luyện kỹ cụm, Câu mẫu từ ý đã ghi (khi có ghi chú), Shadowing, Học thuộc (vd. "3/4 đoạn · Tiếp đoạn còn thiếu"), Bài mẫu chủ đề; các cụm đã lưu từ câu này; nút chính **Nói lượt mới** (mở hai đường vào như Q-01).
- **Bố cục:** Gọn: một cột. Rộng: lượt gần nhất và nút chính ở ô luyện, Học thêm ở ô hỗ trợ.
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

## Kiểm tra

- **Phòng trưng bày** (`src/app/dev/screens.tsx`, chỉ khi phát triển): danh sách mã màn × trạng thái, dữ liệu từ E1–E7, không cần AI hay micro. Mỗi mục mở được bằng đường dẫn có `?screen=R-02b`.
- **Script kích thước** (Playwright trên bản web): mở từng mục của phòng trưng bày ở 360×640, 375×812, 412×915, 844×390, 768×1024, 1024×768, 1280×800, 507×800; báo lỗi khi trang tràn ngang, khi hành động chính nằm ngoài màn, khi chỗ chạm nhỏ hơn 48px; lưu ảnh `docs/design/screens/<mã>-<rộng>x<cao>.png`.
- **Đếm màn:** đi trọn ba đường tới K-01 và báo lỗi khi vượt 3 / 4 / 5 màn (SPEAKING §10.6).
- **Test thuần** cho E1–E5 và E7 trong `tests/`.
- **Máy thật:** R-01, S-01, M-03 đến M-05 (micro, phát và thu cùng lúc), Back trên Android và vuốt trên iOS thử trên iPhone và Android trước khi coi là xong.
- **Người thật:** SPEAKING §10.7.
