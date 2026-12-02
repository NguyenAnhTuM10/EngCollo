# SPEAKING.md: hướng đi của phần luyện nói

> Chủ app chốt ngày 27/11/2026 và bổ sung cùng ngày (bản mô tả chi tiết: hai đường vào, gợi ý trong lúc nói, shadowing và học thuộc, responsive; rồi rút gọn luồng: một lượt học là một lượt nói, xong ở màn kết quả, phần học thêm chỉ hiện sau khi nói). Ngày 29/11/2026: đường Chọn cụm thành đường học kỹ có ráp câu theo khung và nối ý trước khi nói (§2.7). **Ngày 01/12/2026:** sau khi tự chạy thử, chủ app thay đường Chọn cụm bằng **Học cùng Giọt** (§2.8: kể cho Giọt / chạm gợi ý / nghe bài mẫu, nói tiếng Anh sớm nhất có thể); đề xuất chi tiết ở [docs/speaking/de-xuat-giot.md](docs/speaking/de-xuat-giot.md). File này được nạp vào mọi phiên (import trong `CLAUDE.md`). Đọc trước khi đụng tới phần nói. Khi chủ app đổi ý thì sửa file này, và sửa SPEC.md nếu đổi quyết định sản phẩm.
>
> Đọc thêm khi làm tới:
> - [docs/speaking/man-hinh.md](docs/speaking/man-hinh.md): hợp đồng màn hình (mã màn, bố cục theo chiều rộng, tiêu chí nghiệm thu, ví dụ chuẩn, bảng truy vết).
> - [docs/speaking/web-tham-khao.md](docs/speaking/web-tham-khao.md): web tham khảo có gì, theo từng ảnh chủ app gửi.
> - Bản thiết kế các màn: canvas https://claude.ai/artifact/SNBhHjYNwjEcTdp136C9vk, bản lưu trong repo ở `docs/design/speaking/project/`.

## 0. Tóm tắt quyết định

1. **iOS và Android đều là trải nghiệm chính. Web luyện được trọn bài.** Một code Expo. Trên web phải làm được hết: chọn câu hỏi, ghi âm, mở gợi ý, nhận phản hồi, shadowing, học thuộc, ôn lại. Không làm riêng giao diện desktop: bố cục tự đổi theo chiều rộng thật (§5).
2. **Không đối đầu trực tiếp với web tham khảo** (web "Luyện Nói", xếp 2 cột trên máy tính). Học chức năng của nó rồi thiết kế lại thao tác cho điện thoại.
3. **Giữ giao diện hiện tại.** "Xanh băng Glacier" trong bản mô tả của chủ app chính là bảng màu hiện tại "Sương sớm" (`src/constants/theme.ts`), không phải bảng màu mới. Không chép giao diện, màu hay câu chữ của web tham khảo.
4. **Giữ hai đường vào trên mỗi câu hỏi** (§2): *Tự nói theo ý mình* (học collocation **sau** khi nói) và *Học cùng Giọt* (học collocation **trước**, qua câu chứa cụm mà người học nói ra ngay; thay *Chọn cụm từ để luyện* từ 01/12/2026, §2.8). Web tham khảo chỉ có kiểu tự nói.
5. **Một lượt học là một lượt nói, ngắn và xong ở màn kết quả** (§2). Nói ngay chỉ 3 màn tới kết quả. Đường **Học cùng Giọt** (§2.8) cho người học nói tiếng Anh sau vài giây: chạm hai lần là có một câu ý của mình để nhắc, hoặc nghe một câu mẫu rồi bật mic nhắc ngay. Lượt chỉ nhắc mẫu cũng là một lượt luyện hợp lệ. Nói lại, luyện kỹ cụm, shadowing đầy đủ, học thuộc là **Học thêm**: chỉ hiện sau lượt nói, tách riêng từng phần, mỗi phần lưu tiến trình riêng. Back không bao giờ làm mất thứ đã xong.
6. **Gợi ý ngay trong lúc nói là tính năng phải làm thật tốt** (§3). Micro và đồng hồ vẫn chạy, bản ghi là một lượt liền.
7. **Shadowing và học thuộc chính bài mẫu** (§4), mở sau lượt nói: bản tự nhiên / bản nâng cấp từ bài nói của chính mình, câu mẫu dựng từ ý đã ghi, hoặc bài mẫu chủ đề. Thử nói khi ẩn mẫu trước; các bước học thuộc chỉ mở cho đoạn bị quên.
8. **Về sau:** gợi ý theo ngữ cảnh bằng AI, rồi hội thoại trực tiếp với AI (§7).
9. **Thứ tự làm:** §9. **Cách bảo đảm làm ra đúng thiết kế:** §10.

## 1. Luật khi làm bất cứ thứ gì về phần nói

- Trước khi làm một màn, đọc mục của màn đó trong `docs/speaking/man-hinh.md` và xem bản thiết kế. Làm xong thì đi hết tiêu chí nghiệm thu ở đó (§10).
- Giữ cả 2 đường vào. Tính năng của đường này mà hợp đường kia thì làm cho cả hai.
- Giữ lượt học ngắn (§2). Thêm một màn vào trước kết quả là đổi quyết định sản phẩm: hỏi chủ app. Tính năng mới mặc định vào **Học thêm**, không chen vào lượt nói.
- **Đổi 01/12/2026:** trước lượt **tự trả lời** được nghe và nhắc câu mẫu (câu ý chọn bằng chip, câu Giọt viết từ ý người học, bài mẫu chủ đề) ở đường Học cùng Giọt (§2.8). Nhưng trong lượt tự trả lời (R-01), khay chỉ hiện **từ khoá**, không hiện cả câu, để người học nói chứ không đọc to. Đường Nói ngay / Ghi ý trước vẫn không có bài mẫu trước khi nói.
- Chạy trọn trên iOS, Android và web. Nền tảng nào thiếu một chức năng (vd. trình duyệt không nhận dạng giọng) thì có đường thay (gõ chữ, hoặc chỉ ghi âm) và nói rõ trên màn hình.
- Bố cục theo chiều rộng cửa sổ thật, không theo loại máy (§5). Ở lớp gọn: mỗi màn một việc, hành động chính luôn thấy mà không cần cuộn, nằm trong vùng ngón cái.
- Nút ghi âm to (72px), ở giữa phía dưới. Chạm để bắt đầu, chạm để dừng (không bắt giữ nút). Rung nhẹ khi bắt đầu và khi dừng. Bàn phím (web, tablet có phím): Space ghi/dừng.
- Mọi chỗ chạm ≥ 48px. Chữ đọc ≥ 16px. Chữ trong khay gợi ý ≥ 18px để đọc bằng một cái liếc.
- Mọi tính năng có đường chạy không cần AI (`src/lib/offline.ts` + dữ liệu bài). Khi đó ghi rõ là bài mẫu hoặc khung câu, không giả làm bản sửa.
- Chữ của người học chỉ rời máy khi đã đồng ý AI. File ghi âm chỉ lưu trên máy. Gửi âm thanh đi (vd. chấm phát âm) cần một lần đồng ý riêng.
- Gợi ý, điểm và việc lùi bước không bao giờ phạt: không trừ điểm, không mất XP.
- Điểm luôn ghi "ước lượng", không phải điểm thi (SPEC §10).
- Logic mới là hàm thuần trong `src/lib`, có test, gồm các ví dụ chuẩn trong `man-hinh.md`. Đổi dữ liệu đã lưu thì tăng `STORE_VERSION` và thêm bước migrate. Đổi API theo luật đầu file `shared/api.ts`.
- Học ý tưởng, không chép: không dùng tên, logo, linh vật ếch, biệt danh con vật, câu chữ nguyên văn, bộ đề "Forecast" hay câu trả lời người dùng của web tham khảo. Câu hỏi, cụm và bài mẫu do EngCollo tự viết (`docs/prompt-chatgpt-noi-dung.md`).

## 2. Một lượt học: hai đường vào, ngắn, xong ở màn kết quả

Lý do (chủ app, 27/11/2026): luồng cũ bắt người học qua điểm cần nhớ → luyện cụm → ghép câu → nói lại mới tới màn Xong, dù họ đã đạt mục đích từ lúc thấy bản sửa và lưu được một cụm. Trên điện thoại một lượt học phải vừa đủ, không phải một cây nhiều nhánh. Web vẫn thấy nhiều thứ cùng lúc nhờ ô hỗ trợ (§5), nhưng theo cùng một thứ tự.

### 2.1. Năm luật

