// Everyday conversation collocations (tab "Giao tiếp"), not tied to IELTS.
// Six topics along a river journey, from the mountain spring to the sea; two lessons of three
// phrases each. Every example contains its phrase (tests check this), and every quiz word sits in
// its example. Wrong options are plausible slips for Vietnamese learners ("do a mistake",
// "lose the bus"), never another correct English phrase.
// Only `import type` here, so tests can load this file with plain Node.

import type { TalkLesson, TalkTopic } from '@/lib/types';

export const TALK_TOPICS: TalkTopic[] = [
  {
    id: 'talk',
    title: 'Làm quen',
    icon: 'hand-wave',
    place: 'Nguồn suối',
    phrases: [
      {
        phrase: 'break the ice',
        meaning: 'phá tan sự ngại ngùng lúc mới gặp',
        example: 'A funny question can help break the ice.',
        variations: ['A funny question can make people feel relaxed.', 'A joke is a good way to start a conversation.'],
        blank: { word: 'ice', wrong: ['snow', 'wall'], explain: 'break the ice: làm không khí bớt ngại.' },
      },
      {
        phrase: 'make small talk',
        meaning: 'nói chuyện xã giao, chuyện phiếm',
        example: "I'm trying to get better at making small talk.",
        variations: ['I want to be better at casual conversation.', 'I like chatting about the weather and the weekend.'],
        blank: { word: 'small', wrong: ['little', 'short'], explain: 'make small talk: nói chuyện xã giao (luôn là "small").' },
      },
      {
        phrase: 'have a chat',
        meaning: 'nói chuyện một lúc',
        example: "Let's have a chat after class.",
        variations: ["Let's talk for a bit after class.", "Let's catch up after class."],
        blank: { word: 'have', wrong: ['make', 'do'], explain: 'have a chat: nói chuyện một lúc.' },
      },
      {
        phrase: 'make friends',
        meaning: 'kết bạn',
        example: "It's not easy to make friends in a new city.",
        variations: ["It's hard to meet new people in a new city.", 'I made a lot of friends at university.'],
        blank: { word: 'make', wrong: ['do', 'take'], explain: 'make friends: kết bạn (dùng "make").' },
      },
      {
        phrase: 'keep in touch',
        meaning: 'giữ liên lạc',
        example: "Let's keep in touch after the trip.",
        variations: ["Let's stay in touch after the trip.", "Don't forget to message me after the trip."],
        blank: { word: 'keep', wrong: ['hold', 'take'], explain: 'keep in touch: giữ liên lạc.' },
      },
      {
        phrase: 'catch up with',
        meaning: 'gặp lại, hỏi han tình hình của ai',
        example: 'I want to catch up with my old classmates.',
        variations: ['I want to see my old classmates again.', 'We met for coffee to catch up.'],
        blank: { word: 'with', wrong: ['to', 'for'], explain: 'catch up with someone: gặp lại và hỏi han ai đó.' },
      },
    ],
    lessons: [
      {
        id: 'talk-1',
        title: 'Bắt chuyện',
        phrases: ['break the ice', 'make small talk', 'have a chat'],
        scene: { vi: 'Ở một bữa tiệc, người đứng cạnh bạn bắt chuyện.', line: "This party is a bit quiet, isn't it?" },
      },
      {
        id: 'talk-2',
        title: 'Giữ liên lạc',
        phrases: ['make friends', 'keep in touch', 'catch up with'],
        scene: { vi: 'Một người bạn mới quen nói sắp chuyển đi nơi khác.', line: "I'm moving to Da Nang next month." },
      },
    ],
  },
  {
    id: 'food',
    title: 'Ăn uống',
    icon: 'silverware-fork-knife',
    place: 'Suối rừng',
    phrases: [
      {
        phrase: 'grab a bite',
        meaning: 'ăn vội chút gì đó',
        example: "Let's grab a bite before the movie.",
        variations: ["Let's get something quick to eat before the movie.", "Let's have a snack before the movie."],
        blank: { word: 'grab', wrong: ['catch', 'hold'], explain: 'grab a bite: ăn nhanh chút gì.' },
      },
      {
        phrase: 'eat out',
        meaning: 'ăn ở ngoài, đi ăn nhà hàng',
        example: 'We usually eat out on Friday nights.',
        variations: ['We usually go to a restaurant on Friday nights.', "We don't cook on Friday nights."],
        blank: { word: 'out', wrong: ['away', 'off'], explain: 'eat out: ăn ở ngoài, không nấu ở nhà.' },
      },
      {
        phrase: 'make a reservation',
        meaning: 'đặt bàn, đặt chỗ trước',
        example: "I'll make a reservation for four people.",
        variations: ["I'll book a table for four.", "I'll reserve a table for four people."],
        blank: { word: 'make', wrong: ['do', 'take'], explain: 'make a reservation: đặt chỗ (dùng "make").' },
      },
      {
        phrase: 'ask for the bill',
        meaning: 'xin thanh toán (ở quán ăn)',
        example: 'Can we ask for the bill, please?',
        variations: ['Could we have the bill, please?', 'Can we pay now, please?'],
        blank: { word: 'for', wrong: ['about', 'to'], explain: 'ask for something: xin, yêu cầu cái gì.' },
      },
      {
        phrase: 'have a sweet tooth',
        meaning: 'rất thích đồ ngọt',
        example: 'My little sister has a sweet tooth.',
        variations: ['My little sister loves sweets.', 'My little sister can never say no to cake.'],
        blank: { word: 'sweet', wrong: ['sugar', 'candy'], explain: 'have a sweet tooth: hảo ngọt.' },
      },
      {
        phrase: 'skip breakfast',
        meaning: 'bỏ bữa sáng',
        example: "I often skip breakfast when I'm in a hurry.",
        variations: ["I often don't eat breakfast when I'm busy.", 'I sometimes go to work without breakfast.'],
        blank: { word: 'skip', wrong: ['jump', 'pass'], explain: 'skip a meal: bỏ một bữa ăn.' },
      },
    ],
    lessons: [
      {
        id: 'food-1',
        title: 'Rủ đi ăn',
        phrases: ['grab a bite', 'eat out', 'make a reservation'],
        scene: { vi: 'Đồng nghiệp hỏi bạn tối nay ăn gì.', line: "I'm so hungry. Any plans for dinner?" },
      },
      {
        id: 'food-2',
        title: 'Ở quán',
        phrases: ['ask for the bill', 'have a sweet tooth', 'skip breakfast'],
        scene: { vi: 'Bạn và bạn thân vừa ăn xong, bạn ấy hỏi có gọi tráng miệng không.', line: 'That was delicious! Shall we get dessert?' },
      },
    ],
  },
  {
    id: 'shop',
    title: 'Mua sắm',
    icon: 'shopping-outline',
    place: 'Làng ven sông',
    phrases: [
      {
        phrase: 'go shopping',
        meaning: 'đi mua sắm',
        example: 'We often go shopping on Saturday.',
        variations: ['We often go to the shops on Saturday.', 'We usually buy things at the weekend.'],
        blank: { word: 'go', wrong: ['do', 'make'], explain: 'go shopping: đi mua sắm.' },
      },
      {
        phrase: 'go window shopping',
        meaning: 'đi dạo ngắm đồ, không mua',
        example: 'We went window shopping at the mall.',
        variations: ['We just looked around the shops at the mall.', "We walked around the mall but didn't buy anything."],
        blank: { word: 'window', wrong: ['glass', 'door'], explain: 'window shopping: ngắm đồ trong cửa hàng mà không mua.' },
      },
      {
        phrase: 'on sale',
        meaning: 'đang giảm giá',
        example: 'These shoes are on sale this week.',
        variations: ['These shoes are cheaper this week.', 'There is a discount on these shoes this week.'],
        blank: { word: 'on', wrong: ['in', 'at'], explain: 'on sale: đang giảm giá (giới từ "on").' },
      },
      {
        phrase: 'try something on',
        meaning: 'mặc thử, đi thử',
        example: 'Can I try this jacket on?',
        variations: ['Can I see if this jacket fits?', 'Where is the fitting room?'],
        blank: { word: 'on', wrong: ['in', 'up'], explain: 'try something on: mặc thử (quần áo, giày).' },
      },
      {
        phrase: 'pay in cash',
        meaning: 'trả bằng tiền mặt',
        example: 'Can I pay in cash here?',
        variations: ['Can I pay with cash here?', 'Do you take card or only cash?'],
        blank: { word: 'in', wrong: ['by', 'for'], explain: 'pay in cash, nhưng pay by card.' },
      },
      {
        phrase: 'a good deal',
        meaning: 'một món hời, giá tốt',
        example: 'I got a good deal on this phone.',
        variations: ['I bought this phone at a great price.', 'This phone was a bargain.'],
        blank: { word: 'good', wrong: ['high', 'tall'], explain: 'a good deal: một món hời.' },
      },
    ],
    lessons: [
      {
        id: 'shop-1',
        title: 'Đi mua sắm',
        phrases: ['go shopping', 'go window shopping', 'on sale'],
        scene: { vi: 'Bạn của bạn hỏi cuối tuần bạn định làm gì.', line: 'What are you doing this weekend?' },
      },
      {
        id: 'shop-2',
        title: 'Ở cửa hàng',
        phrases: ['try something on', 'pay in cash', 'a good deal'],
        scene: { vi: 'Nhân viên cửa hàng quần áo hỏi bạn cần gì.', line: 'Hi! Can I help you with anything?' },
      },
    ],
  },
  {
    id: 'move',
    title: 'Đi lại',
    icon: 'bus',
    place: 'Bến đò',
    phrases: [
      {
        phrase: 'catch the bus',
        meaning: 'bắt xe buýt',
        example: 'I catch the bus to work every morning.',
        variations: ['I take the bus to work every morning.', 'I go to work by bus.'],
        blank: { word: 'catch', wrong: ['hold', 'follow'], explain: 'catch the bus: bắt xe buýt.' },
      },
      {
        phrase: 'miss the bus',
        meaning: 'lỡ chuyến xe buýt',
        example: "Hurry up, or we'll miss the bus.",
        variations: ["Hurry up, or the bus will leave without us.", "Let's go, the bus is coming."],
        blank: { word: 'miss', wrong: ['lose', 'fail'], explain: 'miss the bus: lỡ xe (không dùng "lose").' },
      },
      {
        phrase: 'get stuck in traffic',
        meaning: 'bị kẹt xe',
        example: 'I got stuck in traffic for an hour.',
        variations: ['The traffic was terrible, so I was an hour late.', 'There was a traffic jam on my way.'],
        blank: { word: 'in', wrong: ['on', 'at'], explain: 'stuck in traffic: kẹt xe (giới từ "in").' },
      },
      {
        phrase: 'get lost',
        meaning: 'bị lạc đường',
        example: 'We got lost in the old town.',
        variations: ["We couldn't find our way in the old town.", 'We lost our way in the old town.'],
        blank: { word: 'lost', wrong: ['missed', 'lose'], explain: 'get lost: bị lạc.' },
      },
      {
        phrase: 'on foot',
        meaning: 'đi bộ',
        example: 'It only takes ten minutes on foot.',
        variations: ["It's only a ten-minute walk.", 'You can walk there in ten minutes.'],
        blank: { word: 'on', wrong: ['with', 'in'], explain: 'on foot: đi bộ (giới từ "on").' },
      },
      {
        phrase: 'give someone a lift',
        meaning: 'cho ai đi nhờ xe',
        example: 'Can you give me a lift to the station?',
        variations: ['Can you drive me to the station?', 'Can I get a ride to the station?'],
        blank: { word: 'lift', wrong: ['drive', 'carry'], explain: 'give someone a lift: cho ai đi nhờ.' },
      },
    ],
    lessons: [
      {
        id: 'move-1',
        title: 'Đến muộn',
        phrases: ['catch the bus', 'miss the bus', 'get stuck in traffic'],
        scene: { vi: 'Bạn đến muộn buổi họp nhóm, một bạn hỏi lý do.', line: 'Hey, why are you so late?' },
      },
      {
        id: 'move-2',
        title: 'Hỏi đường',
        phrases: ['get lost', 'on foot', 'give someone a lift'],
        scene: { vi: 'Một người bạn hỏi đường đến nhà bạn.', line: 'Is your house far from the station?' },
      },
    ],
  },
  {
    id: 'day',
    title: 'Việc hằng ngày',
    icon: 'briefcase-outline',
    place: 'Cánh đồng',
    phrases: [
      {
        phrase: 'take a break',
        meaning: 'nghỉ giải lao',
        example: "Let's take a break for ten minutes.",
        variations: ["Let's stop for ten minutes.", "Let's have a short rest."],
        blank: { word: 'take', wrong: ['make', 'do'], explain: 'take a break: nghỉ giải lao (dùng "take").' },
      },
      {
        phrase: 'meet the deadline',
        meaning: 'xong việc kịp hạn chót',
        example: 'We worked late to meet the deadline.',
        variations: ['We worked late to finish on time.', 'We had to finish before the deadline.'],
        blank: { word: 'meet', wrong: ['catch', 'touch'], explain: 'meet a deadline: kịp hạn chót.' },
      },
      {
        phrase: 'make a mistake',
        meaning: 'mắc lỗi',
        example: 'I made a mistake in my email.',
        variations: ['I got something wrong in my email.', 'There was an error in my email.'],
        blank: { word: 'made', wrong: ['did', 'took'], explain: 'make a mistake (quá khứ: made), không nói "do a mistake".' },
      },
      {
        phrase: 'do the housework',
        meaning: 'làm việc nhà',
        example: 'I usually do the housework on Sunday.',
        variations: ['I usually clean the house on Sunday.', 'I do the cleaning and the washing on Sunday.'],
        blank: { word: 'do', wrong: ['make', 'play'], explain: 'do the housework: làm việc nhà (dùng "do").' },
      },
      {
        phrase: 'have a day off',
        meaning: 'được nghỉ một ngày',
        example: 'I have a day off tomorrow.',
        variations: ["I'm not working tomorrow.", "I'm free all day tomorrow."],
        blank: { word: 'off', wrong: ['out', 'free'], explain: 'a day off: một ngày nghỉ.' },
      },
      {
        phrase: 'be running late',
        meaning: 'đang bị trễ',
        example: "Sorry, I'm running late.",
        variations: ["Sorry, I'll be a bit late.", "Sorry, I'm on my way."],
        blank: { word: 'late', wrong: ['slow', 'behind'], explain: 'be running late: đang bị trễ giờ.' },
      },
    ],
    lessons: [
      {
        id: 'day-1',
        title: 'Ở chỗ làm',
        phrases: ['take a break', 'meet the deadline', 'make a mistake'],
        scene: { vi: 'Đồng nghiệp trông rất mệt sau cả ngày làm báo cáo.', line: "I've been working on this report all day." },
      },
      {
        id: 'day-2',
        title: 'Ngày nghỉ',
        phrases: ['do the housework', 'have a day off', 'be running late'],
        scene: { vi: 'Bạn của bạn gọi rủ đi chơi.', line: 'Are you free tomorrow?' },
      },
    ],
  },
  {
    id: 'feel',
    title: 'Cảm xúc & ý kiến',
    icon: 'emoticon-happy-outline',
    place: 'Cửa biển',
    phrases: [
      {
        phrase: 'make sense',
        meaning: 'hợp lý, dễ hiểu',
        example: 'Your idea makes sense to me.',
        variations: ['Your idea sounds reasonable.', 'I understand your idea.'],
        blank: { word: 'sense', wrong: ['meaning', 'reason'], explain: 'make sense: hợp lý (không nói "make meaning").' },
      },
      {
        phrase: "change one's mind",
        meaning: 'đổi ý',
        example: 'I wanted to go, but I changed my mind.',
        variations: ['I wanted to go, but I decided not to.', 'I was going to go, but I stayed home.'],
        blank: { word: 'mind', wrong: ['idea', 'thought'], explain: 'change my mind: đổi ý (không nói "change my idea").' },
      },
      {
        phrase: 'feel free to',
        meaning: 'cứ tự nhiên, đừng ngại',
        example: 'Feel free to ask me anything.',
        variations: ["Don't be shy to ask me anything.", 'You can ask me anything.'],
        blank: { word: 'free', wrong: ['easy', 'open'], explain: 'feel free to do something: cứ tự nhiên làm gì.' },
      },
      {
        phrase: 'take it easy',
        meaning: 'bình tĩnh, thư giãn đi',
        example: 'Take it easy, everything will be fine.',
        variations: ["Relax, everything will be fine.", "Don't worry too much."],
        blank: { word: 'easy', wrong: ['simple', 'slow'], explain: 'take it easy: bình tĩnh, thư giãn.' },
      },
      {
        phrase: "lose one's temper",
        meaning: 'nổi nóng, mất bình tĩnh',
        example: 'He rarely loses his temper.',
        variations: ['He rarely gets angry.', 'He almost never shouts at people.'],
        blank: { word: 'temper', wrong: ['mood', 'anger'], explain: 'lose your temper: nổi nóng.' },
      },
      {
        phrase: 'look forward to',
        meaning: 'mong chờ, háo hức',
        example: "I'm looking forward to the weekend.",
        variations: ["I can't wait for the weekend.", "I'm excited about the weekend."],
        blank: { word: 'to', wrong: ['for', 'at'], explain: 'look forward to something: mong chờ điều gì (giới từ "to").' },
      },
    ],
    lessons: [
      {
        id: 'feel-1',
        title: 'Nói ý kiến',
        phrases: ['make sense', "change one's mind", 'feel free to'],
        scene: { vi: 'Bạn của bạn hỏi bạn nghĩ gì về kế hoạch đi chơi của họ.', line: 'What do you think about my plan for the trip?' },
      },
      {
        id: 'feel-2',
        title: 'Động viên',
        phrases: ['take it easy', "lose one's temper", 'look forward to'],
        scene: { vi: 'Bạn của bạn lo lắng trước buổi phỏng vấn ngày mai.', line: "I'm so nervous about my job interview tomorrow." },
      },
    ],
  },
];

const BY_ID = new Map<string, { lesson: TalkLesson; topic: TalkTopic; index: number }>();
for (const topic of TALK_TOPICS) topic.lessons.forEach((lesson, index) => BY_ID.set(lesson.id, { lesson, topic, index }));

export function findTalkLesson(id: string) {
  return BY_ID.get(id);
}

/** The first conversation lesson not done yet: a suggestion, never a lock. */
export function suggestedTalkLesson(done: Record<string, string>): TalkLesson | null {
  for (const topic of TALK_TOPICS) {
    const lesson = topic.lessons.find((l) => !(l.id in done));
    if (lesson) return lesson;
  }
  return null;
}

export const TOTAL_TALK_LESSONS = BY_ID.size;
