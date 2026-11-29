// How each bank phrase is used for each question (SPEAKING.md §2.7): the idea in Vietnamese,
// its role in the answer, the patterns C-04 offers (easiest first) and one hint sentence.
// The learner may pick any 1–3 phrases, so every listed phrase must work for the question on its own
// and with any other (tests/sentence.test.mjs walks every combination). C-01 lists only phrases found here.
// Keyed by lesson id (forever ids, see content.ts), then by phrase. Only `import type`, so Node can load it.
import type { PhraseUse } from '@/lib/types';

export const PHRASE_USES: Record<string, Record<string, PhraseUse>> = {
  // Do you think students learn better through practice or theory? Why?
  'edu-1': {
    'a solid foundation': {
      vi: 'Lý thuyết cho sinh viên một nền tảng vững chắc',
      role: 'plus',
      patterns: ['op-think', 'res-easier', 'conc-despite'],
      hint: 'I think theory gives students a solid foundation.',
    },
    'go hand in hand': {
      vi: 'Lý thuyết và thực hành đi đôi với nhau',
      role: 'fact',
      patterns: ['op-think', 'cause-reason', 'op-believe'],
      hint: 'I think theory and practice go hand in hand.',
    },
    'put something into practice': {
      vi: 'Sinh viên cần áp dụng điều đã học vào thực tế',
      role: 'plus',
      patterns: ['hab-try', 'op-important-to', 'exp-last-time'],
      hint: 'I try to put what I learn into practice.',
    },
    'learn from mistakes': {
      vi: 'Khi thực hành, sinh viên học được từ sai lầm',
      role: 'plus',
      patterns: ['hab-try', 'cause-reason', 'exp-last-time'],
      hint: 'I try to learn from my mistakes when I practise.',
    },
    'develop a deeper understanding': {
      vi: 'Thực hành giúp sinh viên hiểu sâu hơn',
      role: 'effect',
      patterns: ['op-think', 'op-important-to', 'con-while'],
      hint: 'I think practice helps students develop a deeper understanding.',
    },
    'hands-on experience': {
      vi: 'Thực hành cho sinh viên kinh nghiệm trực tiếp',
      role: 'plus',
      patterns: ['res-help', 'res-advantage', 'conc-despite'],
      hint: 'Hands-on experience helps me remember things better.',
    },
    'job prospects': {
      vi: 'Kỹ năng thực tế giúp triển vọng việc làm tốt hơn',
      role: 'effect',
      patterns: ['op-think', 'res-easier', 'cause-due-to'],
      hint: 'I think practical skills improve job prospects.',
    },
    'spark my interest in': {
      vi: 'Một buổi thực hành hay khơi gợi hứng thú của tôi với môn học',
      role: 'cause',
      patterns: ['op-think', 'res-as-a-result', 'conc-although'],
      hint: 'I think a good experiment can spark my interest in a subject.',
    },
  },

  // What subject did you enjoy most at school? Why?
  'edu-2': {
    'spark my interest in': {
      vi: 'Thầy cô khơi gợi hứng thú của tôi với môn đó',
      role: 'cause',
      patterns: ['op-think', 'res-as-a-result', 'exp-last-time'],
      hint: 'I think my teacher sparked my interest in history.',
    },
    'a solid foundation': {
      vi: 'Môn đó cho tôi một nền tảng vững chắc',
      role: 'plus',
      patterns: ['op-think', 'res-easier', 'conc-despite'],
      hint: 'I think maths gave me a solid foundation.',
    },
    'develop a deeper understanding': {
      vi: 'Tôi hiểu sâu hơn về thế giới quanh mình',
      role: 'effect',
      patterns: ['hab-try', 'exp-always', 'op-believe'],
      hint: 'I try to develop a deeper understanding of every topic.',
    },
    'go hand in hand': {
      vi: 'Trong môn đó, lý thuyết và thí nghiệm đi đôi với nhau',
      role: 'fact',
      patterns: ['op-think', 'cause-reason', 'op-believe'],
      hint: 'I think theory and experiments go hand in hand in physics.',
    },
    'put something into practice': {
      vi: 'Tôi áp dụng được điều đã học vào cuộc sống',
      role: 'plus',
      patterns: ['hab-try', 'op-important-to', 'exp-last-time'],
      hint: 'I try to put what I learn into practice.',
    },
    'learn from mistakes': {
      vi: 'Trong giờ học tôi không sợ sai, tôi học từ lỗi sai',
      role: 'plus',
      patterns: ['hab-try', 'cause-reason', 'exp-last-time'],
      hint: 'I try to learn from my mistakes in class.',
    },
    'hands-on experience': {
      vi: 'Môn đó có nhiều giờ thực hành',
      role: 'plus',
      patterns: ['hab-enjoy', 'res-help', 'conc-despite'],
      hint: 'I really enjoy the hands-on experience in science lessons.',
    },
    'job prospects': {
      vi: 'Môn đó có thể giúp tôi có triển vọng việc làm tốt',
      role: 'effect',
      patterns: ['op-think', 'res-easier', 'cause-due-to'],
      hint: 'I think maths can improve my job prospects.',
    },
  },

  // Should universities focus more on job skills or academic knowledge?
  'edu-3': {
    'job prospects': {
      vi: 'Kỹ năng nghề giúp sinh viên có triển vọng việc làm tốt',
      role: 'plus',
      patterns: ['op-think', 'res-easier', 'cause-due-to'],
      hint: "I think job skills improve students' job prospects.",
    },
    'hands-on experience': {
      vi: 'Sinh viên cần kinh nghiệm thực hành trước khi đi làm',
      role: 'plus',
      patterns: ['res-help', 'res-advantage', 'conc-despite'],
      hint: 'Hands-on experience helps me feel ready for work.',
    },
    'a solid foundation': {
      vi: 'Kiến thức học thuật là một nền tảng vững chắc',
      role: 'plus',
      patterns: ['op-think', 'res-easier', 'con-compared'],
      hint: 'I think academic knowledge gives students a solid foundation.',
    },
    'put something into practice': {
      vi: 'Không có kỹ năng thì khó áp dụng kiến thức vào thực tế',
      role: 'plus',
      patterns: ['hab-try', 'op-important-to', 'exp-last-time'],
      hint: 'I try to put my knowledge into practice.',
    },
    'go hand in hand': {
      vi: 'Kỹ năng nghề và kiến thức học thuật nên đi đôi với nhau',
      role: 'fact',
      patterns: ['op-think', 'cause-reason', 'op-believe'],
      hint: 'I think job skills and academic knowledge go hand in hand.',
    },
    'develop a deeper understanding': {
      vi: 'Học thuật giúp sinh viên hiểu sâu một lĩnh vực',
      role: 'plus',
      patterns: ['op-think', 'op-important-to', 'con-while'],
      hint: 'I think academic courses help students develop a deeper understanding of a subject.',
    },
    'learn from mistakes': {
      vi: 'Khi đi thực tập, sinh viên học được từ sai lầm thật',
      role: 'plus',
      patterns: ['hab-try', 'cause-reason', 'exp-last-time'],
      hint: 'I try to learn from my mistakes at my part-time job.',
    },
    'spark my interest in': {
      vi: 'Một dự án thật có thể khơi gợi hứng thú của tôi với một nghề',
      role: 'cause',
      patterns: ['op-think', 'res-as-a-result', 'conc-although'],
      hint: 'I think a real project can spark my interest in a career.',
    },
  },

  // Describe a teacher who influenced you. (Part 2)
  'edu-p2': {
    'spark my interest in': {
      vi: 'Cô ấy khơi gợi hứng thú của tôi với văn học',
      role: 'cause',
      patterns: ['op-think', 'res-as-a-result', 'exp-last-time'],
      hint: 'I think she sparked my interest in literature.',
    },
    'a solid foundation': {
      vi: 'Thầy cho tôi một nền tảng vững chắc',
      role: 'plus',
      patterns: ['op-think', 'res-easier', 'conc-despite'],
      hint: 'I think he gave me a solid foundation in maths.',
    },
    'develop a deeper understanding': {
      vi: 'Nhờ thầy, tôi hiểu sâu hơn về môn học',
      role: 'effect',
      patterns: ['hab-try', 'exp-always', 'op-believe'],
      hint: 'I try to develop a deeper understanding of history, just like he taught me.',
    },
    'learn from mistakes': {
      vi: 'Thầy dạy tôi học từ lỗi sai',
      role: 'plus',
      patterns: ['hab-try', 'cause-reason', 'exp-last-time'],
      hint: 'I try to learn from my mistakes, as he taught me.',
    },
    'put something into practice': {
      vi: 'Cô cho chúng tôi áp dụng bài học vào thực tế',
      role: 'plus',
      patterns: ['hab-try', 'op-important-to', 'exp-last-time'],
      hint: 'I try to put her advice into practice.',
    },
    'hands-on experience': {
      vi: 'Giờ học của thầy có nhiều hoạt động thực hành',
      role: 'plus',
      patterns: ['hab-enjoy', 'res-help', 'res-advantage'],
      hint: 'I really enjoyed the hands-on experience in his lessons.',
    },
    'job prospects': {
      vi: 'Lời khuyên của cô giúp triển vọng việc làm của tôi tốt hơn',
      role: 'effect',
      patterns: ['op-think', 'res-easier', 'cause-due-to'],
      hint: 'I think her advice improved my job prospects.',
    },
    'go hand in hand': {
      vi: 'Với cô, kỷ luật và niềm vui đi đôi với nhau',
      role: 'fact',
      patterns: ['op-think', 'cause-reason', 'op-believe'],
      hint: 'I think discipline and fun went hand in hand in her class.',
    },
  },
};

/** The uses of one question, or none yet (C-01 then lists no phrase for the chunks path). */
export const usesFor = (lessonId: string): Record<string, PhraseUse> => PHRASE_USES[lessonId] ?? {};
