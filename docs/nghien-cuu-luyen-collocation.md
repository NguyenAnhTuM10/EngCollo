# Nghiên cứu: luyện collocation theo cơ chế học từ vựng của các app học ngôn ngữ

Ngày 14/11/2026. Đây là cơ sở cho chuỗi "Luyện cụm" (`src/lib/drill.ts`, `src/components/drill.tsx`).

Ký hiệu:
- [n] là nguồn số n ở cuối bài.
- **[CXM]**: chưa xác minh bằng nguồn chính thức.
- **[Suy luận]**: kết luận ghép từ nhiều nguồn.

Ranh giới pháp lý: EngCollo chỉ mượn cơ chế học. Không dùng tên, linh vật, âm thanh, nhãn hay cách diễn đạt của Duolingo (SPEC §10).

## 1. Duolingo giới thiệu từ mới thế nào

- **Mô hình "+1":** từ mới nằm trong câu chỉ gồm từ đã học. Mỗi bài có 5–7 từ mới [1].
- **Gợi ý:** người học chạm vào từ để xem nghĩa. Gợi ý bằng tiếng mẹ đẻ chỉ dùng khi cần [2].
- **Trình tự:** không có trình tự chính thức cho từng từ. Các bài blog cho thấy:
  - cấp đầu thiên về "mã hoá", cấp sau về "truy xuất" [3];
  - dạng bài đi từ dễ đến dạng phải gõ [4];
  - viết: từ đơn → cụm → xếp thẻ từ (word bank) → tự viết [5];
  - nghe: có chữ kèm âm thanh → chỉ còn âm thanh [6];
  - nói có ngay từ bài đầu tiên [7].
- **[Suy luận]** Chuỗi điển hình: gặp trong câu (có gợi ý) → ghép hoặc chọn → nghe rồi chạm → xếp câu bằng thẻ → điền hoặc gõ → nói.

## 2. Các dạng bài và thứ chúng luyện

| Dạng | Luyện gì | Hợp điện thoại vì |
|---|---|---|
| Ghép cặp từ–nghĩa [5][15] | Nhận biết | Chỉ cần chạm |
| Chọn đáp án [2][4] | Nhận biết | 3–4 nút lớn |
| Xếp câu bằng thẻ từ [5][8] | Sản sinh có hỗ trợ (ít truy xuất chủ động hơn gõ) [8] | Không cần bàn phím |
| Nghe rồi chọn, có nút phát chậm [6] | Nhận diện âm | Chạm |
| Gõ, điền, dịch [5] | Nhớ lại, luyện mạnh hơn | Cần bàn phím, nên để sau |
| Nói: nhắc lại, trả lời [7][9] | Sản sinh nói | Micro; có lối thoát khi không nói được |

## 3. Cấu trúc một bài và cách xử lý lỗi

- **Độ dài:** thường khoảng 15 bài tập mỗi bài học [17] **[CXM]**.
- **Mới và ôn:** thỉnh thoảng chèn bài ôn kỹ năng cũ [16]. Mỗi unit có bài luyện cá nhân hoá cho nội dung đến hạn ôn và lỗi riêng [4].
- **Độ khó:** dạng dễ đi trước [4]. Mô hình Birdbrain ước lượng xác suất trả lời đúng để chọn bài vừa sức [14].
- **Lỗi quay lại:**
  - đợi đến cuối bài mới ôn lỗi, để có một chút giãn cách [11];
  - thẻ trả lời sai được hiện và đọc đáp án, rồi quay lại sau trong bài [9][10].
- **Không phạt:** Duolingo có "tim" (mất khi sai) [4]. EngCollo bỏ cơ chế này.

## 4. Ôn về sau

- **Half-life regression:**
  - xác suất nhớ p = 2^(−Δ/h), trong đó Δ là thời gian từ lần ôn trước, h là "chu kỳ bán rã";
  - trả lời đúng làm h dài ra, sai làm h ngắn lại [12][13];
  - sai số dự đoán gần bằng một nửa hệ Leitner. Hoạt động người học tăng 12% trong A/B test [12].
- **Với EngCollo:** cách này cần nhiều dữ liệu. Giữ hộp Leitner (đã có, ở tab Ôn tập) là hợp lý **[Suy luận]**.

## 5. Sư phạm cho collocation

- **Chọn cả cụm là dạng tốt nhất.**
  - Nghiên cứu có người học Việt Nam: chọn cả cụm cho kết quả tốt nhất về nghĩa lẫn cặp động từ–danh từ. Nó tốt hơn dạng chọn riêng động từ hay điền động từ [21][22].
- **Cẩn thận với bài ghép từng phần.**
  - Bài ghép động từ với danh từ tạo ra các cặp sai. Cặp sai có thể đọng lại dù đã được sửa [20].
  - Vì vậy: không in cặp sai thành phương án, và luôn hiện rồi đọc lại cả cụm đúng.
- **Noticing:** tô đậm cụm trong câu ví dụ giúp nhớ hình thức [22].
- **Truy xuất nhiều lần:** tự kiểm tra hiệu quả hơn đọc lại [23]. Truy xuất 5–7 lần trong một buổi tốt hơn 1–3 lần [24] **[CXM]**.
- **Giãn cách:** cho hiệu ứng lớn với collocation [25] (theo tóm tắt).
- **Tiếp nhận trước sản sinh:** biết một từ gồm hình thức, nghĩa và cách dùng, ở cả hai tầng. Tầng sản sinh khó hơn [26].
- **Đối chiếu tiếng Việt:** phân tích đối chiếu kèm dịch hai chiều là cách hiệu quả nhất trong ba cách được so sánh [27].
- **Lỗi của người Việt:**
  - khoảng 40% collocation sai là do chuyển di từ tiếng Việt, nổi bật là lỗi giới từ [28];
  - với MAKE: 42,5% lần dùng không chuẩn [29].