1. **Một lượt học là một lượt nói.** Bài (một câu hỏi) tính là xong ngay khi màn kết quả K-01 hiện ra: lưu lượt nói, cộng XP, giữ chuỗi ngày học, tick chặng trên bản đồ. Không cần bấm thêm nút nào. *Từ 01/12/2026:* lượt chỉ **nhắc theo mẫu** (§2.8) cũng được lưu, cộng XP và giữ chuỗi ngày học, nhưng **không tick chặng**; chặng chỉ tick khi có lượt tự trả lời.
2. **Trước khi nói chỉ có thứ giúp nói ý của mình:** ghi ý, gợi ý trong lúc ghi âm; ở đường Học cùng Giọt thêm câu ý chọn bằng chip và bài mẫu để nghe và nhắc (đổi 01/12/2026, §2.8). Lượt tự trả lời chỉ hiện từ khoá.
3. **Học thêm chỉ hiện sau lượt nói** và tách riêng từng phần: Nói lại có mục tiêu, Luyện kỹ cụm, Câu mẫu từ ý đã ghi, Shadowing, Học thuộc. Mỗi phần ngắn, tự có điểm xong, xong thì về K-01 hoặc bản đồ. Không dùng icon ổ khoá: trước lượt nói chỉ có một dòng "Nói xong sẽ mở thêm: …". Chặng trên bản đồ vẫn không khoá gì.
4. **Back không bao giờ làm mất thứ đã xong** (§2.5).
5. **Luôn lưu tiến trình, từng phần một** (§2.6). Học thuộc lưu tới từng đoạn.

### 2.2. Ba đường ngắn

Mỗi câu hỏi có hai thẻ: *Tự nói theo ý mình* (hai nút **Nói ngay** / **Ghi ý trước**) và *Chọn cụm từ để luyện*. Đường nào cũng kết thúc bằng bài nói của chính người học. Thời gian là mục tiêu cho Part 1, phải đo khi cho người thật thử (§10).

| Đường | Các màn tới K-01 | Mục tiêu |
|---|---|---|
| Nói ngay | Câu hỏi (Q-01) → ghi âm (R-01) → kết quả (K-01) | 3 màn, khoảng 2 phút |
| Ghi ý trước | Câu hỏi → ghi ý (N-01) → ghi âm, ý đã ghi nằm sẵn ở nấc Ý trong khay → kết quả | 4 màn, 3–4 phút |
| Học cùng Giọt (từ 01/12/2026, §2.8) | Câu hỏi → Giọt hỏi (Y-01) → chạm 2 chip (Y-02) → thẻ câu, nghe rồi nhắc (Y-03) → (Thêm ý) → ghi âm với khay từ khoá (R-01) → kết quả. Hoặc: Y-01 → chọn bài mẫu → nghe rồi nhắc từng câu → Xong (lượt nhắc mẫu) | Nói tiếng Anh sau ~20 giây (chip) / ~10 giây (mẫu) |
| *Chọn cụm học kỹ (29/11/2026, thay ngày 01/12/2026)* | *Câu hỏi → C-01 → C-02 → C-04 → C-05 → R-03 + R-01 → kết quả (§2.7)* | *7 màn, 8–10 phút* |
| *Chọn cụm, bản cũ (G4, sẽ thay)* | *Câu hỏi → chọn cụm → nhớ nhanh → ghi âm → kết quả* | *5 màn* |

- **Ghi ý trước:** trước khi nói chỉ là ghi chú (Việt hoặc Anh, tự lưu). "Tạo câu mẫu" từ ghi chú (ba phần Trả lời trực tiếp → Giải thích → Ví dụ, chủ app đặc biệt muốn học từ web tham khảo) không mất mà chuyển vào Học thêm (N-02), chỉ hiện khi câu đó có ghi chú.
- **Part 2:** thẻ đề và phút chuẩn bị là màn ghi ý (N-01 dạng Part 2: các ý cần nói + đồng hồ 1 phút tuỳ chọn). Ghi một lần, dùng trong khay khi nói. Chọn Nói ngay ở Part 2 vẫn qua thẻ đề nhưng không bắt chờ hết phút.
- **Chọn cụm:** xem §2.7. Tám dạng luyện cụm hiện có (`drill.tsx`) chia đôi: 4 dạng đầu nằm trên đường (C-02), 4 dạng sau là **Luyện sâu cụm** (C-03, Học thêm, đề xuất đầu tiên ở K-01).
- **Chỉ báo tiến độ** trong lượt nói là các chấm, chỉ đếm các màn của đường đã chọn, để người học thấy còn mấy bước.

### 2.3. Màn kết quả K-01: điểm hoàn thành

- Trên cùng: **"Đã lưu lượt nói"**, confetti nhẹ, +XP. Người học nhìn là biết mình đã xong.
- Nghe lại bản ghi, transcript, "Bạn dùng N gợi ý".
- **Bản tự nhiên** với các cụm đáng học được tô màu; ngay dưới là **một góp ý chính** (lỗi quen tay hoặc phần khung còn thiếu). Bản nâng cấp vừa sức và góp ý thứ hai gập lại, mở khi muốn. Bản mục tiêu vẫn gập như hiện tại.
- Chạm cụm tô màu → nghe, xem nghĩa và ví dụ, **lưu vào sổ tay** ngay tại chỗ (K-02). Vì thế bỏ màn "Thêm cụm từ ý riêng của bạn" mà vẫn giữ chức năng: cụm đã lưu vào thẻ ôn Leitner.
- **Shadowing bản này** nằm cạnh đúng bản (tự nhiên hoặc nâng cấp) mà người học muốn nhại.
- Hàng **Học thêm** (§2.4).
- Nút chính **Xong** (về bản đồ), nút phụ **Nói lại** (mở Nói lại có mục tiêu).
- Đầu màn: Q-01, Q-02 và K-01 có ✕ về bản đồ; các màn khác trong lượt nói có ‹ (về một bước) và ✕; màn Học thêm chỉ có ‹ về nơi đã mở.

### 2.4. Học thêm (chỉ sau lượt nói)

| Phần | Làm gì | Khi nào app đề xuất trước |
|---|---|---|
| **Nói lại có mục tiêu** (K-03) | Ghi âm lại cả câu với một mục tiêu cụ thể, vd. "Thử dùng *do well at school*". So với lần trước: dùng được cụm nào, rõ hơn ở đâu. Tối đa 3 lần như hiện tại | Luôn có. Mục tiêu chọn theo thứ tự: cụm trong bản sửa mà người học chưa nói → phần khung còn thiếu ("Thêm lý do với *because…*", "Thêm ví dụ: *For example, the last time I…*") |
| **Luyện kỹ cụm** (C-03) | Tám dạng luyện cụm hiện có, gồm cả ghép câu. Ở đường Chọn cụm là **Luyện sâu**: chỉ 4 dạng sau (match, gap, order, write) cộng ghép câu, vì 4 dạng đầu đã làm ở C-02 | Luôn có; đứng đầu và ghi "cụm vừa bí: …" khi có cụm phải mở nấc Cụm từ mới nói được, hoặc đã chọn mà chưa nói ra |
| **Mở rộng câu** (C-06) | Từ một câu đã ráp: câu đơn → thêm lý do (*because…*) → thêm đối lập (*although…*). Người học tự nối trước, app không đưa câu hoàn chỉnh trước | Sau đường Chọn cụm |
| **Đổi khung** (C-07) | Nói cùng ý bằng khung khác, vd. *I don't like the fast pace of life* → *I'm not comfortable with…* | Cụm đã ráp được ở khung Dễ |
| **Bài mẫu từ cụm đã chọn** (N-03) | 3 câu người học đã ráp + câu đã nối ghép thành một câu trả lời ngắn (Trả lời → Lý do → Ví dụ); nghe, điền cụm, mở Shadowing và Thử nói khi ẩn mẫu. Không AI: ghép từ câu của người học và câu ví dụ của cụm | Sau đường Chọn cụm |
| **Câu mẫu từ ý đã ghi** (N-02) | Ba câu Trả lời trực tiếp → Giải thích → Ví dụ dựng từ ghi chú, câu nào cũng nghe được, mở được Shadowing. Có AI thì dựng từ ý người học; không AI thì khung câu cho 3 phần kèm ý đã ghi | Câu có ghi chú |
| **Shadowing** (S-01) | Nhại bản tự nhiên / bản nâng cấp / câu mẫu từ ý đã ghi / bài mẫu chủ đề | Luôn có |
| **Học thuộc** (M-05, rồi M-01…M-04 cho đoạn quên) | §4 | Sau khi shadow |

- **Đổi 01/12/2026:** các dòng "sau đường Chọn cụm" (Luyện sâu, C-06, C-07, N-03, "Nói lại, ít gợi ý hơn") bị bỏ cùng §2.7. Đường Học cùng Giọt (§2.8) không có Học thêm riêng cho tới khi thử xong; đường Tự nói giữ Học thêm như bảng.
- **Ghép câu** không còn là một bước riêng: nó là một dạng trong Luyện kỹ cụm, và là mục tiêu của Nói lại khi khung còn thiếu lý do.
- **Bài mẫu chủ đề** (bài mẫu dễ / nâng cao, hiện nằm trên màn câu hỏi ở `QuestionHelp`) chuyển vào Học thêm. "Gợi ý ý" (câu hỏi gợi mở tiếng Việt) vẫn ở trước khi nói vì không phải bài mẫu.
- Hàm thuần `suggestExtras(turn)` trong `src/lib/extras.ts` chọn mục tiêu Nói lại và cụm cho Luyện kỹ (ví dụ chuẩn E7 trong `man-hinh.md`).

### 2.5. Điều hướng và nút Back

Back = nút Back của Android, vuốt từ mép trái trên iOS, nút ‹ trên màn.

