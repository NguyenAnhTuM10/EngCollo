# Prompt ChatGPT để viết nội dung bài học

Ngày 20/11/2026. Dùng khi nhờ ChatGPT viết **nội dung** (cụm từ, câu hỏi, bài mẫu), rồi đưa lại cho Claude gắn vào code.

Các prompt bên dưới bắt ChatGPT trả về đúng hình dạng dữ liệu trong `content/talk.json`, `content/ielts.json` và `content/uses.json` (JSON thuần, không phải TypeScript). Nhờ vậy, khi dán vào gần như không phải sửa. Kiểu dữ liệu và bộ kiểm tra nằm ở `shared/content.ts` (`validateContent`).

## 1. Cách dùng

| Muốn thêm | Dùng | Mỗi lần chạy | Đích |
|---|---|---|---|
| Chủ đề giao tiếp hằng ngày (tab Giao tiếp, dòng sông) | Prompt A | 1 chủ đề (tối đa 2) | `content/talk.json` |
| Chủ đề IELTS (tab IELTS, ngọn núi) | Prompt B | 1 chủ đề | `content/ielts.json` |

Mỗi lần chạy càng ít chủ đề thì ChatGPT càng ít sai. Muốn làm nhiều chủ đề thì chạy nhiều lần.

**Các bước:**
1. Mở một cuộc trò chuyện mới trong ChatGPT. Nên dùng model mạnh nhất bạn có.
2. Chép cả khối prompt (từ dòng đầu đến dòng cuối trong khung).
3. Thay các chỗ `<<...>>`:
   - tên chủ đề bạn muốn;
   - **danh sách cụm hiện có** (mục 4). Nhớ thêm cả các cụm ChatGPT đã viết ở lần trước mà chưa gắn vào app.