## 6. Áp dụng vào EngCollo (đã làm)

Chuỗi "Luyện cụm" cho 1–3 cụm, mỗi màn hình một việc, nút "Kiểm tra" → "Tiếp tục":

| # | Bài | Luyện | Cơ sở |
|---|---|---|---|
| 1 | Gặp cụm mới: cụm, nghĩa, câu ví dụ có tô đậm cụm, nút nghe | Noticing | [22] |
| 2 | Chọn cụm theo nghĩa tiếng Việt, ngay sau khi gặp | Truy xuất sớm | [23] |
| 3 | Ghép cặp cụm–nghĩa (từ 2 cụm) | Nhận biết, phân biệt | [5][15] |
| 4 | Nghe và chọn cụm, có nút nghe chậm và "Không nghe được lúc này" | Nhận diện âm | [6] |
| 5 | Câu ví dụ khuyết cả cụm, chọn cụm hợp | Hiểu ngữ cảnh, dạng tốt nhất | [21] |
| 6 | Điền từ đi kèm (1–2 cụm), sau đó đọc to cả cụm đúng | Hình thức, đặt muộn | [20] |
| 7 | Xếp câu ví dụ bằng thẻ từ, có 1–2 thẻ nhiễu | Sản sinh có hỗ trợ | [5][8] |
| 8 | Nói hoặc viết câu của chính mình với cụm tự chọn | Sản sinh | [26] |

- Phương án sai luôn là những cụm khác nguyên vẹn, không bao giờ là bản viết sai của cụm đúng.
- Bài làm sai quay lại một lần ở cuối, với thứ tự đáp án mới.
- Sau chuỗi luyện: trả lời câu hỏi IELTS bằng cụm đã luyện (chế độ chọn cụm). Sau đó **ghép hai cụm vào một câu** bằng từ nối do người học chọn, có sẵn từ nối theo trình độ.

**Còn để sau:**
- Câu ví dụ tiếng Việt cho bài xếp câu (dạng dịch).
- Ghi chú đối chiếu tiếng Việt cho từng cụm, ví dụ "đưa ra quyết định → **make** a decision" [27].
- Dùng lại các bài 2, 5, 6, 7 trong tab Ôn tập thay cho tự chấm "Nhớ rồi / Chưa nhớ".

## Nguồn

1. https://blog.duolingo.com/right-level-of-difficulty
2. https://blog.duolingo.com/how-duolingo-teaches-english
3. https://blog.duolingo.com/duolingo-difficult-exercises
4. https://blog.duolingo.com/duolingo-101-how-to-learn-a-language-on-duolingo
5. https://blog.duolingo.com/covering-all-the-bases-duolingos-approach-to-writing-skills
6. https://blog.duolingo.com/covering-all-the-bases-duolingos-approach-to-listening-skills/
7. https://blog.duolingo.com/covering-all-the-bases-duolingos-approach-to-speaking-skills
8. https://blog.duolingo.com/improving-how-duolingo-teaches-chinese-and-other-languages
9. https://blog.duolingo.com/duolingo-flashcards
10. https://blog.duolingo.com/october-2026-update/
11. https://blog.duolingo.com/spaced-repetition-for-learning
12. https://blog.duolingo.com/how-we-learn-how-you-learn
13. Settles & Meeder 2016 (ACL): https://preview.aclanthology.org/landing_page/P16-1174 ; https://github.com/duolingo/halflife-regression
14. https://blog.duolingo.com/learning-how-to-help-you-learn-introducing-birdbrain
15. https://blog.duolingo.com/guide-to-duolingo-practice-hub/
16. https://blog.duolingo.com/review-exercises-help-measure-learner-recall
17. (fan, không chính thức) https://duolingodata.com/dat/idfen69.html
18. https://blog.duolingo.com/how-are-duolingo-courses-evolving
19. (bên thứ ba) https://screensdesign.com/apps/duolingo-language-lessons/
20. Boers et al. 2014: https://uwo.scholaris.ca/handle/20.500.14721/14628
21. Boers, Dang & Strong 2017: https://uwo.scholaris.ca/handle/20.500.14721/14634
22. Szudarski 2017 (tổng quan): https://teslcanadajournal.ca/index.php/tesl/article/download/1280/1115/
23. Karpicke & Roediger 2008: https://pubmed.ncbi.nlm.nih.gov/18276894/
24. Nakata 2017: https://www.cambridge.org/core/journals/studies-in-second-language-acquisition/article/does-repeated-practice-make-perfect-the-effects-of-withinsession-repeated-retrieval-on-second-language-vocabulary-learning/F14BA8A576CD2563D14CEA46E35D842E
25. Macis, Sonbul & Alharbi 2021: https://e-space.mmu.ac.uk/628410
26. Nation, "Knowing a word": https://resolve.cambridge.org/core/books/abs/learning-vocabulary-in-another-language/knowing-a-word/11C16210DBC513BC703EB530D52803C5
27. Laufer & Girsai 2008: https://cris.haifa.ac.il/en/publications/form-focused-instruction-in-second-language-vocabulary-learning-a/
28. Badger & Cao: https://www.degruyterbrill.com/document/doi/10.1515/applirev-2020-0035/html (chỉ đọc được tóm tắt)
29. Nguyen et al. 2022 (ĐH Huế): https://jos.hueuni.edu.vn/index.php/hujos-ssh/article/download/6717/2103/34031

Không mở được toàn văn [20], [21], [24], [25], [28]; kết luận lấy từ tóm tắt và bài tổng quan [22].