| Đang ở | Back sẽ |
|---|---|
| Khay gợi ý hoặc sheet đang mở | Thu lại trước |
| Đang ghi âm | Hỏi "Bỏ lượt đang ghi?", nút chính **Ghi tiếp** |
| Ghi ý, chọn cụm, nhớ nhanh | Về màn trước, giữ ghi chú và cụm đã chọn |
| K-01 | Về bản đồ (lượt nói đã lưu) |
| Trong một phần Học thêm | Về K-01, giữ tiến trình phần đó |

Nút ✕ luôn là "lưu rồi thoát"; chỉ hỏi lại khi thoát sẽ bỏ một bản ghi đang dở.

### 2.6. Lưu tiến trình

| Thứ | Lưu khi | Mở lại thì |
|---|---|---|
| Lượt nói | K-01 hiện ra: ngày, transcript, file ghi âm (trên máy), góp ý, số gợi ý đã dùng | Thấy ở trang câu hỏi (Q-02) và lịch sử |
| Ghi chú | Mỗi lần gõ | Còn nguyên, nút Ghi ý trước thành "Xem ý đã ghi" |
| Cụm | Lúc chạm lưu | Ở Sổ tay, vào thẻ ôn |
| Bài dở trước lượt nói | Lúc chọn cụm; ghi chú thì như trên. Bước nhớ nhanh / hiểu cụm không lưu | Bắt đầu lại từ câu hỏi (phần này ngắn), cụm đã chọn vẫn được đánh dấu |
| Câu đã ráp, câu đã nối (C-04, C-05) | Lúc bấm Kiểm tra / Ghép câu | Mở lại bài thì vào thẳng màn kế tiếp, câu cũ vẫn sửa được; hiện trong khay khi nói |
| Cụm đã học (§2.7) | Khi lượt nói có cụm đó đã ráp câu lưu ở K-01 | Dấu ✓ ở C-01, "N/8 cụm" ở Q-02 và sheet chặng trên bản đồ |
| Mức của từng cụm (1–5, §2.7) và mức hỗ trợ đã chọn (R-03) | Khi lượt nói lưu ở K-01 | Lần sau gặp lại cụm: gợi ý khung và mức hỗ trợ thấp hơn một bậc; không bao giờ tụt mức |
| Học thuộc | Từng đoạn: đã thuộc / còn thiếu, bậc gợi ý | Mở đúng đoạn còn thiếu, vd. đã thuộc 3/4 đoạn |
| Nói lại, Luyện kỹ, Shadowing | Mỗi lần xong một lượt | Đếm số lần trên Q-02 |

- **Trang câu hỏi khi đã nói (Q-02):** mở lại một câu đã nói thì thấy lượt gần nhất, phần Học thêm kèm tiến trình từng phần (vd. "Học thuộc 3/4 đoạn") và nút **Nói lượt mới**.
- **Bản đồ:** chặng có tick khi nói xong lượt đầu. Huy hiệu nhỏ khi đã học thuộc bài của câu đó (tuỳ chọn, làm sau).
- **Ghi nhận buổi học:** dừng ở Học thêm vẫn được ghi (vd. buổi shadowing). Lượt tự nói chỉ được ghi khi người học thực sự trả lời.

### 2.7. Đường Chọn cụm học kỹ: từ cụm thành câu nói (chốt 29/11/2026, **thay bằng §2.8 ngày 01/12/2026**)

