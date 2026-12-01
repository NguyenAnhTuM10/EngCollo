# Prompt debate với Astra: chốt phần học sâu collocation + pattern

> Dùng: gửi nguyên khối dưới đây cho Codex (gpt-6.2-astra), chế độ chỉ đọc. Trước khi gửi, điền mục "Ghi chú chạy thử của chủ app". Astra trả lời xong thì Opus phản biện lại, tối đa 2–3 vòng; chủ app là người chốt.

---

Bạn là reviewer sản phẩm và sư phạm cho app EngCollo (Expo/React Native, luyện IELTS Speaking cho người Việt trình độ A2–B1, mục tiêu band 6.5–7). Đây là một **cuộc tranh luận**, không phải review lấy lệ. Hãy phản biện thật, nhưng đề xuất nào cũng phải có lý do và phải làm được với các ràng buộc bên dưới. Chỉ đọc repo, **không sửa file, không commit**.

## Mục tiêu

Chủ app muốn **chốt thiết kế phần học sâu collocation + pattern**, tức đường "Chọn cụm" học kỹ và các phần Học thêm đi theo nó, trước khi làm tiếp (bố cục màn rộng N2, shadowing S1–S4). Cần trả lời: giữ, sửa hay bỏ từng phần, và vì sao.

## Đọc trước (theo thứ tự)

0. `docs/design/speaking/project/LearningFlow.dc.html`: sơ đồ luồng học, các nhãn D1–D6 trên sơ đồ khớp với các câu tranh luận bên dưới.
1. `SPEAKING.md` §0, §1, §2 (nhất là §2.7) và §11 câu 8–9.
2. `docs/speaking/man-hinh.md`: C-01, C-02, C-03, C-04, C-05, C-06, C-07, R-03, K-01 (đoạn đường Chọn cụm), N-03.
3. `docs/nghien-cuu-luyen-collocation.md` (nghiên cứu mà thiết kế đang dựa vào).
4. Code: `src/lib/sentence.ts`, `src/lib/drill.ts`, `src/lib/chunks-result.ts`, `src/lib/expand-sentence.ts`, `src/lib/reframe.ts`, `src/components/build.tsx`, `src/components/connect.tsx`, `src/app/lesson/[id].tsx` (`CHUNK_STEPS`).
5. Dữ liệu: `content/patterns.json` (25 khung), `content/uses.json` (176 mục cụm × câu hỏi), phần `bank` trong `content/ielts.json`.

## Thiết kế hiện tại (tóm tắt, đã build và đã gộp vào main)

- Đường chính: C-01 chọn 1–3 cụm → C-02 Hiểu cụm (4 dạng tiếp nhận × mỗi cụm: intro, meaning, listen, chunk; câu sai quay lại một lần) → C-04 Ráp câu (mỗi cụm chọn khung Dễ/Vừa/Khó, ráp bằng thẻ từ hoặc gõ, kiểm tra cơ bản offline) → C-05 Nối ý (chọn quan hệ, rồi chọn từ nối kèm công thức; app tự ghép câu, sửa được) → (Part 2: thẻ đề) → R-03 mức hỗ trợ + R-01 ghi âm → K-01 kết quả. Tổng 7 màn, khoảng 8–10 phút.
- Học thêm sau lượt nói: C-03 Luyện sâu (match, gap, order, write + ghép câu), C-06 Mở rộng câu (because → although), C-07 Đổi khung, N-03 Bài mẫu từ cụm của bạn.
- Mức cụm 1–5 giảm dần hỗ trợ, không bao giờ tụt mức; mức 4–5 thì bỏ qua C-04.

## Ràng buộc không được phá

- Ý của người học trước, không học thuộc câu mẫu. **Trước lượt nói không có bài mẫu hay câu mẫu**; khung câu không phải câu mẫu.
- Một lượt học là một lượt nói, xong ở K-01. Thêm màn trước K-01 phải hỏi chủ app. Tính năng mới mặc định vào Học thêm.
- Tự chủ của người học: chọn chứ không ép; nhẹ nhàng, không phạt, không trừ điểm.
- Mọi thứ chạy được không cần AI (chưa có API key); ngân sách rất nhỏ.
- Màn điện thoại 375×812 không cuộn trang; mọi chỗ chạm ≥ 48px.

## Ghi chú chạy thử của chủ app

<!-- Chủ app điền: chỗ nào thấy dài, rối, chán, thừa, thiếu, hoặc thích -->
- …

## Câu hỏi tranh luận

Với mỗi câu, chọn một lập trường rõ (**giữ / sửa / bỏ / gộp**):

1. **Độ dài đường chính.** 7 màn, 8–10 phút cho một câu Part 1 có quá dài với người A2–B1 không? Có nên có Học kỹ / Học nhanh ở C-01 (§11 câu 8), hay để mức cụm tự rút ngắn đường đi?
2. **C-02 Hiểu cụm.** 3 cụm × 4 dạng = 12 bài, cộng bài làm lại. Bốn dạng này có thừa nhau không (meaning với chunk, listen với intro)? Số tối thiểu đủ để sang được bước ráp câu là bao nhiêu?
3. **C-04 Ráp câu.** Bắt người yếu chọn giữa 2–3 khung Dễ/Vừa/Khó là giúp hay gây quá tải? Thẻ từ có biến bài thành giải đố thứ tự mà không phải tạo câu thật không? "Kiểm tra cơ bản" (đúng cụm + đúng phần cố định của khung) đã đủ chưa?
4. **C-05 Nối ý.** Có đáng là một màn riêng trên đường chính không, hay nên chuyển sang Học thêm hoặc gộp vào C-06? Câu ghép máy tạo đôi khi gượng (vd. "Although X, because of Y, Z"): xử lý thế nào khi không có AI?
5. **Chia ranh giới giữa đường chính và Học thêm.** C-03 (gap/order/write), C-04, C-06, C-07 có chồng việc nhau không? Có phần nào người học sẽ không bao giờ mở không? Có thứ gì đang ở Học thêm mà nên lên đường chính, hoặc ngược lại?
6. **Mức cụm 1–5.** Luật lên mức ("đã ráp câu và nói ra cụm trong lượt nói", không bao giờ tụt) có hợp lý không? Có cần ôn cách quãng (đang có Leitner cho thẻ ôn) nối với mức này không?
7. **Nội dung.** 25 khung có đủ và đúng chức năng cho Part 1/3 không? Cách ghép cụm × khung (loại N/V/V-ing) có sinh câu thiếu tự nhiên không? Nêu ví dụ cụ thể lấy từ `uses.json` / `patterns.json`.
8. **Điều bạn nghĩ đang sai mà danh sách trên không hỏi.**

## Cách trả lời

Với mỗi câu:
- **Lập trường:** giữ / sửa / bỏ / gộp.
- **Lý do:** dẫn file:dòng trong repo, hoặc nghiên cứu (tên tác giả + năm; không chắc thì ghi rõ là không chắc).
- **Đề xuất cụ thể:** màn nào, đổi gì, có thêm hay bớt màn trước K-01 không.
- **Chi phí:** nhỏ / vừa / lớn; có phải đổi dữ liệu đã lưu (`STORE_VERSION`) hoặc nội dung không.
- **Phản biện chính đề xuất của mình:** một lý do mạnh nhất để KHÔNG làm theo nó.

Cuối cùng:
- Bảng **"Quyết định cần chủ app chốt"**, tối đa 6 dòng, xếp theo tác động: quyết định, phương án bạn khuyên, phương án thay thế.
- Viết tiếng Việt, thuật ngữ tiếng Anh giữ nguyên. Ngắn gọn, không mở đầu xã giao.