4. Đọc qua kết quả. Nếu có câu nghe lạ hay nghĩa tiếng Việt chưa ổn, bảo ChatGPT sửa ngay trong cuộc trò chuyện đó.
5. Dán **toàn bộ** câu trả lời cho Claude (khối ` ```json ` và khối "Ghi chú cho Claude"), kèm một câu như: "Thêm chủ đề này vào talk.json" hoặc "Thêm chủ đề này vào ielts.json".

Muốn làm chủ đề tiếp theo trong cùng cuộc trò chuyện thì gửi:

```text
Làm tiếp chủ đề: <<tên chủ đề>>. Giữ nguyên mọi quy tắc và định dạng ở trên. Các cụm bạn vừa viết cũng tính là "cụm đã có", không được dùng lại.
```

**Claude sẽ làm khi nhận nội dung:**
- dán vào file dữ liệu;
- thêm id bài mới vào `PUBLISHED` trong `tests/content.test.mjs`;
- sửa các con số trong test, SPEC và CLAUDE.md (số chủ đề, số bài);
- thêm câu trả lời mẫu cho tình huống vào `tests/talk.test.mjs`;
- với IELTS: thêm chặng vào bản đồ núi (`CLIMB` trong `src/app/(tabs)/index.tsx`) và đặt chủ đề đúng chỗ trong `content/ielts.json` (mảng đã xếp sẵn theo thứ tự đường đi);
- chạy `npm test` (có `validateContent` kiểm hình dạng và tham chiếu của mọi file JSON), `npm run typecheck`, `npm run lint`, rồi sửa chỗ nào hỏng.

Chỉ thêm bài mới thì **không cần** tăng `CONTENT_VERSION`. Chỉ đổi tên id bài đã phát hành mới cần (xem `src/data/content.ts` và `content/meta.json`). Sửa chính tả một cụm đã phát hành thì ghi cặp cũ → mới vào `changes[…].phrases` trong `content/meta.json` để thẻ ôn và sổ tay của người học đi theo.

### Thêm một chủ đề mới

1. Chạy prompt tương ứng (bảng trên), đọc lại kết quả, dán object vào đúng file trong `content/`:
   - giao tiếp: thêm vào mảng của `content/talk.json`;
   - IELTS: thêm vào mảng của `content/ielts.json` (mảng đã xếp theo thứ tự đường đi; trong `lessons` xếp theo `part`), rồi gộp phần cụm × câu hỏi (Prompt C) vào `content/uses.json`. Mẫu câu mới (nếu có) vào `content/patterns.json`.
2. Thêm id bài mới vào `PUBLISHED` trong `tests/content.test.mjs` (không bao giờ xoá dòng nào).
3. Chạy `npm test`: `validateContent` (`shared/content.ts`) báo đúng chỗ sai, ví dụ "ielts: unit hometown, phrase 'x': kind must be noun or verb". Rồi `npm run typecheck` và `npm run lint`.
4. Chỉ thêm bài mới thì không đổi `content/meta.json`. Đổi tên id bài hoặc sửa chính tả một cụm đã phát hành thì tăng `version` và ghi cặp cũ → mới vào `changes`.

## 2. Prompt A: chủ đề giao tiếp hằng ngày (`talk.json`)

Mỗi chủ đề gồm 6 cụm, chia thành 2 bài, mỗi bài 3 cụm. Bài nào cũng kết thúc bằng một tình huống: một người bạn nói một câu, người học trả lời bằng một cụm vừa học.

````text
Bạn là người viết nội dung cho EngCollo, một app luyện collocation tiếng Anh dành cho người Việt. Trình độ người học: nghe và đọc khoảng A2–B1. Họ học để nói chuyện hằng ngày cho tự nhiên.

NHIỆM VỤ
Viết 1 chủ đề giao tiếp mới: <<TÊN CHỦ ĐỀ, ví dụ: "Thời tiết", "Ở nhà", "Tiền bạc", "Hẹn hò, rủ rê">>.
Kết quả phải là MỘT object JSON đúng kiểu `TalkTopic` dưới đây (kiểu viết bằng TypeScript chỉ để mô tả), để dán thẳng vào mảng trong file `content/talk.json`.

KIỂU DỮ LIỆU (không được thêm hay bớt trường)
```ts
type TalkPhrase = {
  phrase: string;      // cụm tiếng Anh, dạng gốc
  meaning: string;     // nghĩa tiếng Việt
  example: string;     // 1 câu ví dụ tiếng Anh có chứa cụm
  variations: string[]; // đúng 2 cách nói khác, cùng ý
  blank: { word: string; wrong: [string, string]; explain: string }; // bài điền từ đi kèm
};
type TalkLesson = {
  id: string;
  title: string;
  phrases: string[];                     // 3 cụm của bài, ghi đúng y như trường `phrase`
  scene: { vi: string; line: string };   // tình huống kết bài
};
type TalkTopic = { id: string; title: string; icon: string; place: string; phrases: TalkPhrase[]; lessons: TalkLesson[] };
```

APP DÙNG DỮ LIỆU NÀY THẾ NÀO (để bạn hiểu vì sao có các quy tắc)
Mỗi bài luyện 3 cụm qua chuỗi bài tập:
1. gặp cụm (cụm, nghĩa, câu ví dụ);
2. nhìn nghĩa tiếng Việt, chọn cụm đúng;
3. ghép cụm với nghĩa;
4. nghe rồi chọn cụm;
5. câu ví dụ bị khuyết CẢ CỤM, chọn cụm hợp;
6. câu ví dụ bị khuyết MỘT từ đi kèm (`blank.word`), chọn trong 3 từ;
7. xếp lại câu ví dụ từ các thẻ từ (thêm `blank.wrong` làm thẻ nhiễu);
8. tự nói một câu trả lời cho câu `scene.line`.

- Ở bài 2, 4 và 5, phương án sai luôn là CÁC CỤM KHÁC NGUYÊN VẸN của cùng chủ đề. App tự lấy chúng, bạn KHÔNG phải viết. Vì vậy 6 cụm phải khác nghĩa rõ ràng, và 6 nghĩa tiếng Việt không được trùng nhau. Như thế mỗi câu hỏi chỉ có đúng một đáp án.
- Không bao giờ viết phiên bản viết sai của một cụm đúng làm phương án. Người học có thể nhớ nhầm cái sai.

QUY TẮC TỪNG TRƯỜNG

Chủ đề:
- `id`: 1 từ tiếng Anh, chữ thường, a–z, ngắn (4–6 chữ). Không trùng các id đã có: talk, food, shop, move, day, feel, home, edu, work, health, tech, env.
- `title`: tên chủ đề tiếng Việt, 1–4 từ.
- `icon`: tên một icon có thật trong bộ MaterialCommunityIcons (ví dụ "weather-partly-cloudy", "home-outline", "cash"). Không dùng emoji.
- `place`: tên một chặng trên hành trình sông nước ra biển, tiếng Việt, 2–3 từ (các chặng đã có: Nguồn suối, Suối rừng, Làng ven sông, Bến đò, Cánh đồng, Cửa biển). Chọn cảnh có nước, mây, trời, cây; không dùng cảnh sa mạc hay đất vàng.
- `phrases`: ĐÚNG 6 cụm. `lessons`: ĐÚNG 2 bài, mỗi bài ĐÚNG 3 cụm. Mỗi cụm xuất hiện trong đúng 1 bài. Thứ tự trong `phrases` của chủ đề = thứ tự gặp trong các bài.

Từng cụm (`phrase`):
- Là collocation người bản ngữ nói hằng ngày, đúng chủ đề, ở mức A2–B1: động từ + danh từ (take a break), động từ + giới từ (look forward to), cụm giới từ (on foot), tính từ + danh từ (a good deal).
- KHÔNG dùng thành ngữ cũ, nghe như sách (raining cats and dogs, over the moon, once in a blue moon, a piece of cake, hit the books, under the weather, break a leg). KHÔNG dùng tiếng lóng thô hay từ quá Mỹ hoặc quá Anh.
- Viết chữ thường, dạng gốc: động từ nguyên mẫu, không chia thì, không có dấu chấm.
- Chỗ cần điền người hay vật thì viết bằng các từ giữ chỗ `someone`, `something`, `one's`: "give someone a lift", "try something on", "change one's mind".
- Nên có ít nhất 2 cụm thuộc nhóm người Việt hay dùng sai: make/do/take/have, giới từ in/on/at/for, miss/lose, say/tell…
- KHÔNG trùng hoặc gần trùng bất kỳ cụm nào trong DANH SÁCH CỤM ĐÃ CÓ cuối prompt, kể cả biến thể (đã có "keep in touch" thì không thêm "stay in touch").

`meaning`:
- Tiếng Việt tự nhiên, ngắn: 2–8 từ, chữ thường, không có dấu chấm cuối.
- Viết như người Việt nói, không dịch word-by-word. Có thể thêm ngữ cảnh trong ngoặc: "xin thanh toán (ở quán ăn)".

`example`:
- MỘT câu nói tiếng Anh, ngắn (5–10 từ), kết thúc bằng dấu . ? hoặc !
- Văn nói tự nhiên, có thể có I'm, don't, let's. Không viết văn trang trọng.
- PHẢI chứa cụm, theo cách app nhận ra:
  - các từ của cụm xuất hiện đúng thứ tự;
  - động từ được chia (catch → caught, make → making, try → tried);
  - giữa các từ của cụm được chèn tối đa 2 từ nhỏ ("learn from their mistakes");
  - từ giữ chỗ được thay bằng từ thật ("give me a lift", "try this jacket on", "changed my mind").
- Giữ nguyên các từ nhỏ của cụm (a, the, in, on, at, to, for, with…) và dạng số ít/số nhiều của danh từ. Ví dụ: cụm "make a reservation" thì câu phải có "a reservation", không đổi thành "the reservation".
- Nếu cụm bắt đầu bằng động từ bất quy tắc NGOÀI danh sách sau thì viết câu ở thì hiện tại, -ing hoặc "let's / can / will", không dùng quá khứ bất quy tắc. Danh sách: make, take, get, give, go, do, have, keep, catch, feel, spend, buy, pay, lose, meet, break, find, come, run, tell, say, hold, grow. (Ví dụ "eat out": viết "We usually eat out…", không viết "We ate out…".)
- Bối cảnh gần với người Việt: Hà Nội, Đà Nẵng, Sài Gòn, Tết, xe máy, Grab, quán cà phê, phở, bánh mì, đi học, đi làm văn phòng. Tên riêng viết KHÔNG dấu (Da Nang, Ms Lan), vì app đọc to bằng giọng tiếng Anh.
- Dùng chính tả Anh-Anh (practise, colour, favourite, neighbour).

`variations`:
- ĐÚNG 2 câu tiếng Anh, cùng ý với `example` nhưng KHÔNG dùng cụm đó.
- Đó là các cách nói đơn giản hơn hoặc khác đi mà người học có thể đã biết, giúp họ hiểu nghĩa.

`blank` (bài điền một từ đi kèm):
- `word`: MỘT từ của cụm, viết y như trong `example` (cụm "make a mistake", câu "I made a mistake…" thì `word` là "made"). Từ này chỉ được xuất hiện MỘT lần trong câu ví dụ. Nên chọn từ người Việt dễ dùng sai (động từ đi kèm hoặc giới từ).
- `wrong`: ĐÚNG 2 từ đơn, là lỗi người Việt hay mắc ("do" thay cho "make", "lose" thay cho "miss", "in" thay cho "on").
  - Phải là từ tiếng Anh có thật, cùng loại từ với `word`. Không bịa cách viết sai.
  - Khác `word`, khác nhau, và KHÔNG có trong câu ví dụ.
  - Ghép vào chỗ trống phải thành cụm SAI. Không được ra một cụm đúng khác: với "take a break" thì không dùng "have", vì "have a break" cũng đúng.
- `explain`: tiếng Việt, 1 câu ngắn, dạng "<cụm>: <ghi chú>." Có thể nêu lỗi hay gặp, ví dụ: 'make a mistake (quá khứ: made), không nói "do a mistake".'

Bài (`lessons`):
- `id`: `<id chủ đề>-1` và `<id chủ đề>-2`.
- `title`: tên bài tiếng Việt, 2–4 từ, nói rõ tình huống ("Rủ đi ăn", "Ở quán").
- 3 cụm của một bài hợp với cùng một tình huống, nhưng khác nghĩa nhau.
- `scene.vi`: 1 câu tiếng Việt kể ai nói, ở đâu, chuyện gì ("Đồng nghiệp hỏi bạn tối nay ăn gì.").
- `scene.line`: câu người đó nói, tiếng Anh, 4–10 từ, giọng bạn bè hoặc đồng nghiệp. Câu này phải để người học trả lời TỰ NHIÊN bằng ít nhất 1 trong 3 cụm của bài (tốt nhất là 2–3 cụm đều dùng được).

ĐỊNH DẠNG ĐẦU RA (bắt buộc)
1. Một khối ```json chỉ chứa một object JSON `{ "id": ..., ... }`. Không có chú thích hay chữ giải thích.
   - JSON hợp lệ: tên trường và chuỗi dùng nháy kép "...", KHÔNG có dấu phẩy ở phần tử cuối, thụt lề 2 dấu cách.
   - Dấu nháy đơn trong tiếng Anh (I'm, don't, one's) viết nháy thẳng ' ngay trong chuỗi; không dùng nháy cong ’ “.
2. Sau đó một khối ```text có tiêu đề "Ghi chú cho Claude", gồm:
   - id hai bài;
   - với mỗi bài, 1 câu trả lời mẫu cho `scene.line`: ít nhất 4 từ, có dùng một cụm của bài. Ví dụ: `food-1: Let's grab a bite near the office.`;
   - chỗ nào bạn còn phân vân (nếu có).
Không viết gì khác ngoài 2 khối này.

VÍ DỤ ĐÚNG ĐỊNH DẠNG (chủ đề "Ăn uống" đang có trong app, KHÔNG được chép lại cụm của nó)
```json
{
  "id": "food",
  "title": "Ăn uống",
  "icon": "silverware-fork-knife",
  "place": "Suối rừng",
  "phrases": [
    {
      "phrase": "grab a bite",
      "meaning": "ăn vội chút gì đó",
      "example": "Let's grab a bite before the movie.",
      "variations": [
        "Let's get something quick to eat before the movie.",
        "Let's have a snack before the movie."
      ],
      "blank": {
        "word": "grab",
        "wrong": [
          "catch",
          "hold"
        ],
        "explain": "grab a bite: ăn nhanh chút gì."
      }
    },
    {
      "phrase": "eat out",
      "meaning": "ăn ở ngoài, đi ăn nhà hàng",
      "example": "We usually eat out on Friday nights.",
      "variations": [
        "We usually go to a restaurant on Friday nights.",
        "We don't cook on Friday nights."
      ],
      "blank": {
        "word": "out",
        "wrong": [
          "away",
          "off"
        ],
        "explain": "eat out: ăn ở ngoài, không nấu ở nhà."
      }
    },
    {
      "phrase": "make a reservation",
      "meaning": "đặt bàn, đặt chỗ trước",
      "example": "I'll make a reservation for four people.",
      "variations": [
        "I'll book a table for four.",
        "I'll reserve a table for four people."
      ],
      "blank": {
        "word": "make",
        "wrong": [
          "do",
          "take"
        ],
        "explain": "make a reservation: đặt chỗ (dùng \"make\")."
      }
    },
    {
      "phrase": "ask for the bill",
      "meaning": "xin thanh toán (ở quán ăn)",
      "example": "Can we ask for the bill, please?",
      "variations": [
        "Could we have the bill, please?",
        "Can we pay now, please?"
      ],
      "blank": {
        "word": "for",
        "wrong": [
          "about",
          "to"
        ],
        "explain": "ask for something: xin, yêu cầu cái gì."
      }
    },
    {
      "phrase": "have a sweet tooth",
      "meaning": "rất thích đồ ngọt",
      "example": "My little sister has a sweet tooth.",
      "variations": [
        "My little sister loves sweets.",
        "My little sister can never say no to cake."
      ],
      "blank": {
        "word": "sweet",
        "wrong": [
          "sugar",
          "candy"
        ],
        "explain": "have a sweet tooth: hảo ngọt."
      }
    },
    {
      "phrase": "skip breakfast",
      "meaning": "bỏ bữa sáng",
      "example": "I often skip breakfast when I'm in a hurry.",
      "variations": [
        "I often don't eat breakfast when I'm busy.",
        "I sometimes go to work without breakfast."
      ],
      "blank": {
        "word": "skip",
        "wrong": [
          "jump",
          "pass"
        ],
        "explain": "skip a meal: bỏ một bữa ăn."
      }
    }
  ],
  "lessons": [
    {
      "id": "food-1",
      "title": "Rủ đi ăn",
      "phrases": [
        "grab a bite",
        "eat out",
        "make a reservation"
      ],
      "scene": {
        "vi": "Đồng nghiệp hỏi bạn tối nay ăn gì.",
        "line": "I'm so hungry. Any plans for dinner?"
      }
    },
    {
      "id": "food-2",
      "title": "Ở quán",
      "phrases": [
        "ask for the bill",
        "have a sweet tooth",
        "skip breakfast"
      ],
      "scene": {
        "vi": "Bạn và bạn thân vừa ăn xong, bạn ấy hỏi có gọi tráng miệng không.",
        "line": "That was delicious! Shall we get dessert?"
      }
    }
  ]
}
```

TỰ KIỂM TRA TRƯỚC KHI TRẢ LỜI
Làm lần lượt từng mục với từng cụm. Mục nào sai thì sửa rồi mới trả lời.
1. Có đúng 6 cụm, 2 bài × 3 cụm, mỗi cụm nằm trong đúng 1 bài. Tên trong `lessons[].phrases` giống hệt trường `phrase`.
2. Không cụm nào trùng hoặc gần trùng DANH SÁCH CỤM ĐÃ CÓ.
3. Mỗi cụm là collocation người bản ngữ thật sự hay nói hôm nay. Không có thành ngữ cũ, không có cụm bịa.
4. 6 nghĩa tiếng Việt khác nhau, ngắn (≤ 8 từ), tự nhiên. Không có 2 cụm nào gần nghĩa đến mức người học chọn nhầm.
5. `example` dài 5–10 từ, có đủ các từ của cụm theo đúng thứ tự, giữ nguyên các từ nhỏ của cụm. Nếu là động từ bất quy tắc ngoài danh sách thì không dùng quá khứ.
6. `blank.word` có trong `example`, viết y hệt và chỉ xuất hiện 1 lần.
7. `blank.wrong` gồm 2 từ đơn có thật, khác `word`, khác nhau, không có trong `example`. Ghép vào thì thành cụm SAI.
8. `variations` có đúng 2 câu, cùng ý và không chứa cụm.
9. Câu `scene.line` trả lời tự nhiên được bằng ít nhất 1 cụm của bài. Câu trả lời mẫu trong ghi chú có dùng cụm và dài ≥ 4 từ.
10. Tiếng Anh trong mọi trường không có dấu tiếng Việt và không có emoji. Chính tả Anh-Anh. Nháy thẳng.
11. Object là JSON hợp lệ: nháy kép, không dấu phẩy thừa, đúng tên trường, không thừa trường.

DANH SÁCH CỤM ĐÃ CÓ (không được dùng lại)
<<DÁN DANH SÁCH CỤM HIỆN CÓ Ở ĐÂY: cả cụm Giao tiếp lẫn IELTS>>
````

## 3. Prompt B: chủ đề IELTS (`ielts.json`)

Mỗi chủ đề IELTS gồm:
- một ngân hàng 7–8 cụm;
- 3 câu hỏi: Part 1 và Part 3, tổng cộng 3 câu;
- 1 cue card Part 2.

Mỗi câu hỏi có 2 bài mẫu:
- `simple` khoảng band 5.5;
- `strong` khoảng band 7.0.

````text
Bạn là người viết nội dung cho EngCollo, một app luyện IELTS Speaking dành cho người Việt. Trình độ hiện tại: nghe và đọc khoảng A2–B1. Mục tiêu: band 6.5–7.
Nguyên tắc cốt lõi của app: người học nói ý CỦA CHÍNH HỌ, không học thuộc bài mẫu. Ngân hàng cụm là kho gợi ý để nâng cấp ý họ đã nói. Bài mẫu chỉ để tham khảo.

NHIỆM VỤ
Viết 1 chủ đề IELTS mới: <<TÊN CHỦ ĐỀ, ví dụ: "Du lịch và giao thông", "Lễ hội và văn hoá", "Con người và các mối quan hệ">>.
Kết quả là MỘT object JSON kiểu `Unit` (kiểu viết bằng TypeScript chỉ để mô tả), để dán vào mảng trong `content/ielts.json`. Cue card Part 2 là một phần tử của `lessons`, đứng giữa các câu Part 1 và Part 3 (mảng `lessons` xếp theo `part` tăng dần).

KIỂU DỮ LIỆU (không được thêm hay bớt trường)
```ts
type BankPhrase = {
  phrase: string;
  kind: 'noun' | 'verb';  // cụm danh từ hay cụm động từ (xem luật `kind` bên dưới)
  ing?: string;           // chỉ cụm động từ: cả cụm ở dạng V-ing
  meaning: string;
  example: string;
  variations: string[];   // đúng 2
  triggers: string[];     // từ/cụm thường, chữ thường
  blank: { word: string; wrong: [string, string]; explain: string };
};
type Builder = { a: string; b: string; connector: string; hint: string; combined: string };
type Lesson = {
  id: string;
  part: 1 | 2 | 3;
  bullets?: string[];     // CHỈ Part 2: các ý "You should say"
  question: string;
  questionVi: string;
  hints: string[];        // 3 gợi ý ý tưởng bằng tiếng Việt
  starter: string;
  focus: string[];        // 3–4 cụm trong ngân hàng hợp với câu hỏi này
  sample: { simple: string; strong: string };
  builder: Builder;
};
type Unit = { id: string; title: string; emoji: string; phrases: BankPhrase[]; lessons: Lesson[] };
```

APP DÙNG DỮ LIỆU NÀY THẾ NÀO
Mỗi câu hỏi, người học chọn 1 trong 2 cách học:
- (a) tự nói, rồi app rút cụm từ chính ý họ. Khi không có AI, app dò các từ trong `triggers` để biết người học vừa nói ý nào, rồi gợi ý cụm nâng cấp ý đó.
- (b) chọn 1–3 cụm trong ngân hàng, luyện qua chuỗi bài tập, rồi trả lời.

Chuỗi bài tập: nhìn nghĩa chọn cụm → ghép cụm với nghĩa → nghe chọn cụm → câu ví dụ khuyết cả cụm → điền `blank.word` → xếp câu ví dụ từ thẻ từ → tự đặt câu.
- Phương án sai ở các bài chọn cụm là CÁC CỤM KHÁC NGUYÊN VẸN trong ngân hàng. App tự lấy, bạn KHÔNG viết. Vì vậy các cụm phải khác nghĩa rõ ràng, nghĩa tiếng Việt không trùng nhau.
- Sau khi trả lời, app cho ghép 2 câu (`builder.a` và `builder.b`) bằng một từ nối.
- Không có AI thì app hiện `sample.simple` (band thấp) hoặc `sample.strong` (band 6.0 trở lên), ghi rõ là "bài mẫu".

QUY TẮC

Chủ đề:
- `id`: 1 từ tiếng Anh, chữ thường (ví dụ 'travel', 'culture', 'people'). Không trùng: hometown, education, work, health, technology, environment, talk, food, shop, move, day, feel.
- `title`: tiếng Việt, 1–4 từ. `emoji`: 1 emoji hợp chủ đề (chỉ ở trường này).

Ngân hàng `phrases`: 7–8 cụm.
- Collocation nói tự nhiên, hợp IELTS Speaking band 6.5–7, gắn chặt với chủ đề. Ví dụ đúng tầm: "a close-knit community", "the cost of living", "strike a balance", "have a huge impact on".
- Phải là cụm người bản ngữ có học vẫn dùng khi NÓI. Không dùng từ học thuật hiếm. Không dùng thành ngữ cũ, cliché giám khảo chán nghe: "every cloud has a silver lining", "once in a blue moon", "a piece of cake", "in a nutshell", "last but not least", "raining cats and dogs".
- Trộn nhiều dạng: tính từ + danh từ, động từ + danh từ, cụm có giới từ. Có cụm cho cả câu Part 1 (đời sống cá nhân) lẫn Part 3 (xã hội, so sánh, nguyên nhân, giải pháp).
- `phrase`: chữ thường, dạng gốc, không có dấu chấm. Chỗ trống dùng `someone`, `something`, `one's` (hoặc `my` nếu cụm thường nói về bản thân, ví dụ "pursue my passion").
- `meaning`: tiếng Việt tự nhiên, 2–8 từ, chữ thường, không có dấu chấm cuối.
- `example`: 1 câu nói, 6–12 từ, có chứa cụm theo cách app nhận ra:
  - các từ của cụm đúng thứ tự;
  - động từ được chia;
  - giữa các từ được chèn tối đa 2 từ nhỏ;
  - từ giữ chỗ được thay bằng từ thật;
  - giữ nguyên các từ nhỏ (a, the, of, to, in, on, for…) và số ít/số nhiều của danh từ.
- Động từ bất quy tắc ngoài danh sách (make, take, get, give, go, do, have, keep, catch, feel, spend, buy, pay, lose, meet, break, find, come, run, tell, say, hold, grow) thì không dùng ở quá khứ trong `example`.
- `variations`: đúng 2 câu cùng ý nhưng không dùng cụm, bằng từ đơn giản hơn.
- `kind`: `'noun'` khi cụm đứng được ở chỗ của một danh từ (a fast pace of life, job prospects, the cost of living); `'verb'` khi cụm bắt đầu bằng động từ, kể cả *be* (go hand in hand, put something into practice, be famous for).
- `ing`: chỉ cụm `'verb'`: cả cụm ở dạng V-ing, giữ nguyên từ giữ chỗ (go hand in hand → going hand in hand; put something into practice → putting something into practice; be famous for → being famous for). Cụm `'noun'` không có trường này.
- `triggers`: 5–10 từ hoặc cụm ngắn, CHỮ THƯỜNG, không dấu câu. Đó là những từ đơn giản mà một người học B1 hay nói khi muốn diễn đạt ý của cụm. Ví dụ cụm "the cost of living" có triggers ['expensive', 'cost', 'rent', 'price', 'prices', 'cheap']. Ghi cả số ít lẫn số nhiều nếu cần.
- `blank`:
  - `word`: một từ của cụm, viết y như trong `example`, chỉ xuất hiện 1 lần trong câu.
  - `wrong`: 2 từ đơn có thật. Đó là lỗi người Việt hay mắc: sai động từ đi kèm, sai giới từ, sai dạng từ (pollution → pollute), từ gần nghĩa nhưng không đi với nhau (pace → speed). Không bịa cách viết sai. Không có trong câu ví dụ. Ghép vào phải thành cụm SAI.
  - `explain`: tiếng Việt, 1 câu ngắn, dạng "<cụm>: <ghi chú>."

Câu hỏi `lessons` (3 câu thường, KHÔNG gồm Part 2):
- Gồm 1–2 câu Part 1 và 1–2 câu Part 3, tổng 3 câu.
  - Part 1: hỏi về bản thân, thói quen, sở thích, dễ trả lời.
  - Part 3: câu hỏi chung về xã hội: vì sao, so sánh, nên hay không nên, tương lai.
- Tự viết câu hỏi theo phong cách đề thi. KHÔNG chép nguyên văn câu trong bộ đề đã xuất bản (có bản quyền).
- `id`: `<tiền tố>-1`, `<tiền tố>-2`, `<tiền tố>-3`. Tiền tố là chữ thường a–z, 2–6 chữ, rút từ id chủ đề (ví dụ 'travel' → 'trav'). Không trùng tiền tố đã có: home, edu, work, health, tech, env, talk, food, shop, move, day, feel.
- `questionVi`: dịch câu hỏi sang tiếng Việt tự nhiên.
- `hints`: đúng 3 gợi ý ý tưởng, tiếng Việt, mỗi gợi ý ≤ 12 từ. Mỗi gợi ý là một hướng trả lời khác nhau, gợi người học dùng trải nghiệm của chính họ.
- `starter`: câu mở đầu tiếng Anh còn bỏ ngỏ, kết thúc bằng "...": 'I think the main reason is...'.
- `focus`: 3–4 cụm có trong ngân hàng, ghi y hệt. Mỗi cụm của ngân hàng nên là focus của ít nhất 1 câu hỏi (tính cả Part 2).
- `sample.simple` (khoảng band 5.5):
  - 3 câu ngắn, 25–40 từ;
  - chỉ dùng từ và ngữ pháp B1, từ nối and, but, because, so;
  - có ý chính + lý do (because/so), nên có ví dụ cụ thể;
  - KHÔNG dùng cụm trong ngân hàng, mà nói ý đó bằng từ đơn giản. Nên dùng vài từ trong `triggers`, để thấy rõ ý thường được nâng cấp thành cụm.
- `sample.strong` (khoảng band 7.0):
  - 2–3 câu, 40–60 từ;
  - dùng TỰ NHIÊN 2–3 cụm trong `focus`. Cụm nằm trong câu đủ các từ, đúng quy tắc nhận diện như câu ví dụ;
  - có từ dẫn kiểu nói thật: "Honestly,", "I'd say", "That said,", "mainly because". Part 3 nên có một ý đối lập hoặc hệ quả;
  - không mở bài rập khuôn ("That's an interesting question", "Well, to be honest with you, there are many reasons").
- Cả 2 bài mẫu: giọng một người Việt trẻ cụ thể, có chi tiết đời thật. Tên riêng không dấu: Hue, Da Nang, Tet, banh mi, motorbike, Grab. Không phải bài văn mẫu chung chung. Chính tả Anh-Anh.
- `builder`: ghép 2 ý trong bài mẫu thành một câu.
  - `a`, `b`: 2 câu đơn, mỗi câu 5–10 từ, có dấu chấm cuối.
  - `connector`: một trong: and, but, because, so, when, although, while.
  - `hint`: đúng một trong các mẫu sau, theo từ nối:
    - 'Mệnh đề 1 + because + mệnh đề 2.'
    - 'Mệnh đề 1, so + mệnh đề 2.'
    - 'Mệnh đề 1, but + mệnh đề 2.'
    - 'Mệnh đề 1 + and + mệnh đề 2.'
    - 'Although + mệnh đề 1, mệnh đề 2.'
    - 'While + mệnh đề 1, mệnh đề 2.'
    - 'When + mệnh đề 1, mệnh đề 2.'
  - `combined`: câu ghép đúng ngữ pháp từ a + connector + b, giữ gần nguyên chữ của a và b.

Cue card Part 2 (phần 2):
- `id`: `<tiền tố>-p2`. `part: 2`.
- `question`: bắt đầu bằng "Describe ..." (một người, nơi, vật, lần, trải nghiệm), người Việt nào cũng có chuyện để kể.
- `bullets`: đúng 4 ý, chữ thường. Ý cuối bắt đầu bằng "and explain ...". Ví dụ: ['where it is', 'what it looks like', 'what you usually do there', 'and explain why you like this place'].
- `hints`: 3 gợi ý tiếng Việt: chọn chuyện có thật, thêm chi tiết, kết bằng cảm xúc.
- `starter`: ví dụ "I'd like to talk about…" (dấu … một ký tự).
- `focus`: 3–4 cụm trong ngân hàng.
- `sample.simple`:
  - 55–75 từ, câu đơn giản;
  - đi qua đủ 4 ý;
  - BẮT BUỘC có:
    - chi tiết cụ thể: một tên riêng viết hoa giữa câu, một con số, hoặc mốc thời gian (last summer, every Sunday, two years ago);
    - một từ cảm xúc hoặc lý do (felt, feel, happy, enjoyed, loved, because…).
- `sample.strong`: 130–170 từ, đi qua đủ 4 ý, dùng tự nhiên 2–4 cụm focus, có cảm xúc và lý do ở cuối, giọng kể chuyện tự nhiên.
- `builder`: như trên.

ĐỊNH DẠNG ĐẦU RA (bắt buộc)
1. Một khối ```json: chỉ một object `Unit` `{ "id": ..., ... }`. Trong `lessons` có 4 bài xếp theo `part`: các câu Part 1, rồi cue card Part 2 (`"id": "<tiền tố>-p2"`, `"part": 2`, có `bullets`), rồi câu Part 3.
   Quy tắc:
   - JSON hợp lệ: nháy kép cho tên trường và chuỗi, không dấu phẩy ở phần tử cuối, không chú thích;
   - thụt lề 2 dấu cách;
   - nháy đơn thẳng ' ngay trong chuỗi tiếng Anh, không nháy cong;
   - mỗi bài mẫu nằm trên một dòng.
2. Khối ```text "Ghi chú cho Claude":
   - 4 id bài;
   - tên chặng trên bản đồ núi (tiếng Việt, 2–3 từ, cảnh núi, cỏ, rừng, hồ, mây; không cảnh đất vàng hay sa mạc);
   - 1 tên icon MaterialCommunityIcons hợp chủ đề;
   - chủ đề nên đứng sau chủ đề nào trong `content/ielts.json` (từ cụ thể đến trừu tượng: hometown, education, work, health, technology, environment);
   - chỗ còn phân vân.
Không viết gì khác ngoài 2 khối này.

VÍ DỤ ĐÚNG ĐỊNH DẠNG (chủ đề "Quê hương" đang có trong app, KHÔNG được chép lại cụm hay câu hỏi của nó)
```json
{
  "id": "hometown",
  "title": "Quê hương",
  "emoji": "🏡",
  "phrases": [
    {
      "phrase": "a peaceful atmosphere",
      "kind": "noun",
      "meaning": "bầu không khí yên bình",
      "example": "My hometown has a peaceful atmosphere.",
      "variations": [
        "My hometown is quiet and relaxing.",
        "Life in my hometown is slow and calm."
      ],
      "triggers": [
        "quiet",
        "peaceful",
        "calm",
        "relax",
        "relaxing",
        "slow",
        "not noisy",
        "fresh air"
      ],
      "blank": {
        "word": "atmosphere",
        "wrong": [
          "atmospheric",
          "air"
        ],
        "explain": "a peaceful atmosphere: bầu không khí yên bình."
      }
    },
    {
      "phrase": "be famous for",
      "meaning": "nổi tiếng về",
      "example": "My hometown is famous for its seafood.",
      "variations": [
        "My hometown is well known for its seafood.",
        "Many tourists come to my hometown for its seafood."
      ],
      "triggers": [
        "famous",
        "known",
        "popular",
        "special",
        "tourist",
        "tourists",
        "specialty",
        "speciality"
      ],
      "blank": {
        "word": "for",
        "wrong": [
          "of",
          "with"
        ],
        "explain": "be famous for something: nổi tiếng về."
      }
    },
    {
      "phrase": "local specialities",
      "meaning": "đặc sản địa phương",
      "example": "You should try the local specialities when you visit.",
      "variations": [
        "You should try the traditional food there.",
        "The street food there is amazing."
      ],
      "triggers": [
        "food",
        "eat",
        "dish",
        "dishes",
        "delicious",
        "noodle",
        "noodles",
        "street food",
        "pho",
        "seafood"
      ],
      "blank": {
        "word": "local",
        "wrong": [
          "location",
          "locally"
        ],
        "explain": "local specialities: đặc sản địa phương."
      }
    },
    {
      "phrase": "a close-knit community",
      "meaning": "một cộng đồng gắn bó",
      "example": "People there live in a close-knit community.",
      "variations": [
        "Everyone in my neighbourhood knows each other.",
        "My neighbours are very friendly and helpful."
      ],
      "triggers": [
        "friendly",
        "neighbour",
        "neighbor",
        "neighbours",
        "neighbors",
        "people are",
        "kind",
        "help each other",
        "know each other"
      ],
      "blank": {
        "word": "close-knit",
        "wrong": [
          "close-tied",
          "tight-close"
        ],
        "explain": "a close-knit community: cộng đồng gắn bó."
      }
    },
    {
      "phrase": "job opportunities",
      "meaning": "cơ hội việc làm",
      "example": "Big cities offer more job opportunities.",
      "variations": [
        "It's easier to find a job in big cities.",
        "Big cities have a wider range of jobs."
      ],
      "triggers": [
        "job",
        "jobs",
        "work",
        "career",
        "opportunity",
        "opportunities",
        "earn",
        "salary",
        "money"
      ],
      "blank": {
        "word": "opportunities",
        "wrong": [
          "occasions",
          "possibilities"
        ],
        "explain": "job opportunities: cơ hội việc làm."
      }
    },
    {
      "phrase": "the cost of living",
      "meaning": "chi phí sinh hoạt",
      "example": "The cost of living in big cities is very high.",
      "variations": [
        "Life in big cities is very expensive.",
        "Rent in big cities is very high."
      ],
      "triggers": [
        "expensive",
        "cost",
        "rent",
        "price",
        "prices",
        "cheap"
      ],
      "blank": {
        "word": "living",
        "wrong": [
          "life",
          "live"
        ],
        "explain": "the cost of living: chi phí sinh hoạt."
      }
    },
    {
      "phrase": "a fast pace of life",
      "meaning": "nhịp sống nhanh",
      "example": "Many young people enjoy the fast pace of life in the city.",
      "variations": [
        "City life is busy and exciting.",
        "Things move quickly in the city."
      ],
      "triggers": [
        "busy",
        "crowded",
        "noisy",
        "fast",
        "exciting",
        "modern",
        "traffic",
        "entertainment"
      ],
      "blank": {
        "word": "pace",
        "wrong": [
          "speed",
          "step"
        ],
        "explain": "the pace of life: nhịp sống."
      }
    }
  ],
  "lessons": [
    {
      "id": "home-1",
      "part": 1,
      "question": "Where is your hometown, and what is it like?",
      "questionVi": "Quê bạn ở đâu và nơi đó như thế nào?",
      "hints": [
        "Vị trí: miền nào, gần thành phố nào.",
        "Đặc điểm: yên tĩnh, đông đúc, gần biển…",
        "Một điều nổi tiếng ở đó."
      ],
      "starter": "My hometown is... It is known for...",
      "focus": [
        "be famous for",
        "a peaceful atmosphere",
        "local specialities"
      ],
      "sample": {
        "simple": "My hometown is Hue, a city in central Vietnam. It is quiet and beautiful. It is famous for its old buildings and delicious food.",
        "strong": "I'm from Hue, a small city in central Vietnam. It has a really peaceful atmosphere, and it's famous for its royal history and its local specialities, especially the spicy beef noodle soup."
      },
      "builder": {
        "a": "My hometown is quite small.",
        "b": "It is famous for its history.",
        "connector": "but",
        "hint": "Mệnh đề 1, but + mệnh đề 2.",
        "combined": "My hometown is quite small, but it is famous for its history."
      }
    },
    {
      "id": "home-2",
      "part": 1,
      "question": "What do you like most about living there?",
      "questionVi": "Bạn thích nhất điều gì khi sống ở đó?",
      "hints": [
        "Con người, đồ ăn, không khí.",
        "Một nơi bạn hay đến.",
        "So sánh ngắn với nơi khác."
      ],
      "starter": "What I like most is...",
      "focus": [
        "a close-knit community",
        "local specialities",
        "a peaceful atmosphere"
      ],
      "sample": {
        "simple": "What I like most is the food. It is cheap and very delicious. Also, the people there are very friendly.",
        "strong": "What I like most is the sense of community. People there live in a close-knit community, so neighbours always look out for each other, which I really miss now that I live in a big city."
      },
      "builder": {
        "a": "People in my hometown are very friendly.",
        "b": "Neighbours always help each other.",
        "connector": "so",
        "hint": "Mệnh đề 1, so + mệnh đề 2.",
        "combined": "People in my hometown are very friendly, so neighbours always help each other."
      }
    },
    {
      "id": "home-3",
      "part": 3,
      "question": "Why do many young people move to big cities?",
      "questionVi": "Tại sao nhiều người trẻ chuyển lên thành phố lớn?",
      "hints": [
        "Cơ hội việc làm và học tập.",
        "Dịch vụ, giải trí tốt hơn.",
        "Mặt trái: chi phí cao, áp lực."
      ],
      "starter": "Many young people move to big cities because...",
      "focus": [
        "job opportunities",
        "the cost of living",
        "a fast pace of life"
      ],
      "sample": {
        "simple": "Many young people move to big cities because there are more jobs. They can also study at good universities. But life in the city is expensive.",
        "strong": "Many young people move to big cities because there are far more job opportunities and better universities. They also enjoy the fast pace of life, even though the cost of living is much higher."
      },
      "builder": {
        "a": "Big cities offer more job opportunities.",
        "b": "The cost of living is much higher.",
        "connector": "although",
        "hint": "Although + mệnh đề 1, mệnh đề 2.",
        "combined": "Although big cities offer more job opportunities, the cost of living is much higher."
      }
    }
  ]
}
```
Cue card Part 2 của chủ đề đó (một phần tử của `lessons`, đứng giữa Part 1 và Part 3):
```json
{
  "id": "home-p2",
  "part": 2,
  "question": "Describe a place in your hometown that you like to visit.",
  "questionVi": "Hãy tả một nơi ở quê bạn mà bạn thích đến.",
  "bullets": [
    "where it is",
    "what it looks like",
    "what you usually do there",
    "and explain why you like this place"
  ],
  "hints": [
    "Chọn một nơi bạn thật sự hay đến: công viên, chợ, quán cà phê, bờ sông…",
    "Tả 2–3 chi tiết bạn nhìn thấy, nghe thấy.",
    "Kết bằng cảm xúc: vì sao nơi đó quan trọng với bạn."
  ],
  "starter": "I'd like to talk about…",
  "focus": [
    "a peaceful atmosphere",
    "be famous for",
    "local specialities"
  ],
  "sample": {
    "simple": "I want to talk about the Perfume River in my hometown, Hue. It is in the centre of the city. The river is long and very beautiful, especially in the evening. I usually go there with my friends. We walk along the river and eat street food. I like this place because it is quiet and it makes me feel relaxed.",
    "strong": "I'd like to talk about the Perfume River in my hometown, Hue. It runs right through the city centre, so it's easy to get to. In the evening, it looks really peaceful, with small boats and colourful lights on the bridges. Whenever I go back home, I meet my old friends there, and we walk along the riverbank and try the local specialities from the street stalls. Sometimes we just sit on the grass and chat for hours. What I love most is the peaceful atmosphere. Life in the big city is so hectic, so an evening by the river helps me slow down. It also reminds me of my childhood, which is why it means a lot to me."
  },
  "builder": {
    "a": "The river is in the city centre.",
    "b": "It is easy to get to.",
    "connector": "so",
    "hint": "Mệnh đề 1, so + mệnh đề 2.",
    "combined": "The river is in the city centre, so it is easy to get to."
  }
}
```

TỰ KIỂM TRA TRƯỚC KHI TRẢ LỜI
Làm lần lượt từng mục. Mục nào sai thì sửa rồi mới trả lời.
1. Ngân hàng có 7–8 cụm, không trùng hoặc gần trùng DANH SÁCH CỤM ĐÃ CÓ. Các nghĩa tiếng Việt khác nhau.
2. Mỗi cụm là collocation nói tự nhiên ở band 6.5–7. Không có thành ngữ cũ, cliché, hay từ học thuật hiếm.
3. Mỗi `example` dài 6–12 từ, chứa đủ các từ của cụm đúng thứ tự, giữ nguyên từ nhỏ. Nếu là động từ bất quy tắc ngoài danh sách thì không dùng quá khứ.
4. `blank.word` có trong `example`, viết y hệt, chỉ 1 lần. `blank.wrong`: 2 từ đơn có thật, khác `word`, không có trong câu, ghép vào thì sai.
5. `variations` có đúng 2 câu, không chứa cụm. `triggers` có 5–10 mục, chữ thường hết, là từ đơn giản người B1 hay nói.
6. Có 3 câu hỏi (Part 1 trước, Part 3 sau) và 1 cue card. Id đúng mẫu, không trùng tiền tố đã có. Câu hỏi tự viết, không chép đề.
7. `focus` có 3–4 cụm, ghi y hệt cụm trong ngân hàng. Mỗi cụm của ngân hàng là focus của ít nhất 1 câu.
8. `simple`: Part 1/3 dài 25–40 từ, Part 2 dài 55–75 từ. Không dùng cụm của ngân hàng. Part 2 simple có tên riêng, con số hoặc mốc thời gian, và có từ cảm xúc hoặc lý do.
9. `strong`: Part 1/3 dài 40–60 từ, Part 2 dài 130–170 từ. Dùng 2–3 cụm focus (Part 2: 2–4), mỗi cụm đủ các từ. Nghe như người thật nói, không rập khuôn.
10. `bullets` có 4 ý, ý cuối bắt đầu bằng "and explain".
11. `builder`: connector nằm trong danh sách cho phép, `hint` đúng mẫu, `combined` đúng ngữ pháp và khớp a + b.
12. Phần tiếng Anh không có dấu tiếng Việt, không có emoji (trừ trường `emoji`). Chính tả Anh-Anh. Nháy thẳng.
13. JSON hợp lệ: nháy kép, không dấu phẩy thừa, đúng tên trường, không thừa trường.

DANH SÁCH CỤM ĐÃ CÓ (không được dùng lại)
<<DÁN DANH SÁCH CỤM HIỆN CÓ Ở ĐÂY: cả cụm Giao tiếp lẫn IELTS>>
````

## 3b. Prompt C: cụm × câu hỏi cho đường Chọn cụm (`uses.json`)

Người học chọn bất kỳ 1–3 cụm trong danh sách của câu hỏi, nên mỗi câu hỏi cần nội dung cho **từng cụm** của chủ đề (SPEAKING.md §2.7). Chạy prompt này một lần cho mỗi chủ đề, gộp kết quả vào object ngoài cùng của `content/uses.json`. `validateContent` và `tests/sentence.test.mjs` kiểm mọi tổ hợp.

````text
Bạn viết nội dung cho app EngCollo (luyện IELTS Speaking cho người Việt A2–B1). Xuất ĐÚNG một khối JSON, không giải thích.

ĐẦU VÀO
- Chủ đề: <<TÊN CHỦ ĐỀ>>
- Các câu hỏi (mã bài + câu hỏi): <<VD: 'home-1': Where is your hometown, and what is it like?>>
- Các cụm của chủ đề (cụm + kind): <<VD: a fast pace of life (noun); be famous for (verb)>>
- Pattern Bank (id · công thức · mức · nhận gì): <<DÁN TỪ content/patterns.json: id, formula, level, accepts>>

KIỂU DỮ LIỆU
type PhraseUse = { vi: string; role: 'plus' | 'minus' | 'cause' | 'effect' | 'fact'; patterns: string[]; hint: string };
Xuất: { "<mã bài>": { "<cụm>": PhraseUse, … }, … } cho MỌI câu hỏi × MỌI cụm.

LUẬT
1. `vi`: một ý tiếng Việt ngắn (≤ 14 từ) nối cụm với ĐÚNG câu hỏi đó, như ý một người học thật sẽ nói. Không dịch nghĩa cụm.
2. `role`: vai của ý đó trong câu trả lời: plus (điểm tốt), minus (điểm xấu, khó khăn), cause (nguyên nhân), effect (kết quả), fact (sự thật, mô tả). Trong mỗi câu hỏi cố gắng có ít nhất một plus và một minus, hoặc một cause và một effect, nếu ý hợp lý.
3. `patterns`: 2–3 id trong Pattern Bank, khung đầu tiên PHẢI có mức easy. Chỉ chọn khung nhận được cụm: khung nhận 'noun' cho cụm noun; 'verb' hoặc 'ing' cho cụm verb; 'clause' hợp mọi cụm. Chọn khung mà câu đặt ra nghe tự nhiên với câu hỏi này (không chọn "I really enjoy job prospects").
4. `hint`: một câu tiếng Anh nói, B1, ≤ 16 từ, theo khung ĐẦU TIÊN, chứa nguyên cụm (được chia động từ, thay từ giữ chỗ như something/my, thêm tối đa 2 từ nhỏ ở giữa) và chứa đủ phần cố định của khung (vd. "I think", "try to", "used to", "enjoy", "helps me", "important to me").
5. Chính tả Anh-Anh, nháy thẳng, không emoji, JSON hợp lệ (nháy kép, không dấu phẩy thừa).
````

## 3c. Prompt D: Học cùng Giọt (`giot.json`)

Dùng cho đường Học cùng Giọt (SPEAKING.md §2.8): mỗi câu hỏi cần câu hỏi mở của Giọt (Y-01), cây chip 2 tầng cho ra câu tiếng Anh chứa cụm `focus` (Y-02, Y-03) và 2–3 bài mẫu ngắn để nghe rồi nhắc từng câu. Chạy prompt này một lần cho mỗi chủ đề, gộp kết quả vào object ngoài cùng của `content/giot.json`. `validateContent` và `tests/giot-content.test.mjs` kiểm hình dạng, từ khoá, độ dài, độ phủ cụm `focus` và tên địa danh trong câu chip.

````text
Bạn viết nội dung cho app EngCollo (luyện IELTS Speaking cho người Việt A2–B1). Xuất ĐÚNG một khối JSON, không giải thích.

ĐẦU VÀO
- Chủ đề: <<TÊN CHỦ ĐỀ>>
- Các câu hỏi (mã bài · Part · câu hỏi · cụm focus):
  <<VD: 'home-1' (Part 1): Where is your hometown, and what is it like? — focus: be famous for, a peaceful atmosphere, local specialities>>

KIỂU DỮ LIỆU (không thêm hay bớt trường)
```ts
type GiotOption = {
  id: string;        // kebab-case, không trùng với mọi id ý và option trong cùng câu hỏi
  vi: string;        // chip tầng 2 tiếng Việt, ≤ 6 từ
  en: string;        // 1–2 câu tiếng Anh nói A2–B1, tổng ≤ 25 từ, có chứa `phrase`
  phrase: string;    // ĐÚNG 1 cụm trong `focus` của câu hỏi
  keywords: string[]; // 2–4 từ/cụm ngắn xuất hiện nguyên văn trong `en`
};
type GiotIdea = {
  id: string;        // kebab-case, không trùng trong câu hỏi
  vi: string;        // chip tầng 1 tiếng Việt, ≤ 5 từ, là ý cụ thể
  ask: string;       // câu hỏi tầng 2 tiếng Việt, ≤ 12 từ, kết thúc bằng "?"
  en: string;        // 1 câu đơn giản ≤ 14 từ cho nút "Dùng ý này luôn"
  options: GiotOption[]; // ĐÚNG 3 option
};
type GiotSample = {
  id: string;        // kebab-case, không trùng trong câu hỏi
  title: string;     // tiêu đề tiếng Việt ≤ 8 từ, không trùng, nói rõ người kể kể gì
  sentences: string[]; // Part 1 & Part 3: ĐÚNG 3 câu; Part 2: 4–6 câu; mỗi câu ≤ 20 từ
  phrases: string[]; // các cụm `focus` xuất hiện trong bài (ít nhất 1)
};
type GiotLesson = {
  ask: string;       // lời mở của Giọt bằng tiếng Việt, ≤ 14 từ, kết thúc bằng "?"
  ideas: GiotIdea[]; // 4–6 ý tầng 1
  samples: GiotSample[]; // 2–3 bài mẫu
};
```
Xuất: `{ "<mã bài>": GiotLesson, … }` cho TẤT CẢ các câu hỏi trong đầu vào.

LUẬT
1. `ask` (mức câu hỏi): lời mở thân thiện của Giọt bằng tiếng Việt, ≤ 14 từ, kết thúc bằng "?".
2. `ideas`: 4–6 ý tầng 1 mỗi câu hỏi. Mỗi ý có `id` kebab-case không trùng trong câu hỏi, `vi` ≤ 5 từ là một ý cụ thể để người học nhận ra "mình cũng vậy" (vd. "Gần biển", "Nhiều quán ăn", "Khá yên tĩnh", "Đông và nhộn nhịp"), KHÔNG phải nhãn chung chung như "Cảnh vật", "Ẩm thực". `ask` tầng 2 tiếng Việt ≤ 12 từ, kết thúc bằng "?". `en` là 1 câu đơn giản (≤ 14 từ) nói riêng ý tầng 1. `options` có ĐÚNG 3 mục.
3. Mỗi option: `id` kebab-case không trùng trong câu hỏi (chung một tập với mọi `id` của ý và option khác); `vi` ≤ 6 từ; `en` dài 1–2 câu, tổng ≤ 25 từ, tiếng Anh nói tự nhiên A2–B1, câu đầu trả lời được câu hỏi; `phrase` là ĐÚNG 1 cụm trong `focus` của câu hỏi đó và `en` PHẢI chứa cụm đó (được chia động từ như "is famous for", được dùng "the" thay "a", giữ đúng số ít/số nhiều); `keywords` có 2–4 từ/cụm ngắn, mỗi cái xuất hiện nguyên văn (không phân biệt hoa thường) trong `en`, trong đó 1 keyword nên là phần lõi của cụm.
4. Độ phủ cụm ở chip: mỗi cụm trong `focus` của câu hỏi PHẢI là `phrase` của ít nhất 2 option trong câu hỏi đó. Các option khác nhau trong cùng câu hỏi phải có câu `en` khác nhau.
5. Câu chip (`en` của ý và của option) KHÔNG có tên thành phố, địa danh hay tên riêng (không viết hoa giữa câu ngoài "I", "I'm", "I've", "I'd" — cũng tránh thứ trong tuần, tên lễ hay "I'll"). Nói chung như "my hometown", "my town", "there" để người học tự ghép tên thật khi nói. Dùng chi tiết đời thật phổ biến ở Việt Nam (biển, sông, chợ, đồng lúa, quán ăn, hàng xóm), không bịa chi tiết khó tin.
6. `samples`: 2–3 bài mẫu mỗi câu hỏi. `id` kebab-case không trùng; `title` tiếng Việt ≤ 8 từ, không trùng, nêu rõ điều được kể (vd. "Quê gần biển, thích đi dạo", "Quê ở thành phố, mê đồ ăn"). `sentences`: Part 1 và Part 3 ĐÚNG 3 câu, Part 2 từ 4–6 câu, mỗi câu ≤ 20 từ. Bài mẫu ĐƯỢC có tên địa danh Việt Nam thật viết không dấu (Da Nang, Hue, Hanoi…). Các bài trong cùng một câu hỏi phải kể những chuyện khác nhau. `phrases` liệt kê các cụm `focus` thật sự có mặt trong bài (ít nhất 1); gộp tất cả bài mẫu của một câu hỏi phải đủ MỌI cụm trong `focus`.
7. Câu Part 3: ý tầng 1 là các lý do / khía cạnh của vấn đề (vd. "Nhiều việc làm hơn", "Chi phí sống đắt đỏ", "Nhịp sống nhanh"), câu nói chung về xã hội hoặc người trẻ, không nói theo kiểu "my hometown".
8. Câu Part 2: ý tầng 1 là các lựa chọn cụ thể trả lời trực tiếp đề bài (vd. loại nơi: "Bờ sông", "Một khu chợ", "Quán cà phê nhỏ", "Công viên"), tầng 2 là điều làm ở đó hoặc cảm giác.
9. Tiếng Anh dùng chính tả Anh-Anh (specialities, neighbours, favourite, centre…), nháy thẳng `'`, không dùng nháy cong, không emoji ở bất kỳ trường nào. Tiếng Việt có dấu đầy đủ. JSON hợp lệ (nháy kép, không dấu phẩy thừa).

TỰ KIỂM TRA TRƯỚC KHI TRẢ LỜI
Làm lần lượt từng mục, thấy sai thì sửa ngay rồi mới xuất JSON:
1. Đủ đúng các mã bài trong đầu vào; mỗi bài có `ask` (≤ 14 từ, kết thúc "?"), 4–6 ý, mỗi ý đúng 3 option, 2–3 bài mẫu.
2. Không có `id` nào trùng trong cùng câu hỏi (tính chung cả `ideas[].id` và `options[].id`); `samples[].id` và `samples[].title` không trùng.
3. Đếm từ từng trường: `idea.vi` ≤ 5, `idea.ask` ≤ 12 (kết thúc "?"), `idea.en` ≤ 14, `option.vi` ≤ 6, `option.en` 1–2 câu ≤ 25, `sample.title` ≤ 8, mỗi câu trong `sample.sentences` ≤ 20.
4. Số câu bài mẫu đúng theo Part: Part 1/3 đúng 3 câu; Part 2 có 4–6 câu.
5. Mọi `option.phrase` và `sample.phrases[]` đều nằm trong `focus` của câu hỏi và thật sự xuất hiện trong câu tiếng Anh tương ứng; mỗi cụm `focus` có ở ≥ 2 option và có mặt khi gộp các bài mẫu.
6. Mọi phần tử trong `option.keywords` (2–4 mục) đều xuất hiện nguyên văn (không phân biệt hoa thường) trong `option.en`.
7. Mọi câu chip (`idea.en` và `option.en`) không có chữ viết hoa nào ngoài đầu câu và "I"/"I'm"/"I've"/"I'd"; các `option.en` không trùng nhau.
8. Chính tả Anh-Anh, nháy thẳng `'`, không emoji, tiếng Việt đủ dấu, JSON hợp lệ.
````

## 4. Danh sách cụm hiện có (để dán vào chỗ `<<DANH SÁCH CỤM ĐÃ CÓ>>`)

Bản chụp ngày 20/11/2026. Sau khi thêm chủ đề mới, nhờ Claude in lại danh sách mới, hoặc tự chạy lệnh này trong thư mục `EngCollo` (đọc thẳng `content/`):

```bash
node --input-type=module -e "const TALK_TOPICS=(await import('./content/talk.json',{with:{type:'json'}})).default;const UNITS=(await import('./content/ielts.json',{with:{type:'json'}})).default;console.log('Giao tiếp: '+TALK_TOPICS.flatMap(t=>t.phrases.map(p=>p.phrase)).join(', '));console.log('IELTS: '+UNITS.flatMap(u=>u.phrases.map(p=>p.phrase)).join(', '))"
```

```text
Giao tiếp: break the ice, make small talk, have a chat, make friends, keep in touch, catch up with, grab a bite, eat out, make a reservation, ask for the bill, have a sweet tooth, skip breakfast, go shopping, go window shopping, on sale, try something on, pay in cash, a good deal, catch the bus, miss the bus, get stuck in traffic, get lost, on foot, give someone a lift, take a break, meet the deadline, make a mistake, do the housework, have a day off, be running late, make sense, change one's mind, feel free to, take it easy, lose one's temper, look forward to
IELTS: a peaceful atmosphere, be famous for, local specialities, a close-knit community, job opportunities, the cost of living, a fast pace of life, a solid foundation, go hand in hand, put something into practice, learn from mistakes, develop a deeper understanding, hands-on experience, job prospects, spark my interest in, gain experience, a good work-life balance, job satisfaction, a decent salary, career prospects, a supportive working environment, pursue my passion, stay in shape, a balanced diet, get enough sleep, a sedentary lifestyle, lack motivation, make exercise a habit, raise awareness of, stay in touch with, have instant access to, make life more convenient, be glued to one's phone, a source of stress, the human touch, personalised learning, strike a balance, cut down on, single-use plastic, air pollution, public transport, take responsibility for, strict regulations, have a huge impact on
```

## 5. Gợi ý chủ đề còn thiếu

- **IELTS** (mục tiêu 16 chủ đề, theo `docs/nghien-cuu-ielts-speaking.md` §5). Còn thiếu:
  - Sinh hoạt và thời gian;
  - Con người và các mối quan hệ;
  - Ăn uống;
  - Truyền thông và nghệ thuật;
  - Du lịch và giao thông;
  - Mua sắm và đồ vật;
  - Lễ hội và văn hoá;
  - Kỹ năng và mục tiêu;
  - Trải nghiệm và quyết định;
  - Giao tiếp và xã hội.
- **Giao tiếp** (6 chủ đề đã có: Làm quen, Ăn uống, Mua sắm, Đi lại, Việc hằng ngày, Cảm xúc & ý kiến). Gợi ý thêm:
  - Thời tiết;
  - Ở nhà;
  - Tiền bạc;
  - Hẹn hò, rủ rê;
  - Sức khoẻ thường ngày;
  - Điện thoại và mạng;
  - Du lịch;
  - Học hành.

## 6. Kiểm tra nhanh trước khi đưa cho Claude

ChatGPT đã được dặn tự kiểm tra, nhưng vẫn hay sót vài lỗi. Liếc qua mấy điểm sau là đủ, phần còn lại test của app sẽ bắt:
- câu ví dụ có thật sự chứa cụm không (nhất là khi động từ ở quá khứ);
- `blank.word` có nằm trong câu ví dụ không;
- có cụm nào trùng với danh sách cũ không;
- nghĩa tiếng Việt đọc lên có tự nhiên không;
- với `giot.json`: câu chip có thật sự chứa cụm `phrase` không, có bị lọt tên địa danh hay chữ viết hoa giữa câu trong câu chip không.