> Giữ lại để tra cứu. **Code đã xoá ngày 02/12/2026** (Y6a PR #30: các màn C-01…C-05, R-03, Luyện sâu, C-06, C-07, N-03, "Nói lại, ít gợi ý hơn" và cả Ráp câu ở đường Tự nói; Y6b: `sentence.ts`, Pattern Bank `patterns.json`, `uses.json` và các trường đã lưu, `STORE_VERSION` 5). Lượt nói cũ `mode: 'chunks'` vẫn hiện trong lịch sử.

Lý do (chủ app, sau khi chạy thử): người chọn học collocation trước thường là người nói còn yếu. Biết cụm rồi cũng chưa chắc nói được, vì họ chưa biết đặt cụm vào câu nào. Nên đường Chọn cụm phải có luyện cụm và ráp câu **trên đường chính**, không để ở Học thêm. Người học đi qua bốn cấp: nhận ra cụm → tạo được câu → dùng câu trong ngữ cảnh → tự nhớ ra khi nói.

Mô hình cho 1–3 cụm: **3 cụm → mỗi cụm 1 câu theo khung → 1 câu nối hai ý → 1 câu trả lời nói**.

| Màn | Việc | Chi tiết |
|---|---|---|
| C-01 Chọn cụm | Chọn 1–3 cụm | Như hiện có |
| C-02 Hiểu cụm | 4 dạng đầu của luyện cụm cho mỗi cụm: gặp cụm (nghe, nghĩa, ví dụ), chọn theo nghĩa, nghe, cụm trong câu | Câu sai quay lại một lần ở cuối, không làm lại ngay |
| C-04 Ráp câu | Mỗi cụm một câu: chọn một khung trong 2–3 khung (Dễ / Vừa / Khó), đọc ý tiếng Việt, tự ráp câu tiếng Anh | Khung "gợi ý cho bạn" theo mức của cụm, nhưng người học chọn khung nào cũng được, không ép một khung |
| C-05 Nối ý | Bước 1: hai ý quan hệ thế nào (Vì… nên / Trái ngược / Thêm ý). Bước 2: chọn cách nối, mỗi cách hiện công thức của nó, vd. *Although + ý 1, ý 2.* / *Ý 1. However, ý 2.* | Quan hệ suy ra từ `role` của hai cụm (xem "Nội dung phải khớp" dưới bảng), nên cặp nào cũng nối được. Chọn khác quan hệ suy ra: nhắc nhẹ, người học vẫn giữ được cách của mình (không AI) hoặc AI xét theo đúng câu họ viết |
| R-03 Mức hỗ trợ | Trước khi bấm ghi âm: **Nhìn cả câu** (3 câu đã ráp) / **Chỉ từ khoá** (cụm + từ nối + đầu khung) / **Tự nói** (chỉ câu hỏi) | Mặc định **Chỉ từ khoá**, để người học nói chứ không đọc to câu. Mức nào khay gợi ý R-02 vẫn mở được, thêm nút "Xem cả câu" |
| R-01 Ghi âm | Nói một lượt; câu/cụm nào nói ra thì tự tick | Như hiện có |
| K-01 Kết quả | Như K-01, thêm: đã dùng N/3 cụm, khung nào, có ý nối chưa; mức hỗ trợ đã dùng; thẻ **Tiếp theo** (vd. "Lần sau thử mức Tự nói · cụm còn thiếu: …") | Nút phụ là **Nói lại, ít gợi ý hơn**. Không phạt ai dùng nhiều gợi ý |

- **Pattern Bank** (`content/patterns.json`, nạp qua `src/data/patterns.ts`): khoảng 20–25 khung dùng chung cho mọi chủ đề Part 1/3, không viết riêng cho từng bài. Mỗi khung có công thức, nghĩa tiếng Việt, chức năng (quan điểm, thói quen, nguyên nhân, kết quả, đối chiếu, nhượng bộ, trải nghiệm), loại chỗ trống, mức Dễ/Vừa/Khó, câu ví dụ. Do EngCollo tự viết (prompt trong `docs/prompt-chatgpt-noi-dung.md`).
- **Loại chỗ trống phải khớp loại cụm:** mỗi cụm trong ngân hàng có thêm loại (danh từ / động từ) và dạng V-ing. *a fast pace of life* vào được *I'm not used to + N*; *do well at school* phải thành *doing well at school* hoặc vào *I try to + V*. App chỉ hiện khung khớp, nên không có câu sai ngữ pháp do ghép nhầm.
- **Giảm hỗ trợ dần theo từng cụm**, mức lưu trên máy: 1 cụm + khung + ý tiếng Việt → 2 cụm + khung → 3 chỉ cụm → 4 chỉ câu hỏi → 5 tự nói. Lên mức khi đã ráp được câu và nói ra cụm trong lượt nói. Không bao giờ tụt mức. Cụm đã ở mức 4–5 thì C-04 bỏ qua cụm đó, để bài không dài ra mãi.
- **Kiểm tra câu đã ráp khi không có AI:** chỉ kiểm có đúng cụm (chấp nhận *a/the*, chia động từ) và đúng phần cố định của khung; màn hình ghi "kiểm tra cơ bản". Có AI thì sửa câu đầy đủ (tối đa 2 lỗi như mọi chỗ).
- **Cách ráp:** cụm mức 1–2 ráp bằng thẻ từ hoặc gõ; mức 3 trở lên gõ hoặc nói.
- **Đường Tự nói:** Ráp câu cũng mở được từ Học thêm với các cụm rút từ bản sửa (luật "hợp đường kia thì làm cho cả hai").
- **Nội dung phải khớp với mọi cách chọn** (chủ app, 29/11/2026): người học chọn bất kỳ 1–3 cụm trong danh sách của câu hỏi, nên dữ liệu không viết theo một bộ 3 cụm cố định mà **theo từng cụm × từng câu hỏi**. Mỗi bài có, cho mỗi cụm mà C-01 liệt kê:
  - `vi`: ý tiếng Việt nối cụm đó với đúng câu hỏi này (dùng ở C-04), vd. câu "big city or countryside?" + *a fast pace of life* → "Tôi chưa quen nhịp sống hối hả";
  - `role`: vai của ý đó trong câu trả lời: *lợi* / *hại* / *nguyên nhân* / *kết quả* / *sự thật*;
  - `hint`: một câu gợi ý theo khung Dễ (chỉ hiện khi chạm "Xem gợi ý câu", và để C-05 ghép khi cần).

  Quan hệ ở C-05 suy ra từ hai `role`: lợi + hại → Trái ngược; nguyên nhân + kết quả → Vì… nên; còn lại → Thêm ý. Vì thế **cặp nào cũng nối được**. Khi không có AI, quan hệ suy ra chỉ là gợi ý: người học chọn khác thì app nói "App nghĩ hai ý này trái ngược, bạn vẫn có thể giữ cách của mình", không bao giờ báo sai. Cụm nào chưa có dữ liệu cho câu hỏi đó thì không hiện ở C-01. Một test đi hết **mọi tổ hợp 1–3 cụm của mọi bài** (8 cụm: 92 tổ hợp mỗi bài): cụm nào cũng có ít nhất 2 khung khớp (có 1 khung Dễ), có đủ `vi` / `role` / `hint`, và cặp nào cũng có quan hệ cùng ít nhất một cách nối.
- **Ghi nhận cụm đã học và học tiếp cụm khác** (chủ app, 29/11/2026):
  - Một cụm **đã học** khi người học đã ráp câu với nó (C-04) trong một lượt nói tới K-01. Trạng thái này tính theo cụm, dùng chung cho mọi câu hỏi của chủ đề.
  - K-01 ghi nhận ngay: "Bạn đã học xong 3 cụm: …" kèm "Chủ đề Giáo dục: 3/8 cụm", confetti nhẹ như lượt nói.
  - Sau đó người học được học tiếp các cụm khác trong danh sách: Q-02 có dòng **Học cụm khác · còn 5 cụm** (mở C-01). Ở C-01, cụm chưa học xếp trước; cụm đã học có dấu ✓ "Đã học", vẫn chọn lại được để ôn. Mỗi lượt học cụm mới là một lượt nói mới (XP như thường); bài đã xong vẫn là đã xong.
  - Bản đồ: sheet của chặng ghi "3/8 cụm đã học" của chủ đề; học hết thì có huy hiệu nhỏ. Không khoá gì, chỉ đề xuất.
- **Câu hỏi còn mở** (§11 câu 8–9): cho người học chọn Học kỹ / Học nhanh ở C-01 hay không; có dải lộ trình đầu màn thay cho chấm tiến độ ở đường này hay không.

### 2.8. Học cùng Giọt: học cụm bằng cách nói nhiều (chốt 01/12/2026)

Lý do (chủ app, sau khi tự chạy thử đường §2.7 như một người học): học 3 cụm "nhàm chán và không hiệu quả", nhiều thao tác trên app mà ít nói; câu ráp theo khung không phải điều người học muốn kể (ráp xong ba câu vẫn chưa nói quê mình ở đâu). Học cụm phải đi qua **nói ra những câu đúng với mình**. Chi tiết, lời Giọt và ví dụ: [docs/speaking/de-xuat-giot.md](docs/speaking/de-xuat-giot.md); bản vẽ ý ban đầu `docs/design/speaking/project/YourIdea.dc.html`.

- **Y-01 Giọt hỏi:** "Bạn muốn kể gì về quê mình?" với ba cách tham gia: **Kể cho Giọt** (nói hoặc gõ vài từ tiếng Việt/Anh; cần AI, không AI thì chuyển sang chạm gợi ý), **Gợi ý cho mình** (chỉ chạm), **Nghe một bài mẫu**. Icon MaterialCommunityIcons (`microphone`, `lightbulb-outline`, `headphones`), không emoji.
- **Y-02 Gợi ý cho mình:** chip là ý đủ cụ thể để nhận ra "mình cũng vậy" (vd. *Gần biển · Nhiều quán ăn · Khá yên tĩnh · Đông và nhộn nhịp · Đổi gợi ý*), chạm xong có tầng hai bám ý đó (*Sáng đi dạo · Tối ngồi trước nhà · Cuối tuần về thăm nhà · Dùng ý này luôn*). **Hai lần chạm là có một câu** chứa một cụm của chủ đề.
- **Y-03 Thẻ câu:** câu vừa sức, cụm tô màu (chạm để xem nghĩa, nghe, lưu), tự phát một lần; **Nghe rồi nhắc**: mic sẵn sàng, từ nói được tô xanh, chỗ thiếu mờ; Nghe lại / Chậm hơn / Đổi chi tiết. Rồi **Thêm ý** (chip khác, câu chứa cụm khác) hoặc **Trả lời cả câu hỏi** → R-01 với khay chỉ có từ khoá của các câu đã nhận → K-01.
- **Bài mẫu:** mỗi câu hỏi 2–3 bài mẫu ngắn (3 câu) khác nhau về điều được kể, tiêu đề tiếng Việt (vd. "Quê gần biển, thích đi dạo"), viết để chứa cụm của chủ đề. Nghe rồi nhắc từng câu; hết bài: **Xong** (lưu lượt nhắc mẫu) hoặc **Thử trả lời bằng ý của mình** (về Y-01, câu mẫu không mang theo). Sau MVP: shadowing bám giọng, nhớ lại theo từ khoá, đổi thành câu của mình.
- **Phản hồi đúng mục đích:** lượt nhắc chỉ báo nhắc được phần nào ("Câu 2 còn thiếu *atmosphere*", so bằng `src/lib/diff.ts`); lượt tự trả lời mới có góp ý nội dung (AI hoặc `offline.ts`, ghi rõ khi là góp ý cơ bản). Không có điểm phát âm khi app chưa phân tích âm thanh thật.
- **Cụm "đã nói ra"** chỉ khi xuất hiện trong lượt tự trả lời, không tính lượt nhắc. Lịch sử ở Q-02 tách ba loại: **Nhắc theo mẫu · Kể theo từ khoá · Tự trả lời**.
- **AI (khi có key, sau MVP):** viết câu từ ý tiếng Việt (chi tiết chưa biết thì để trống, không bịa); "Câu này khó quá" → nói lại dễ hơn; "Giống mình nhưng…" → chỉ thay câu cần đổi; "Cho mình ý khác" → đổi góc kể; gợi lưu cụm từ chính bài người học nói.
- **Nội dung:** theo từng câu hỏi: cây chip 2 tầng (khoảng 4 × 3 câu ý, mỗi câu chứa một cụm của chủ đề) và 2–3 bài mẫu. Thử trên chủ đề Quê hương trước, rồi viết cho cả 24 câu (xong 02/12/2026, Y5a + Y5b). Giọng đọc: `expo-speech` theo từng câu (miễn phí).
- **Thử với người thật** (3–5 bạn A2–B1, so với §2.7; **chủ app bỏ qua bước này ngày 02/12/2026**, làm sau nếu có người thử): thời gian tới câu tiếng Anh đầu tiên nói ra; bao nhiêu người đi tới lượt tự trả lời; ở câu hỏi tiếp theo có tự dùng lại được một cụm không.

## 3. Gợi ý ngay trong lúc đang nói

Ví dụ chuẩn (dùng trong test và bản thiết kế): người học đã nói "I rarely buy gifts for my parents…" rồi bí.

| Người học đang thiếu | Nấc gợi ý | Ví dụ hiện trên màn hình |
|---|---|---|
| Bí ý | **1. Ý**: một câu hỏi gợi mở bằng tiếng Việt | "Ngoài việc mua quà, bạn còn làm gì để bố mẹ vui?" |
| Có ý nhưng thiếu cụm tiếng Anh | **2. Cụm từ**: 1–2 cụm kèm nghĩa | do well at school · học tốt ở trường; make my parents proud · làm bố mẹ tự hào |
| Có cụm nhưng chưa ráp được câu | **3. Khung câu**: câu có chỗ trống | I try to ___ because I want to ___. |

Thao tác:
- Khi đang ghi, hai bên nút dừng có hai nút: **Gợi ý** (mở dần từ nấc 1) và **Cụm từ** (chạm thẳng vào nấc 2, cho người đã có ý). Micro, đồng hồ và bản ghi không dừng.
- Gợi ý mở trong một khay thấp ngay trên nút ghi âm, không che dòng transcript cuối cùng. Khay có chấm tiến độ 1·2·3 và nút **Thêm gợi ý ›** sang nấc sau. Chạm ra ngoài hoặc vuốt xuống để thu khay; nút Back của Android cũng thu khay trước.
- Mỗi lần chỉ một gợi ý ngắn: tối đa 2 dòng hoặc 2 cụm. Chỉ hiện chữ, không đọc to, vì giọng app sẽ bị thu vào bài.
- Im lặng quá khoảng 4 giây: nút Gợi ý nhún nhẹ một lần, không tự mở. Người học tự chọn có xem hay không.
- Sau lượt nói: "Bạn dùng 2 gợi ý". Cụm gợi ý nào đã nói ra thì được tick. Cụm phải mở gợi ý mới nói được là "cụm vừa bí": K-01 đề xuất nó trong Luyện kỹ cụm (§2.4). Không trừ điểm.

Nguồn gợi ý:
- **Bản đầu (trên máy, không AI, không độ trễ):** câu hỏi (dữ liệu mới cho mỗi câu: 3–4 câu hỏi gợi mở tiếng Việt và khung câu cho từng phần Ý chính / Lý do / Ví dụ), ghi chú của người học (hiện lại ý họ đã ghi), cụm đã chọn (đường chọn cụm), cụm của bài và ngân hàng mà người học chưa dùng. Dùng `checkFrame` để biết phần khung còn thiếu: đã có ý chính và lý do thì nấc 3 gợi "For example, the last time I…". Hàm thuần `nextHint()` trong `src/lib/hints.ts`.
- **Bản nâng cao (AI):** AI theo dõi phần lời nói đã nhận diện và gợi ý bước tiếp theo đúng ngữ cảnh. Chậm quá khoảng 1,5 giây hoặc lỗi thì dùng bản trên máy.
- **Xa hơn:** hội thoại trực tiếp với AI (§7). Trong lượt của người học, gợi ý vẫn hiện bằng chữ; AI chỉ nói khi tới lượt AI đáp.

## 4. Shadowing và học thuộc chính bài mẫu

Chỉ mở **sau lượt nói** (§2.4): từ bản tự nhiên / bản nâng cấp ở K-01 (nút **Shadowing bản này** cạnh đúng bản đó), câu mẫu từ ý đã ghi (N-02) hoặc bài mẫu chủ đề trong Học thêm → **Shadowing** (S-01).

**Đường ngắn mặc định (kiểm tra trước):** shadow xong một lượt thì có hai lựa chọn: **Xong** và **Thử nói khi ẩn mẫu** (M-05). Ai đã nhớ thì nói cả bài ngay và xong. Ai quên đoạn nào (vd. nửa sau câu 2) thì chỉ đoạn đó được mở bước 2–5: nghe riêng đoạn, rút gợi ý dần, ghép lại, rồi thử lại. Ai muốn học bài bản từ đầu thì có liên kết **Học từng bước** (M-01). Tiến trình lưu theo từng đoạn (§2.6).

**Luật nhất quán:** lúc mở, app chụp bài lại thành một *bài học thuộc* cố định: chữ, thứ tự câu, cách chia nhịp, các cụm, giọng đọc và tốc độ. Suốt lượt học và các lần ôn sau dùng đúng bản đó. Không tạo lại bằng AI giữa chừng.

Bài mẫu chuẩn (dùng trong test và bản thiết kế):

> I rarely buy gifts for my parents.
> I try to do well at school because I want to make them proud.
> For example, a good grade can make their day.

Sáu bước dưới đây đều có, nhưng chỉ bước 1 và bước 6 nằm trên đường mặc định; bước 2–5 mở cho đoạn bị quên hoặc khi chọn Học từng bước.

| Bước | Trải nghiệm |
|---|---|
| 1. Nghe và shadow cả bài | Nghe một lượt để hiểu ý. Rồi bật mẫu và nhại bám theo giọng khi âm thanh đang phát. Chỉnh tốc độ, bật/tắt chữ, thu giọng mình để nghe đối chiếu. Người mới chuyển sang **Nghe rồi nhắc**: nghe hết một câu rồi nhắc lại |
| 2. Chia nhịp, nghe từng đoạn | Mở lại đúng bài vừa shadow. Chia theo câu; câu dài chia theo nhịp có nghĩa: *I try to do well at school / because I want to make them proud.* Chạm đoạn nào thì nghe và lặp đúng đoạn đó. Cụm không bao giờ bị cắt (*do well at school* luôn nằm liền) |
| 3. Học các cụm dùng lại được | Rút *do well at school* (cụm) và *make someone proud* (mẫu). Nghe, xem nghĩa, điền cụm vào chính câu gốc, lưu cụm mình muốn. Trên màn hình phân biệt rõ **đoạn nhịp** (để nhại theo, ngăn bằng "/") và **cụm đáng lưu** (thẻ bạc hà có nút lưu) |
| 4. Rút gợi ý dần | Bậc 1 đủ câu → bậc 2 khung *I try to ___ because I want to ___.* → bậc 3 chỉ còn ý tiếng Việt "học tốt / làm bố mẹ tự hào" → bậc 4 ẩn chữ, tự nói. Lùi một bậc lúc nào cũng được |
| 5. Ghép lại để thuộc cả bài | Nói câu 1 → câu 1+2 → cả 1+2+3. Quên nửa sau câu 2 thì nghe riêng đoạn đó rồi ghép lại. Luôn có đường quay về đúng chỗ quên |
| 6. Tự kiểm tra và ôn về sau | Ẩn chữ, ghi âm cả bài từ trí nhớ, mở bản gốc đối chiếu (đoạn đã nói / thiếu / khác), luyện lại đoạn thiếu. Lưu cả bài để ôn nói lại (thẻ ôn loại "bài thuộc") và lưu từng cụm vào sổ tay. Thuộc rồi thì thử một câu hỏi mới, vd. "How do you make your family happy?", để dùng lại cụm bằng ý riêng |

Kỹ thuật:
- Đọc từng đoạn nhịp bằng `expo-speech` với một giọng cố định (lưu `voiceId` và tốc độ trong bài). Đọc theo đoạn nên tô được đoạn đang đọc và lặp đúng đoạn. Giọng khác nhau giữa iOS, Android và trình duyệt: giữ cố định trên từng máy. Muốn mọi máy cùng một giọng thì phải tạo sẵn file âm thanh (tốn tiền, hỏi chủ app).
- Chia nhịp: hàm thuần `splitScript(text, phrases)` trong `src/lib/script.ts` (chia câu; câu dài chia trước từ nối và dấu phẩy; không cắt trong cụm). Bài mẫu soạn sẵn có thể ghi sẵn cách chia; AI có thể trả cách chia và ý tiếng Việt.
- Bậc 2 và 3: `fadeSentence(sentence, phrases, stage)` thay cụm bằng ___ hoặc bằng ý tiếng Việt.
- Tự kiểm tra: nhận dạng giọng → chữ → so từng từ với bản gốc (`src/lib/diff.ts`) → đánh dấu đoạn thiếu. Không cần AI.
- Vừa phát mẫu vừa thu giọng: khuyên đeo tai nghe để micro không thu lại tiếng mẫu. Kiểm tra trên máy thật (iOS cần cho phát và thu cùng lúc).

## 5. Bố cục theo chiều rộng (responsive)

Theo chiều rộng cửa sổ thật (`useWindowDimensions`, cập nhật khi xoay máy hoặc chia đôi màn hình), không theo loại máy. Một hook `useLayout()` trả về lớp chiều rộng và chiều cao.

| Lớp | Kích thước | Thường gặp | Bố cục |
|---|---|---|---|
| Gọn | rộng < 600 | Điện thoại dọc, web trên điện thoại, nửa màn hình chia đôi, iPad Slide Over | Một cột (tối đa 560), thanh hành động dưới cùng, sheet trượt từ dưới, khay gợi ý trên nút ghi âm, tab ở dưới |
| Vừa | rộng 600–839 | Tablet dọc nhỏ, máy gập mở ra, tablet chia đôi | Một cột ở giữa (tối đa 640), lề rộng hơn. Sheet thành hộp giữa màn hình |
| Rộng | rộng ≥ 840 | Tablet ngang, iPad 11–13" dọc, trình duyệt máy tính | Hai ô: ô luyện bên trái (tối đa 640) và ô hỗ trợ bên phải (360–440), mỗi ô cuộn riêng. Ô hỗ trợ theo luật thứ tự §2: trước lượt nói chỉ có Gợi ý / Ý đã ghi; sau lượt nói có Học thêm / Lịch sử / Bài mẫu theo band. Thanh điều hướng dọc bên trái thay tab dưới. Phần đáng lẽ mở sheet thì mở trong ô hỗ trợ |
| Thấp | cao < 480 | Điện thoại xoay ngang | Hai cột: trái là câu hỏi và transcript, phải là nút ghi âm và khay gợi ý (ngón cái bên phải). Không dùng sheet cao |

Luật:
- Web trên điện thoại dùng được bằng một tay: hành động chính ở dưới, không có gì chỉ hiện khi rê chuột, tính cả thanh địa chỉ trình duyệt (chiều cao động), ô nhập chữ ≥ 16px để Safari không tự phóng to.
- Xoay máy hoặc đổi kích thước cửa sổ không làm mất trạng thái: đang ghi âm vẫn ghi tiếp, khay gợi ý vẫn mở, đang học thuộc vẫn ở đúng bậc.
- Đoạn văn dài tối đa khoảng 70 ký tự mỗi dòng ở màn rộng.
- **Màn rộng dùng phương án B "Bàn ráp hai cột"** cho C-01…N-03 và K-01 cả hai đường (chủ app chọn 30/11/2026 trong 4 phương án): cột trái để chọn hoặc đọc, cột phải để làm, không có ô hỗ trợ riêng. Chi tiết và tiêu chí ở `man-hinh.md` L-01; bản vẽ `docs/design/speaking/project/WideChunksB.dc.html`. K-01 đường Tự nói cũng chuyển sang B (chủ app, 30/11/2026), thay bản L-01 hai ô có ô hỗ trợ.
- Cần đổi `app.json`: `orientation` thành `default`, `ios.supportsTablet` thành `true` (hiện app đang khoá dọc và không chạy kiểu iPad). Hệ quả: nộp App Store sẽ cần thêm ảnh chụp iPad.
- Kích thước phải kiểm: 360×640, 375×812, 412×915, 844×390 (ngang), 768×1024, 1024×768, 1280×800 và tablet chia đôi (khoảng 507×800).

## 6. Chấm điểm (mặc định đã chọn, chủ app đổi được)

- Hiện **band ước lượng** tổng và 4 tiêu chí (Trôi chảy, Từ vựng, Ngữ pháp, Phát âm) như web tham khảo, luôn ghi "ước lượng". Bước 0.5. Màu theo token của EngCollo, không dùng vàng đất (mệnh Thủy).
- **Trôi chảy:** tính trên máy từ thời gian ghi, số từ, khoảng lặng (sự kiện âm lượng mà `voice.ts` đã nghe mỗi 300 ms), từ đệm, lặp từ. Có AI thì AI tinh chỉnh thêm.
- **Từ vựng, Ngữ pháp:** AI chấm theo mô tả band (thêm vào prompt). Không AI thì không hiện số, chỉ ghi "Bật AI để xem điểm".
- **Phát âm:** giai đoạn đầu chỉ ước lượng "độ rõ": tỉ lệ từ máy nhận dạng được và độ tự tin nếu nền tảng trả về (miễn phí). Chấm phát âm thật theo từng âm cần gửi âm thanh tới dịch vụ có phí: để sau, hỏi chủ app.
- Khi làm phải sửa câu "you never give a band score" trong `server/src/prompts/feedback.prompt.ts`.

## 7. Hội thoại trực tiếp với AI (sau cùng)

- AI đóng vai giám khảo thân thiện: hỏi câu Part 1 hoặc Part 3, hỏi tiếp 1–2 câu dựa vào điều người học vừa nói (SPEC mốc 2b). Người học trả lời bằng giọng.
- Trong lượt của người học, app gửi chữ nhận dạng tạm thời theo nhịp (khi ngừng khoảng 1 giây, hoặc mỗi khoảng 2 giây). AI phân tích tới đâu gợi ý cụm hoặc mẫu câu tiếp theo tới đó, hiện như §3: chỉ chữ, không chen ngang. AI chỉ nói khi tới lượt AI.
- Cách làm rẻ (đề xuất): nhận dạng giọng trên máy (`expo-speech-recognition`, miễn phí) → chữ → API gợi ý dùng model nhỏ và nhanh (vd. `claude-haiku-5-5`) → app. Giọng AI đọc bằng `expo-speech` (miễn phí). Huỷ yêu cầu cũ khi có chữ mới, giới hạn số lần gọi mỗi buổi, đo chi phí trước khi mở cho mọi người.
- Dịch vụ giọng nói trực tiếp (nói vào giọng, trả ra giọng) đắt hơn nhiều: chỉ xem xét khi đã có doanh thu, hỏi chủ app trước.
- Vẫn giữ luật: chỉ gửi chữ khi đã đồng ý AI; server không lưu, không ghi log câu trả lời.

## 8. Kỹ thuật: nối vào code hiện có

| Việc | Ở đâu | Ghi chú |
|---|---|---|
| Bố cục theo chiều rộng | `src/hooks/use-layout.ts` (mới), `src/components/ui.tsx` (`Screen`, `Sheet`), `app.json` | §5. `MaxContentWidth` (560) hiện giữ mọi màn trong một cột hẹp |
| Ghi âm lưu file, đồng thời nhận dạng thành chữ | `src/lib/voice.ts` | Xem `expo-speech-recognition` có lưu được file ghi âm của chính phiên nhận dạng không, để tránh hai thứ cùng giữ micro; nếu không thì `expo-audio` (chưa cài). Đọc docs Expo v58 trước (AGENTS.md). Cần development build: Expo Go không có nhận dạng giọng. Web: nhận dạng tốt nhất ở Chrome; Safari không chắc, cần đường thay |
| Trình phát, vị trí đang nghe, sóng âm | component mới trong `src/components` | Vẽ sóng từ mẫu âm lượng thu được lúc ghi, bằng `react-native-svg` có sẵn |
| Luồng rút gọn | `src/app/lesson/[id].tsx` (`FREE_STEPS`, `CHUNK_STEPS`), `src/components/lesson-frame.tsx` | §2. Lượt nói dừng ở màn kết quả; `completeLesson` chuyển từ bước `done` về lúc có kết quả. Các bước `tips`, `drill`, `phrases`, `builder`, `recall` thành phần Học thêm hoặc gộp vào K-01. Thanh tiến độ thành chấm theo đường đã chọn. Back theo §2.5 (`BackHandler` Android, cử chỉ vuốt iOS trong Expo Router) |
| Đề xuất Học thêm | `src/lib/extras.ts` (thuần, có test) | `suggestExtras(turn)`: mục tiêu Nói lại, cụm vừa bí cho Luyện kỹ. Ví dụ chuẩn E7 |
| Gợi ý khi nói | `src/lib/hints.ts` (thuần, có test) | §3. Dữ liệu trong `content/ielts.json`: câu hỏi gợi mở, khung câu |
| Bài học thuộc | `src/lib/script.ts` (thuần, có test) | `splitScript`, `fadeSentence`, thứ tự ghép bài |
| So sánh từng từ | `src/lib/diff.ts` (thuần, có test) | Dùng cho Sửa lỗi dạng so sánh và tự kiểm tra học thuộc |
| Trôi chảy | `src/lib/fluency.ts` (thuần, có test) | Từ/phút, khoảng lặng trên 1,5 giây, từ đệm, lặp từ. Nhận dạng của Apple/Google hay tự bỏ "uh/um", nên đếm khoảng lặng đáng tin hơn đếm từ đệm |
| Lưu trữ | `src/lib/progress.ts`, `src/lib/persist.ts` | §2.6: lượt nói theo câu hỏi (ngày, chữ, góp ý, số gợi ý, đường dẫn file ghi âm, điểm sau này), ghi chú theo câu hỏi, cụm đã chọn, số lần từng phần Học thêm, bài học thuộc với trạng thái từng đoạn, thẻ ôn loại "bài thuộc". Tăng `STORE_VERSION` và thêm bước migrate |
| API | `shared/api.ts`, `server/` | Thêm điểm ước lượng vào `AnswerFeedback` dạng tuỳ chọn để app cũ vẫn đọc được. Kiểu yêu cầu mới: ghi chú → câu mẫu 3 phần (N-02), câu mẫu theo kiểu, chia nhịp + ý tiếng Việt cho bài học thuộc, gợi ý theo ngữ cảnh. Đổi kiểu cũ theo cách app cũ không đọc được thì làm `/v2` |
| Nội dung | `content/*.json` (kiểm bằng `validateContent` trong `shared/content.ts`; `src/data/*.ts` chỉ nạp) | Mỗi câu: câu hỏi gợi mở, khung câu, bài mẫu đã chia nhịp và ý tiếng Việt, câu hỏi dùng lại cụm, band cho từng cụm. Sinh bằng `docs/prompt-chatgpt-noi-dung.md`, nhớ luật id trong `src/data/content.ts` |
| Phòng trưng bày màn hình | `src/app/dev/screens.tsx` (mới, chỉ khi phát triển) | §10 |

## 9. Kế hoạch làm (mỗi mục khoảng một phiên)

**Trạng thái ngày 02/12/2026** (cập nhật mỗi khi gộp một PR; PR luôn ghi mã task, vd. `feat(P4): …`):
- **Xong:** G1–G4 (PR #2–#6), P1a–P3 (PR #8), P4 (PR #11), P5a (PR #14), P5b (PR #15), P6 (PR #17), tách nội dung ra `content/*.json` (PR #10); ngoài §9: T1 4 giao diện + T2 nút gradient (PR #9).
- **Xong một phần:** K1, K2 (phần không cần N4 đã làm cùng G1–G3).
- **Đang làm:** N2, phần thiết kế (phương án B, PR #18); phần code chưa làm.
- **Chốt 01/12/2026, làm trước N2:** Y1 (PR #20), Y2a `diff.ts` (PR #21) xong 01/12/2026; Y2b khối Nhắc câu (PR #23) và Y3a logic + dữ liệu lưu (PR #24) xong 02/12/2026; Y3 đường Giọt trong bài (PR #25) và Y4 bài mẫu + lịch sử ba loại (PR #26) xong 02/12/2026: Học cùng Giọt (§2.8), thay đường Chọn cụm học kỹ (§2.7). Bản B của N2 cho C-01…N-03 sẽ phải vẽ lại theo §2.8.
- **Chưa làm:** N1–N4, K3, S1–S4, W1–W3, AI1–AI3. **Tiếp theo:** N1 (chủ app bỏ bước thử với người thật ngày 02/12/2026). Code đường Chọn cụm §2.7 và Ráp câu đã xoá (Y6, 02/12/2026).
- **Chưa kiểm trên máy thật** (chờ N1): ghi âm và nhận dạng giọng (cả đổi mức hỗ trợ khi đang ghi), haptics, âm thanh nút nghe, Back Android, vuốt iOS, dải sáng nút chính khi giảm chuyển động.

Rút gọn luồng (G1) lên đầu vì làm được ngay trên code hiện có, không cần ghi âm mới. Gợi ý trong lúc nói lên sớm vì là điểm khác biệt và bản đầu không cần AI. Các mục cần AI chạy thật (K3, W1, AI1–AI3) phải chờ việc 2 trong `CLAUDE.md` (có Anthropic API key); trước đó vẫn làm được phần không AI.

**Giai đoạn 0: nền móng**
- N1. Chạy trên iPhone và Android thật bằng Expo Go, sửa lỗi. Tạo development build (EAS, gói miễn phí) để có nhận dạng giọng trên máy. **Chưa làm.**
- N2. Responsive (§5): `useLayout()`, `app.json`, `Screen` hai ô, sheet thành ô hỗ trợ ở màn rộng, điều hướng dọc ở màn rộng. Chỉnh các màn đang có cho đủ các kích thước ở §5. **Chưa làm.**
- N3. Phòng trưng bày màn hình, dữ liệu mẫu từ bản mô tả, script kiểm tra kích thước (§10). **Chưa làm.**
- N4. Lõi ghi âm: ghi và nhận dạng cùng lúc, đồng hồ, lưu file trên máy, phát lại có vị trí đang nghe, sóng âm. Chạy trên iOS, Android, web. **Chưa làm.** R-01 hiện chỉ nhận dạng giọng thành chữ, chưa lưu file ghi âm.

**Giai đoạn 1: một lượt nói ngắn, hai đường vào, gợi ý trong lúc nói (bản trên máy)**
- G1. Rút gọn bài học đang có (§2, làm được trước N1–N4): lượt học xong ở màn kết quả (lưu lượt nói, XP, tick bản đồ, nút Xong / Nói lại); một góp ý chính dưới bản sửa, góp ý thứ hai gập; chạm cụm để lưu, bỏ màn "Thêm cụm từ ý riêng"; điểm cần nhớ, luyện cụm, ghép câu, nói lại thành Học thêm; "Xem bài mẫu" chuyển khỏi màn câu hỏi; chấm tiến độ theo đường; luật Back §2.5; lưu tiến trình §2.6 (`STORE_VERSION`); `extras.ts` với E7. **Xong 28/11/2026** (PR #2).
- G2. Màn câu hỏi: Nói ngay / Ghi ý trước (ghi chú tự lưu; Part 2 gộp với phút chuẩn bị). Trang câu đã nói (Q-02). **Xong 28/11/2026** (PR #3, #4).
- G3. Màn ghi âm và khay gợi ý 3 nấc, nút Cụm từ chạm thẳng. Dữ liệu câu hỏi gợi mở và khung câu cho 24 câu hiện có. `hints.ts` với test theo ví dụ chuẩn. **Xong 28/11/2026** (PR #5).
- G4. Đường chọn cụm rút gọn: nghe và nghĩa trên thẻ, nhớ nhanh mỗi cụm một lần, "Dùng cụm này để nói ngay", cụm vào khay và tự tick. **Xong 28/11/2026** (PR #6); bước nhớ nhanh đã thay bằng Hiểu cụm ở P2.

**Giai đoạn 1b: đường Chọn cụm học kỹ (§2.7, chốt 29/11/2026; làm được ngay, không cần AI hay máy thật)**
- P1a *(xong 29/11/2026, PR #8)*. Pattern Bank và logic thuần: `src/data/patterns.ts`, loại cụm + dạng V-ing cho mọi cụm trong ngân hàng, `src/lib/sentence.ts` (khung khớp cụm, kiểm câu đã ráp, quan hệ từ hai `role`, nối hai câu theo cách nối, từ khoá cho mức hỗ trợ, mức của cụm, cụm đã học), test E8–E11 và test đi hết mọi tổ hợp cụm. Chưa có màn nào.
- P1b *(xong 29/11/2026, PR #8: 24 câu × mọi cụm của chủ đề, 176 mục)*. Nội dung khớp: `vi` / `role` / `hint` cho mọi cụm × mọi câu hỏi (24 câu), tới khi test mọi tổ hợp qua hết; prompt sinh nội dung trong `docs/prompt-chatgpt-noi-dung.md`.
- P2 *(xong 29/11/2026, PR #8)*. C-02 Hiểu cụm (4 dạng đầu) và C-04 Ráp câu; lưu câu đã ráp (trường mới `built`, `withDefaults` tự điền, không cần tăng `STORE_VERSION`).
- P3 *(xong 29/11/2026, PR #8)*. C-05 Nối ý (chọn quan hệ → chọn cách nối kèm công thức); câu ghép lưu ở `joined`.
- P4 *(xong 29/11/2026, PR #11, code bởi Codex gpt-6.2-astra)*. R-03 Mức hỗ trợ và khay gợi ý dùng câu đã ráp, tự tick.
- P5. K-01 của đường Chọn cụm (N/3 cụm, khung, ý nối, mức hỗ trợ, thẻ Tiếp theo, "Nói lại, ít gợi ý hơn"); C-03 thành Luyện sâu; lưu mức của cụm; ghi nhận cụm đã học (K-01, ✓ ở C-01, "Học cụm khác" ở Q-02, "N/8 cụm" trên sheet chặng). Chia hai phần:
  - P5a *(xong 29/11/2026, PR #14, code bởi Codex gpt-6.2-sol)*. Lưu mức cụm và cụm đã học; K-01 đường Chọn cụm (khối "Bạn đã dùng", dòng đã học xong N cụm, thẻ Tiếp theo, "Nói lại, ít gợi ý hơn"); C-03 Luyện sâu.
  - P5b *(xong 29/11/2026, PR #15, code bởi Codex gpt-6.2-sol)*. ✓ "Đã học" và "Đã học N/8 cụm" ở C-01, "Học cụm khác" ở Q-02, "N/8 cụm" trên sheet chặng.
- P6 *(xong 30/11/2026, PR #17, code bởi Codex gpt-6.2-sol)*. Học thêm mới: C-06 Mở rộng câu, C-07 Đổi khung, N-03 Bài mẫu từ cụm đã chọn; Ráp câu mở từ Học thêm ở đường Tự nói.
  - C-06 *(xong 30/11/2026, PR #17)*. Mở từ K-01 và Q-02 của đường Chọn cụm khi có câu đã ráp. Lưu bản nháp theo câu hỏi và đếm số lượt hoàn thành ở Q-02.
  - C-07 *(xong 30/11/2026, PR #17)*. Mở từ K-01 và Q-02 khi lượt Chọn cụm gần nhất lưu câu ráp đạt ở khung Dễ và còn khung tương thích cùng chức năng. Lưu khung và câu đang viết theo câu hỏi, đếm lượt khi rời màn ghi nhận.
  - N-03 *(xong 30/11/2026, PR #17)*. Ghép bài offline từ lượt Chọn cụm có câu đã ráp, nghe từng câu hoặc cả bài, điền cụm và đếm lượt ở Q-02. Nút Shadowing bài này chờ S2, Thử nói khi ẩn mẫu chờ S3.
  - Ráp câu ở đường Tự nói *(xong 30/11/2026, PR #17)*. Mở lại C-04 từ K-01 hoặc Q-02 với cụm tương thích trong bản tự nhiên của lượt gần nhất. Lưu câu và đếm lượt ráp ở Q-02.

**Giai đoạn 1c: Học cùng Giọt (§2.8, chốt 01/12/2026; không cần AI, ưu tiên trước N2)**

Hai khoảnh khắc phải làm thật tốt: **"chạm hai lần là có một ý để nói"** và **"nghe một câu hay rồi bật mic nhắc ngay"**. Thử trên chủ đề Quê hương trước.
- Y1. Nội dung thử: chủ đề Quê hương, mỗi câu hỏi một cây chip 2 tầng (câu ý chứa cụm) + 2–3 bài mẫu; kiểu dữ liệu trong `shared/content.ts` + `validateContent`; prompt sinh nội dung trong `docs/prompt-chatgpt-noi-dung.md`, chủ app duyệt. **Xong 01/12/2026** (PR #20, nội dung bởi agy; chủ app còn duyệt chữ).
- Y2. `src/lib/diff.ts` (so câu nhắc với mẫu theo từ, có test) và khối "Nhắc câu" dùng chung: phát câu → mic → tô từ đúng/thiếu → Nghe lại / Chậm hơn. Y2a `diff.ts` **xong 01/12/2026** (PR #21, code bởi Codex gpt-6.2-sol); Y2b khối "Nhắc câu" `src/components/repeat.tsx` + trang dev `/repeat-lab` **xong 02/12/2026** (PR #23, code bởi Codex gpt-6.2-sol). Y3a `src/lib/giot.ts` + `Progress.giot` + `recordRepeat` **xong 02/12/2026** (PR #24, code bởi agy Gemini 4 Neon).
- Y3. Y-01 + Y-02 + Y-03, Thêm ý, Trả lời cả câu hỏi → R-01 với khay từ khoá → K-01; ẩn đường §2.7 trên chủ đề thử. **Xong 02/12/2026** (PR #25, code bởi agy Gemini 4 Neon; hàng từ khoá xuống dòng do phiên chính sửa). Màn Y-01 riêng thêm ở Y4. Đường §2.7 chưa xoá: chủ đề có dữ liệu Giọt hiện thẻ Học cùng Giọt thay thẻ Chọn cụm.
- Y4. Bài mẫu: chọn bài, nghe rồi nhắc từng câu, lưu lượt nhắc mẫu (giữ chuỗi, không tick chặng), lịch sử ba loại ở Q-02. **Xong 02/12/2026** (PR #26, code bởi Sonnet `coder`): Y-01 hai lựa chọn (chưa có "Kể cho Giọt", cần AI), danh sách bài mẫu, nhắc từng câu, tổng kết, `sampleScore`; "Nhắc theo mẫu" chỉ đếm lượt nhắc bài mẫu.
- Y5. Nội dung Giọt cho 5 chủ đề còn lại: Y5a Giáo dục, Công việc, Sức khoẻ (PR #28) và Y5b Công nghệ, Môi trường (PR #29); từ đây cả 24 câu đều dùng Học cùng Giọt, thẻ Chọn cụm không còn hiện. Nội dung bởi Sonnet `coder`, phiên chính sửa chữ sau khi đọc. **Xong 02/12/2026.**
- Y6. Xoá đường Chọn cụm (§2.7) và Ráp câu: Y6a màn và luồng (PR #30), Y6b logic, `uses.json`, `patterns.json`, trường đã lưu `built`/`joined`/`phraseLevels`/`learned`/`picked` (`STORE_VERSION` 5, lượt nói cũ giữ nguyên). Code bởi Sonnet `coder`. **Xong 02/12/2026.**
- Sau Y1–Y5 (bỏ bước thử với người thật theo chủ app, 02/12/2026): shadowing bám giọng (S2), nhớ lại theo từ khoá (S3), đổi thành câu của mình, Kể cho Giọt bằng AI.

**Giai đoạn 2: kết quả và Học thêm**
- K1. Màn kết quả đầy đủ: nghe lại có vị trí đang nghe, transcript, bản tự nhiên + góp ý chính, bản nâng cấp gập, chạm cụm → nghĩa, ví dụ, lưu sổ tay. **Xong một phần:** transcript, bản tự nhiên + góp ý chính, chạm cụm để lưu; chưa có nghe lại (chờ N4).
- K2. Học thêm: Nói lại có mục tiêu (so với lần trước), Luyện kỹ cụm ưu tiên cụm vừa bí (tám dạng hiện có, gồm ghép câu), Câu mẫu từ ý đã ghi (N-02; không AI thì khung câu). **Xong một phần:** Nói lại có mục tiêu, Luyện kỹ cụm ưu tiên cụm vừa bí; chưa có N-02.
- K3. Trôi chảy, Sửa lỗi dạng so sánh, band ước lượng 4 tiêu chí (§6). **Chưa làm** (Từ vựng, Ngữ pháp cần AI).

**Giai đoạn 3: shadowing và học thuộc (đều là Học thêm)**
- S1. Bài học thuộc: dữ liệu, `splitScript`, `fadeSentence`, giọng cố định; mở từ bản sửa ở K-01, câu mẫu từ ý đã ghi và bài mẫu chủ đề. Test bằng bài mẫu chuẩn. **Chưa làm.**
- S2. Shadowing (bước 1), cuối lượt có Xong / Thử nói khi ẩn mẫu. **Chưa làm.**
- S3. Thử nói khi ẩn mẫu và tự kiểm tra (bước 6), lưu từng đoạn, thẻ ôn "bài thuộc", câu hỏi dùng lại cụm. **Chưa làm.**
- S4. Sửa đoạn quên (bước 2–5 cho đúng đoạn thiếu) và Học từng bước. **Chưa làm.**

**Giai đoạn 4: phần còn lại của web tham khảo**
- W1. AI hỗ trợ (đều là Học thêm, sau lượt nói): câu mẫu 4 kiểu, chạm chọn cụm để dịch và lưu, luyện phát âm cụm và ô luyện tự do, từ vựng chủ đề. **Chưa làm** (cần AI).
- W2. Thi thử một Part và câu yếu nhất. **Chưa làm.**
- W3. Bài mẫu theo band và cụm hay theo band (bảng vàng bản đầu). **Chưa làm.**

**Giai đoạn 5: AI trực tiếp**
- AI1. Gợi ý theo ngữ cảnh bằng AI (§3). **Chưa làm** (cần AI).
- AI2. Hội thoại trực tiếp với AI (§7). **Chưa làm** (cần AI).
- AI3. Bảng vàng cộng đồng (cần đăng nhập, lưu trữ trên server, đổi chính sách quyền riêng tư). **Chưa làm** (cần đăng nhập, server).

## 10. Bảo đảm làm ra đúng như thiết kế

1. **Hợp đồng màn hình** (`docs/speaking/man-hinh.md`): mỗi màn một mã (vd. `R-02`), gồm việc chính, phần bắt buộc có, các trạng thái, bố cục theo từng lớp chiều rộng, tiêu chí nghiệm thu, và bảng truy vết từ từng ý trong bản mô tả của chủ app tới mã màn.
2. **Bản thiết kế** dùng đúng các mã màn đó (canvas và `docs/design/speaking/`). Làm đúng thứ bậc, vị trí và chữ của các phần tử; không cần giống từng pixel; màu và font lấy token thật.
3. **Ví dụ chuẩn thành test:** ví dụ ở §3 và §4 là test `node --test` cho `hints.ts`, `script.ts`, `diff.ts`; E7 cho `extras.ts`. Kết quả phải ra đúng chữ như trong bản mô tả.
4. **Phòng trưng bày màn hình:** route chỉ có khi phát triển (như `motion-lab`), hiện mọi màn và mọi trạng thái bằng dữ liệu mẫu, không cần AI hay micro.
5. **Kiểm tra kích thước tự động:** script Playwright mở từng màn trong phòng trưng bày ở các kích thước §5, báo lỗi khi tràn ngang, khi hành động chính nằm ngoài màn hình, khi chỗ chạm nhỏ hơn 48px; lưu ảnh để so với bản thiết kế.
6. **Độ dài lượt học:** script đi trọn từng đường trong phòng trưng bày và đếm số màn tới K-01 (Nói ngay 3, Ghi ý trước 4, Chọn cụm 7 từ P1–P5 (5 trước đó); Part 2 thêm 1 ở Nói ngay và ở Chọn cụm). Vượt số đó là lỗi.
7. **Thử với người thật** (miễn phí) sau G1–G4: 3–5 bạn A2–B1, hai nhiệm vụ "Trả lời ngay một câu" và "Học một cụm rồi dùng nó để trả lời". Đo: bao lâu thì bắt đầu nói, còn nhớ cụm đã chọn không, tới K-01 có tự nhận ra là đã xong không, có ai tự mở Học thêm không. Ghi kết quả vào `docs/speaking/thu-nghiem.md`.
8. **Xong một việc khi:** typecheck, lint, test qua; tiêu chí nghiệm thu của màn đã tick đủ; ảnh ở 375×812 và 1280×800 khớp bản thiết kế; phần ghi âm đã thử trên iPhone và Android thật.

## 11. Câu hỏi còn mở (hỏi chủ app khi tới bước đó)

1. Hiện điểm bằng số như web tham khảo, hay chỉ hiện mức bằng chữ? Mặc định: số, kèm chữ "ước lượng".
2. Chấm phát âm thật bằng dịch vụ có phí: làm khi nào, ngân sách bao nhiêu?
3. Bảng vàng cộng đồng: đồng ý đổi luật "server không lưu câu trả lời" thành "chỉ lưu khi người học tự chọn chia sẻ"?
4. Tên tiếng Việt cho 4 kiểu câu mẫu (đang tạm: Chuẩn · Quả quyết · Thoải mái · Sát câu bạn).
5. Thi thử có thành một chặng trên bản đồ hành trình không?
6. Giọng đọc cho shadowing: giọng có sẵn của máy (miễn phí, khác nhau giữa các máy) hay file âm thanh tạo sẵn (giống nhau mọi máy, tốn tiền)?
7. Mở iPad (`supportsTablet: true`) ngay từ bản đầu, hay để sau khi ra mắt điện thoại?
8. *(Hết hiệu lực 01/12/2026: đường Chọn cụm học kỹ được thay bằng §2.8.)*
9. *(Hết hiệu lực 01/12/2026, cùng lý do.)*
10. Học cùng Giọt: có đánh dấu chặng là "đã luyện" (khác "đã xong") khi chỉ có lượt nhắc mẫu không? Mặc định: không, chỉ giữ chuỗi ngày học.
