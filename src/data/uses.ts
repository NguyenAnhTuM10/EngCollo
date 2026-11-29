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
      role: 'minus',
      patterns: ['op-think', 'op-important-to', 'exp-last-time'],
      hint: "I think it's hard to put theory into practice without job skills.",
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

  // How often do you use your phone, and what do you use it for?
  'tech-1': {
    'stay in touch with': {
      vi: 'Tôi dùng điện thoại để giữ liên lạc với gia đình',
      role: 'plus',
      patterns: ['hab-try', 'hab-tend', 'exp-younger'],
      hint: 'I try to stay in touch with my family every day.',
    },
    'have instant access to': {
      vi: 'Điện thoại giúp tôi tra thông tin ngay lập tức',
      role: 'plus',
      patterns: ['op-think', 'op-important-to', 'conc-despite'],
      hint: 'I think phones give me instant access to information.',
    },
    'make life more convenient': {
      vi: 'Điện thoại làm cuộc sống tiện hơn',
      role: 'plus',
      patterns: ['op-think', 'cause-reason', 'op-believe'],
      hint: 'I think my phone makes life more convenient.',
    },
    "be glued to one's phone": {
      vi: 'Đôi khi tôi dán mắt vào điện thoại cả ngày',
      role: 'minus',
      patterns: ['hab-try', 'hab-used', 'exp-last-time'],
      hint: 'I try not to be glued to my phone at night.',
    },
    'a source of stress': {
      vi: 'Thông báo liên tục là một nguồn căng thẳng',
      role: 'minus',
      patterns: ['op-think', 'op-find', 'cause-due-to'],
      hint: 'I think constant notifications are a source of stress.',
    },
    'the human touch': {
      vi: 'Nhắn tin thiếu sự gần gũi của gặp mặt',
      role: 'minus',
      patterns: ['op-think', 'con-compared', 'conc-despite'],
      hint: 'I think text messages lack the human touch.',
    },
    'personalised learning': {
      vi: 'Tôi dùng app học tiếng Anh theo lộ trình riêng',
      role: 'plus',
      patterns: ['hab-enjoy', 'res-advantage', 'conc-despite'],
      hint: 'I really enjoy personalised learning on my English app.',
    },
    'strike a balance': {
      vi: 'Tôi cố cân bằng giữa điện thoại và đời thật',
      role: 'fact',
      patterns: ['hab-try', 'op-important-to', 'exp-always'],
      hint: 'I try to strike a balance between my phone and real life.',
    },
  },

  // Has technology made people's lives easier or more stressful?
  'tech-2': {
    'make life more convenient': {
      vi: 'Công nghệ làm cuộc sống tiện lợi hơn',
      role: 'plus',
      patterns: ['op-think', 'cause-reason', 'op-believe'],
      hint: 'I think technology makes life more convenient.',
    },
    'a source of stress': {
      vi: 'Công nghệ cũng là một nguồn căng thẳng',
      role: 'minus',
      patterns: ['op-think', 'op-find', 'cause-due-to'],
      hint: 'I think technology can be a source of stress.',
    },
    'strike a balance': {
      vi: 'Điều quan trọng là cân bằng được',
      role: 'fact',
      patterns: ['hab-try', 'op-important-to', 'exp-always'],
      hint: 'I try to strike a balance between work and screen time.',
    },
    'have instant access to': {
      vi: 'Ta có thể tìm mọi thứ ngay lập tức',
      role: 'plus',
      patterns: ['op-think', 'op-important-to', 'conc-despite'],
      hint: 'I think people now have instant access to almost everything.',
    },
    "be glued to one's phone": {
      vi: 'Nhiều người dán mắt vào điện thoại',
      role: 'minus',
      patterns: ['op-think', 'hab-used', 'exp-last-time'],
      hint: 'I think many people are glued to their phones.',
    },
    'stay in touch with': {
      vi: 'Công nghệ giúp giữ liên lạc với người ở xa',
      role: 'plus',
      patterns: ['op-think', 'hab-tend', 'exp-younger'],
      hint: 'I think technology helps us stay in touch with friends abroad.',
    },
    'the human touch': {
      vi: 'Nhiều dịch vụ mất đi sự gần gũi của con người',
      role: 'minus',
      patterns: ['op-think', 'con-compared', 'conc-despite'],
      hint: 'I think many online services lack the human touch.',
    },
    'personalised learning': {
      vi: 'Học trực tuyến có thể theo nhu cầu riêng',
      role: 'plus',
      patterns: ['op-think', 'res-advantage', 'conc-despite'],
      hint: 'I think technology makes personalised learning possible.',
    },
  },

  // Do you think AI will replace teachers in the future?
  'tech-3': {
    'personalised learning': {
      vi: 'AI có thể cho mỗi học sinh một lộ trình riêng',
      role: 'plus',
      patterns: ['op-think', 'res-advantage', 'con-compared'],
      hint: 'I think AI can offer personalised learning.',
    },
    'the human touch': {
      vi: 'AI thiếu sự gần gũi của thầy cô',
      role: 'minus',
      patterns: ['op-think', 'op-important-me', 'conc-despite'],
      hint: 'I think AI lacks the human touch of a real teacher.',
    },
    'strike a balance': {
      vi: 'Trường học nên cân bằng giữa AI và giáo viên',
      role: 'fact',
      patterns: ['op-think', 'op-important-to', 'exp-always'],
      hint: 'I think schools should strike a balance between AI and teachers.',
    },
    'have instant access to': {
      vi: 'Học sinh có thể hỏi AI ngay lập tức',
      role: 'plus',
      patterns: ['op-think', 'op-important-to', 'conc-despite'],
      hint: 'I think students can have instant access to answers with AI.',
    },
    'make life more convenient': {
      vi: 'AI giúp việc dạy học tiện hơn',
      role: 'plus',
      patterns: ['op-think', 'cause-reason', 'op-believe'],
      hint: 'I think AI can make life more convenient for teachers.',
    },
    'a source of stress': {
      vi: 'Chỉ học với máy có thể gây căng thẳng',
      role: 'minus',
      patterns: ['op-think', 'op-find', 'cause-due-to'],
      hint: 'I think learning only with AI could be a source of stress.',
    },
    "be glued to one's phone": {
      vi: 'Học sinh có thể dán mắt vào màn hình nhiều hơn',
      role: 'minus',
      patterns: ['op-think', 'hab-used', 'exp-last-time'],
      hint: 'I think students might be glued to their phones even more.',
    },
    'stay in touch with': {
      vi: 'Giáo viên vẫn giữ liên lạc với học sinh qua mạng',
      role: 'plus',
      patterns: ['op-think', 'hab-tend', 'exp-younger'],
      hint: 'I think teachers can stay in touch with students online.',
    },
  },

  // Describe a useful app or website you often use. (Part 2)
  'tech-p2': {
    'have instant access to': {
      vi: 'App cho tôi đọc tin tức ngay lập tức',
      role: 'plus',
      patterns: ['op-think', 'op-important-to', 'conc-despite'],
      hint: 'I think this app gives me instant access to the news.',
    },
    'make life more convenient': {
      vi: 'App làm cuộc sống của tôi tiện hơn',
      role: 'plus',
      patterns: ['op-think', 'cause-reason', 'op-believe'],
      hint: 'I think this app makes life more convenient.',
    },
    'stay in touch with': {
      vi: 'Tôi dùng nó để giữ liên lạc với bạn cũ',
      role: 'plus',
      patterns: ['hab-try', 'hab-tend', 'exp-younger'],
      hint: 'I try to stay in touch with my old classmates on it.',
    },
    'personalised learning': {
      vi: 'App có bài học theo trình độ riêng của tôi',
      role: 'plus',
      patterns: ['hab-enjoy', 'res-advantage', 'conc-despite'],
      hint: 'I really enjoy the personalised learning on this app.',
    },
    "be glued to one's phone": {
      vi: 'Đôi khi tôi dán mắt vào nó hàng giờ',
      role: 'minus',
      patterns: ['hab-try', 'hab-used', 'exp-last-time'],
      hint: 'I try not to be glued to my phone when I use it.',
    },
    'a source of stress': {
      vi: 'Quá nhiều thông báo có thể gây căng thẳng',
      role: 'minus',
      patterns: ['op-think', 'op-find', 'cause-due-to'],
      hint: 'I think too many notifications can be a source of stress.',
    },
    'strike a balance': {
      vi: 'Tôi cố dùng vừa phải',
      role: 'fact',
      patterns: ['hab-try', 'op-important-to', 'exp-always'],
      hint: 'I try to strike a balance and use it for an hour a day.',
    },
    'the human touch': {
      vi: 'Nói chuyện qua app thiếu sự gần gũi',
      role: 'minus',
      patterns: ['op-think', 'con-compared', 'conc-despite'],
      hint: 'I think chatting on an app lacks the human touch.',
    },
  },

  // Do you work or are you a student? What do you like about it?
  'work-1': {
    'gain experience': {
      vi: 'Tôi làm thêm để tích luỹ kinh nghiệm',
      role: 'plus',
      patterns: ['hab-try', 'hab-tend', 'exp-always'],
      hint: 'I try to gain experience from my part-time job.',
    },
    'a good work-life balance': {
      vi: 'Tôi có thời gian cho cả học và nghỉ ngơi',
      role: 'plus',
      patterns: ['op-important-me', 'res-easier', 'conc-despite'],
      hint: 'A good work-life balance is really important to me.',
    },
    'job satisfaction': {
      vi: 'Tôi thấy hài lòng với việc mình làm',
      role: 'plus',
      patterns: ['op-think', 'res-advantage', 'cause-due-to'],
      hint: 'I think my job gives me a lot of job satisfaction.',
    },
    'a decent salary': {
      vi: 'Việc làm thêm chưa trả lương cao',
      role: 'minus',
      patterns: ['op-think', 'res-advantage', 'conc-despite'],
      hint: "I think my part-time job doesn't pay a decent salary.",
    },
    'career prospects': {
      vi: 'Ngành học của tôi có triển vọng nghề nghiệp tốt',
      role: 'plus',
      patterns: ['op-think', 'res-easier', 'cause-because-of'],
      hint: 'I think my major has good career prospects.',
    },
    'a supportive working environment': {
      vi: 'Mọi người trong nhóm rất hỗ trợ nhau',
      role: 'plus',
      patterns: ['hab-enjoy', 'res-help', 'con-compared'],
      hint: 'I really enjoy the supportive working environment in my team.',
    },
    'pursue my passion': {
      vi: 'Tôi được theo đuổi đam mê của mình',
      role: 'plus',
      patterns: ['hab-try', 'exp-always', 'op-believe'],
      hint: 'I try to pursue my passion for design.',
    },
  },

  // Is it better to have a job you love or a job that pays well?
  'work-2': {
    'job satisfaction': {
      vi: 'Công việc mình yêu cho ta sự hài lòng',
      role: 'plus',
      patterns: ['op-think', 'res-advantage', 'cause-due-to'],
      hint: 'I think a job you love gives you job satisfaction.',
    },
    'a decent salary': {
      vi: 'Việc mình yêu có thể không trả lương ổn',
      role: 'minus',
      patterns: ['op-think', 'res-easier', 'con-compared'],
      hint: 'I think a job you love may not offer a decent salary.',
    },
    'a good work-life balance': {
      vi: 'Cân bằng công việc và cuộc sống còn quan trọng hơn',
      role: 'plus',
      patterns: ['op-important-me', 'res-easier', 'conc-despite'],
      hint: 'A good work-life balance is really important to me.',
    },
    'pursue my passion': {
      vi: 'Tôi muốn theo đuổi đam mê',
      role: 'plus',
      patterns: ['hab-try', 'exp-always', 'op-believe'],
      hint: 'I try to pursue my passion, even if it pays less.',
    },
    'career prospects': {
      vi: 'Việc lương cao thường có triển vọng tốt',
      role: 'plus',
      patterns: ['op-think', 'res-easier', 'cause-because-of'],
      hint: 'I think well-paid jobs often have better career prospects.',
    },
    'a supportive working environment': {
      vi: 'Môi trường làm việc hỗ trợ cũng rất quan trọng',
      role: 'plus',
      patterns: ['op-think', 'res-help', 'con-compared'],
      hint: 'I think a supportive working environment matters more than money.',
    },
    'gain experience': {
      vi: 'Lúc đầu, tôi muốn tích luỹ kinh nghiệm trước',
      role: 'plus',
      patterns: ['hab-try', 'hab-tend', 'exp-always'],
      hint: 'I try to gain experience first, then think about money.',
    },
  },

  // Why do some people change jobs often?
  'work-3': {
    'career prospects': {
      vi: 'Họ tìm triển vọng nghề nghiệp tốt hơn',
      role: 'cause',
      patterns: ['op-think', 'cause-because-of', 'cause-due-to'],
      hint: 'I think people change jobs for better career prospects.',
    },
    'a decent salary': {
      vi: 'Họ muốn một mức lương xứng đáng',
      role: 'cause',
      patterns: ['op-think', 'cause-because-of', 'con-compared'],
      hint: 'I think many people leave because they want a decent salary.',
    },
    'a supportive working environment': {
      vi: 'Họ không có môi trường làm việc hỗ trợ',
      role: 'cause',
      patterns: ['op-think', 'op-important-me', 'con-compared'],
      hint: "I think some people don't have a supportive working environment.",
    },
    'job satisfaction': {
      vi: 'Họ không thấy hài lòng với công việc',
      role: 'cause',
      patterns: ['op-think', 'res-advantage', 'cause-due-to'],
      hint: 'I think a lack of job satisfaction makes people leave.',
    },
    'a good work-life balance': {
      vi: 'Họ muốn cân bằng công việc và cuộc sống',
      role: 'cause',
      patterns: ['op-think', 'cause-because-of', 'conc-despite'],
      hint: 'I think young people want a good work-life balance.',
    },
    'gain experience': {
      vi: 'Đổi việc giúp họ tích luỹ nhiều kinh nghiệm',
      role: 'effect',
      patterns: ['op-think', 'hab-tend', 'exp-last-time'],
      hint: 'I think changing jobs helps people gain experience.',
    },
    'pursue my passion': {
      vi: 'Có người đổi việc để theo đuổi đam mê',
      role: 'cause',
      patterns: ['hab-try', 'exp-always', 'op-believe'],
      hint: 'I try to pursue my passion, so I might change jobs too.',
    },
  },

  // Describe a job you would like to do in the future. (Part 2)
  'work-p2': {
    'pursue my passion': {
      vi: 'Tôi muốn theo đuổi đam mê vẽ',
      role: 'plus',
      patterns: ['hab-try', 'exp-always', 'op-believe'],
      hint: 'I try to pursue my passion for drawing every day.',
    },
    'gain experience': {
      vi: 'Tôi đang tích luỹ kinh nghiệm qua việc thực tập',
      role: 'plus',
      patterns: ['hab-try', 'hab-tend', 'exp-last-time'],
      hint: 'I try to gain experience through internships.',
    },
    'job satisfaction': {
      vi: 'Công việc đó sẽ cho tôi nhiều niềm vui',
      role: 'plus',
      patterns: ['op-think', 'res-advantage', 'cause-due-to'],
      hint: 'I think this job would give me a lot of job satisfaction.',
    },
    'a decent salary': {
      vi: 'Lương lúc đầu có thể không cao',
      role: 'minus',
      patterns: ['op-think', 'res-advantage', 'conc-despite'],
      hint: 'I think it may not pay a decent salary at first.',
    },
    'career prospects': {
      vi: 'Ngành đó có triển vọng tốt',
      role: 'plus',
      patterns: ['op-think', 'res-easier', 'cause-because-of'],
      hint: 'I think this field has great career prospects.',
    },
    'a supportive working environment': {
      vi: 'Tôi muốn làm ở nơi đồng nghiệp hỗ trợ nhau',
      role: 'plus',
      patterns: ['hab-enjoy', 'res-help', 'con-compared'],
      hint: 'I would really enjoy a supportive working environment.',
    },
    'a good work-life balance': {
      vi: 'Tôi muốn có thời gian cho gia đình',
      role: 'plus',
      patterns: ['op-important-me', 'res-easier', 'conc-despite'],
      hint: 'A good work-life balance is really important to me.',
    },
  },

  // Where is your hometown, and what is it like?
  'home-1': {
    'a peaceful atmosphere': {
      vi: 'Quê tôi có bầu không khí yên bình',
      role: 'plus',
      patterns: ['op-think', 'hab-enjoy', 'op-find'],
      hint: 'I think my hometown has a peaceful atmosphere.',
    },
    'be famous for': {
      vi: 'Quê tôi nổi tiếng với biển',
      role: 'fact',
      patterns: ['op-think', 'cause-reason', 'op-believe'],
      hint: 'I think my hometown is famous for its beaches.',
    },
    'local specialities': {
      vi: 'Ở đó có nhiều đặc sản',
      role: 'plus',
      patterns: ['hab-enjoy', 'op-find', 'con-compared'],
      hint: 'I really enjoy the local specialities there.',
    },
    'a close-knit community': {
      vi: 'Mọi người sống gắn bó với nhau',
      role: 'plus',
      patterns: ['op-think', 'op-important-me', 'con-compared'],
      hint: 'I think it has a close-knit community.',
    },
    'job opportunities': {
      vi: 'Ở đó ít cơ hội việc làm',
      role: 'minus',
      patterns: ['op-think', 'cause-because-of', 'conc-despite'],
      hint: "I think there aren't many job opportunities there.",
    },
    'the cost of living': {
      vi: 'Chi phí sinh hoạt thấp',
      role: 'plus',
      patterns: ['op-think', 'op-find', 'con-compared'],
      hint: 'I think the cost of living is quite low.',
    },
    'a fast pace of life': {
      vi: 'Ở đó không có nhịp sống hối hả như thành phố',
      role: 'plus',
      patterns: ['hab-used', 'op-find', 'con-compared'],
      hint: "I'm not used to a fast pace of life like in big cities.",
    },
  },

  // What do you like most about living there?
  'home-2': {
    'a close-knit community': {
      vi: 'Tôi thích hàng xóm gắn bó với nhau',
      role: 'plus',
      patterns: ['op-think', 'op-important-me', 'con-compared'],
      hint: 'I think the close-knit community is the best part.',
    },
    'local specialities': {
      vi: 'Tôi thích đặc sản ở đó',
      role: 'plus',
      patterns: ['hab-enjoy', 'op-find', 'con-compared'],
      hint: 'I really enjoy the local specialities.',
    },
    'a peaceful atmosphere': {
      vi: 'Tôi thích sự yên bình',
      role: 'plus',
      patterns: ['hab-enjoy', 'op-find', 'res-help'],
      hint: 'I really enjoy the peaceful atmosphere.',
    },
    'be famous for': {
      vi: 'Nơi đó nổi tiếng với chợ đêm',
      role: 'fact',
      patterns: ['op-think', 'cause-reason', 'op-believe'],
      hint: 'I think it is famous for its night market.',
    },
    'the cost of living': {
      vi: 'Chi phí sinh hoạt rẻ',
      role: 'plus',
      patterns: ['op-think', 'op-find', 'con-compared'],
      hint: 'I think the cost of living is much lower than in Hanoi.',
    },
    'job opportunities': {
      vi: 'Điều tôi không thích là ít việc làm',
      role: 'minus',
      patterns: ['op-think', 'cause-because-of', 'conc-despite'],
      hint: 'I think the only problem is the lack of job opportunities.',
    },
    'a fast pace of life': {
      vi: 'Ở đó không có nhịp sống hối hả',
      role: 'plus',
      patterns: ['hab-used', 'op-find', 'con-compared'],
      hint: "I'm not used to a fast pace of life, so I like the quiet there.",
    },
  },

  // Why do many young people move to big cities?
  'home-3': {
    'job opportunities': {
      vi: 'Thành phố có nhiều cơ hội việc làm',
      role: 'plus',
      patterns: ['op-think', 'cause-because-of', 'cause-due-to'],
      hint: 'I think big cities offer more job opportunities.',
    },
    'the cost of living': {
      vi: 'Nhưng chi phí sinh hoạt cao',
      role: 'minus',
      patterns: ['op-think', 'cause-because-of', 'conc-despite'],
      hint: 'I think the cost of living in big cities is very high.',
    },
    'a fast pace of life': {
      vi: 'Nhịp sống hối hả khiến nhiều người mệt',
      role: 'minus',
      patterns: ['hab-used', 'op-find', 'res-difficult'],
      hint: 'Many young people get used to a fast pace of life quickly.',
    },
    'a peaceful atmosphere': {
      vi: 'Họ rời xa bầu không khí yên bình của quê',
      role: 'fact',
      patterns: ['op-think', 'hab-enjoy', 'conc-despite'],
      hint: 'I think they miss the peaceful atmosphere of their hometown.',
    },
    'a close-knit community': {
      vi: 'Họ rời xa cộng đồng gắn bó',
      role: 'fact',
      patterns: ['op-think', 'op-important-me', 'conc-despite'],
      hint: 'I think they leave behind a close-knit community.',
    },
    'local specialities': {
      vi: 'Thành phố có món ăn từ khắp nơi',
      role: 'fact',
      patterns: ['hab-enjoy', 'op-find', 'con-compared'],
      hint: 'In the city, I really enjoy local specialities from every region.',
    },
    'be famous for': {
      vi: 'Thành phố lớn nổi tiếng với trường đại học tốt',
      role: 'plus',
      patterns: ['op-think', 'cause-reason', 'op-believe'],
      hint: 'I think big cities are famous for their good universities.',
    },
  },

  // Describe a place in your hometown that you like to visit. (Part 2)
  'home-p2': {
    'a peaceful atmosphere': {
      vi: 'Nơi đó có bầu không khí yên bình',
      role: 'effect',
      patterns: ['hab-enjoy', 'op-find', 'res-help'],
      hint: 'I really enjoy the peaceful atmosphere there.',
    },
    'be famous for': {
      vi: 'Nơi đó nổi tiếng với cảnh hoàng hôn',
      role: 'fact',
      patterns: ['op-think', 'cause-reason', 'op-believe'],
      hint: 'I think the place is famous for its sunsets.',
    },
    'local specialities': {
      vi: 'Tôi thường ăn đặc sản ở đó',
      role: 'plus',
      patterns: ['hab-enjoy', 'op-find', 'con-compared'],
      hint: 'I really enjoy trying local specialities there.',
    },
    'a close-knit community': {
      vi: 'Người bán hàng ở đó rất thân thiết với nhau',
      role: 'plus',
      patterns: ['op-think', 'op-important-me', 'con-compared'],
      hint: 'I think the sellers there are a close-knit community.',
    },
    'a fast pace of life': {
      vi: 'Tôi đến đó để thoát khỏi nhịp sống hối hả',
      role: 'cause',
      patterns: ['hab-used', 'op-find', 'res-difficult'],
      hint: "I'm not used to a fast pace of life, so I go there to relax.",
    },
    'the cost of living': {
      vi: 'Đồ ăn ở đó rẻ vì chi phí sinh hoạt thấp',
      role: 'fact',
      patterns: ['op-think', 'op-find', 'con-compared'],
      hint: 'I think the cost of living there is low, so food is cheap.',
    },
    'job opportunities': {
      vi: 'Nơi đó tạo việc làm cho người dân',
      role: 'fact',
      patterns: ['op-think', 'cause-because-of', 'conc-despite'],
      hint: 'I think the place creates job opportunities for local people.',
    },
  },

  // What do you do to stay healthy?
  'health-1': {
    'stay in shape': {
      vi: 'Tôi chạy bộ để giữ dáng',
      role: 'plus',
      patterns: ['hab-try', 'hab-tend', 'exp-always'],
      hint: 'I try to stay in shape by running.',
    },
    'a balanced diet': {
      vi: 'Tôi ăn uống cân bằng',
      role: 'plus',
      patterns: ['op-important-me', 'res-help', 'conc-despite'],
      hint: 'A balanced diet is really important to me.',
    },
    'get enough sleep': {
      vi: 'Tôi cố ngủ đủ giấc',
      role: 'plus',
      patterns: ['hab-try', 'op-important-to', 'exp-last-time'],
      hint: 'I try to get enough sleep every night.',
    },
    'make exercise a habit': {
      vi: 'Tôi biến tập thể dục thành thói quen',
      role: 'plus',
      patterns: ['hab-try', 'exp-always', 'exp-younger'],
      hint: 'I try to make exercise a habit.',
    },
    'a sedentary lifestyle': {
      vi: 'Tôi ngồi học cả ngày, ít vận động',
      role: 'minus',
      patterns: ['op-think', 'res-difficult', 'conc-despite'],
      hint: 'I think I have a sedentary lifestyle because I study all day.',
    },
    'lack motivation': {
      vi: 'Đôi khi tôi thiếu động lực',
      role: 'minus',
      patterns: ['op-think', 'hab-tend', 'exp-last-time'],
      hint: 'I think I sometimes lack motivation in winter.',
    },
    'raise awareness of': {
      vi: 'Tôi chia sẻ để bạn bè hiểu về ăn uống lành mạnh',
      role: 'fact',
      patterns: ['hab-try', 'op-important-to', 'op-believe'],
      hint: 'I try to raise awareness of healthy eating among my friends.',
    },
  },

  // Why do many people find it hard to exercise regularly?
  'health-2': {
    'lack motivation': {
      vi: 'Nhiều người thiếu động lực',
      role: 'cause',
      patterns: ['op-think', 'hab-tend', 'exp-last-time'],
      hint: 'I think many people lack motivation after work.',
    },
    'a sedentary lifestyle': {
      vi: 'Lối sống ít vận động làm người ta lười',
      role: 'cause',
      patterns: ['op-think', 'cause-because-of', 'res-difficult'],
      hint: 'I think a sedentary lifestyle makes people lazy.',
    },
    'make exercise a habit': {
      vi: 'Biến tập luyện thành thói quen thì dễ hơn',
      role: 'plus',
      patterns: ['hab-try', 'exp-always', 'op-believe'],
      hint: "I try to make exercise a habit, but it isn't easy.",
    },
    'get enough sleep': {
      vi: 'Họ không ngủ đủ nên quá mệt',
      role: 'cause',
      patterns: ['op-think', 'op-important-to', 'exp-last-time'],
      hint: "I think people who don't get enough sleep feel too tired.",
    },
    'stay in shape': {
      vi: 'Ai cũng muốn giữ dáng nhưng khó',
      role: 'effect',
      patterns: ['hab-try', 'hab-tend', 'exp-always'],
      hint: "I try to stay in shape, but I'm often busy.",
    },
    'a balanced diet': {
      vi: 'Ăn uống cân bằng cũng giúp có sức tập',
      role: 'fact',
      patterns: ['op-think', 'res-help', 'conc-despite'],
      hint: 'I think a balanced diet gives people more energy.',
    },
    'raise awareness of': {
      vi: 'Cần giúp mọi người hiểu lợi ích của thể dục',
      role: 'plus',
      patterns: ['op-think', 'op-important-to', 'op-believe'],
      hint: 'I think schools should raise awareness of the benefits of exercise.',
    },
  },

  // Should governments do more to improve public health?
  'health-3': {
    'raise awareness of': {
      vi: 'Chính phủ nên nâng cao nhận thức về sức khoẻ',
      role: 'plus',
      patterns: ['op-think', 'op-important-to', 'op-believe'],
      hint: 'I think governments should raise awareness of healthy habits.',
    },
    'a balanced diet': {
      vi: 'Chính phủ có thể khuyến khích ăn uống cân bằng',
      role: 'plus',
      patterns: ['op-think', 'res-help', 'conc-despite'],
      hint: 'I think governments can promote a balanced diet in schools.',
    },
    'stay in shape': {
      vi: 'Công viên miễn phí giúp người dân giữ dáng',
      role: 'plus',
      patterns: ['op-think', 'op-important-to', 'exp-always'],
      hint: 'I think free parks help people stay in shape.',
    },
    'a sedentary lifestyle': {
      vi: 'Nhiều người có lối sống ít vận động',
      role: 'minus',
      patterns: ['op-think', 'cause-because-of', 'res-difficult'],
      hint: 'I think many office workers have a sedentary lifestyle.',
    },
    'lack motivation': {
      vi: 'Người dân thiếu động lực tự thay đổi',
      role: 'minus',
      patterns: ['op-think', 'hab-tend', 'exp-last-time'],
      hint: 'I think people often lack motivation to change on their own.',
    },
    'make exercise a habit': {
      vi: 'Chương trình cộng đồng giúp tập thể dục thành thói quen',
      role: 'plus',
      patterns: ['op-think', 'exp-always', 'op-believe'],
      hint: 'I think community programmes help people make exercise a habit.',
    },
    'get enough sleep': {
      vi: 'Người dân cũng cần được nhắc ngủ đủ',
      role: 'fact',
      patterns: ['op-think', 'op-important-to', 'exp-last-time'],
      hint: 'I think people also need to get enough sleep.',
    },
  },

  // Describe a healthy habit you started. (Part 2)
  'health-p2': {
    'get enough sleep': {
      vi: 'Tôi bắt đầu ngủ đủ 8 tiếng',
      role: 'plus',
      patterns: ['hab-try', 'op-important-to', 'exp-last-time'],
      hint: 'I try to get enough sleep, about eight hours a night.',
    },
    'make exercise a habit': {
      vi: 'Tôi biến việc chạy buổi sáng thành thói quen',
      role: 'plus',
      patterns: ['hab-try', 'exp-always', 'exp-younger'],
      hint: 'I try to make exercise a habit by running every morning.',
    },
    'stay in shape': {
      vi: 'Nhờ vậy tôi giữ được dáng',
      role: 'effect',
      patterns: ['hab-try', 'hab-tend', 'exp-always'],
      hint: 'I try to stay in shape for my health.',
    },
    'a balanced diet': {
      vi: 'Tôi cũng ăn uống cân bằng hơn',
      role: 'plus',
      patterns: ['op-important-me', 'res-help', 'conc-despite'],
      hint: 'A balanced diet is really important to me now.',
    },
    'lack motivation': {
      vi: 'Lúc đầu tôi thiếu động lực',
      role: 'minus',
      patterns: ['op-think', 'hab-tend', 'exp-last-time'],
      hint: 'I think I lacked motivation at the beginning.',
    },
    'a sedentary lifestyle': {
      vi: 'Tôi bắt đầu vì lối sống quá ít vận động',
      role: 'cause',
      patterns: ['op-think', 'cause-because-of', 'res-difficult'],
      hint: 'I think my sedentary lifestyle was the reason I started.',
    },
    'raise awareness of': {
      vi: 'Tôi rủ bạn bè cùng làm để họ hiểu thêm',
      role: 'fact',
      patterns: ['hab-try', 'op-important-to', 'op-believe'],
      hint: 'I try to raise awareness of this habit among my friends.',
    },
  },

  // Do you do anything to protect the environment?
  'env-1': {
    'cut down on': {
      vi: 'Tôi cố giảm dùng túi ni lông',
      role: 'plus',
      patterns: ['hab-try', 'hab-tend', 'exp-last-time'],
      hint: 'I try to cut down on plastic bags.',
    },
    'single-use plastic': {
      vi: 'Đồ nhựa dùng một lần là vấn đề lớn',
      role: 'minus',
      patterns: ['op-think', 'hab-used', 'conc-despite'],
      hint: 'I think single-use plastic is a big problem.',
    },
    'public transport': {
      vi: 'Tôi đi phương tiện công cộng',
      role: 'plus',
      patterns: ['op-think', 'res-easier', 'con-compared'],
      hint: 'I think public transport is better for the environment.',
    },
    'take responsibility for': {
      vi: 'Tôi tự chịu trách nhiệm với rác của mình',
      role: 'fact',
      patterns: ['hab-try', 'op-important-to', 'op-believe'],
      hint: 'I try to take responsibility for my own rubbish.',
    },
    'have a huge impact on': {
      vi: 'Việc nhỏ cũng có tác động lớn',
      role: 'effect',
      patterns: ['op-think', 'cause-reason', 'op-believe'],
      hint: 'I think small actions can have a huge impact on the planet.',
    },
    'air pollution': {
      vi: 'Tôi đi xe đạp để giảm ô nhiễm không khí',
      role: 'minus',
      patterns: ['op-think', 'cause-due-to', 'con-compared'],
      hint: 'I think cycling can reduce air pollution.',
    },
    'strict regulations': {
      vi: 'Trường tôi có quy định nghiêm về rác',
      role: 'fact',
      patterns: ['op-think', 'cause-because-of', 'conc-despite'],
      hint: 'I think my school has strict regulations on rubbish.',
    },
  },

  // What is the biggest environmental problem in your country?
  'env-2': {
    'air pollution': {
      vi: 'Ô nhiễm không khí ở các thành phố lớn',
      role: 'cause',
      patterns: ['op-think', 'cause-due-to', 'con-compared'],
      hint: 'I think air pollution is the biggest problem.',
    },
    'have a huge impact on': {
      vi: 'Nó ảnh hưởng lớn đến sức khoẻ',
      role: 'effect',
      patterns: ['op-think', 'cause-reason', 'op-believe'],
      hint: 'I think it has a huge impact on our health.',
    },
    'public transport': {
      vi: 'Cần thêm phương tiện công cộng',
      role: 'plus',
      patterns: ['op-think', 'res-easier', 'con-compared'],
      hint: 'I think we need more public transport.',
    },
    'single-use plastic': {
      vi: 'Đồ nhựa dùng một lần ở khắp nơi',
      role: 'minus',
      patterns: ['op-think', 'hab-used', 'cause-due-to'],
      hint: 'I think single-use plastic is everywhere.',
    },
    'cut down on': {
      vi: 'Mọi người nên bớt đi xe máy',
      role: 'plus',
      patterns: ['op-think', 'hab-tend', 'exp-last-time'],
      hint: 'I think people should cut down on motorbikes.',
    },
    'strict regulations': {
      vi: 'Cần có quy định nghiêm hơn',
      role: 'plus',
      patterns: ['op-think', 'cause-because-of', 'conc-despite'],
      hint: 'I think we need strict regulations on factories.',
    },
    'take responsibility for': {
      vi: 'Các nhà máy phải chịu trách nhiệm',
      role: 'fact',
      patterns: ['op-think', 'op-important-to', 'op-believe'],
      hint: 'I think factories should take responsibility for the smoke.',
    },
  },

  // Who should be responsible for protecting the environment: individuals or governments?
  'env-3': {
    'take responsibility for': {
      vi: 'Mỗi người phải chịu trách nhiệm với thói quen của mình',
      role: 'fact',
      patterns: ['op-think', 'op-important-to', 'op-believe'],
      hint: 'I think everyone should take responsibility for their own habits.',
    },
    'strict regulations': {
      vi: 'Chính phủ có thể đặt ra quy định nghiêm',
      role: 'plus',
      patterns: ['op-think', 'cause-because-of', 'conc-despite'],
      hint: 'I think governments can introduce strict regulations.',
    },
    'public transport': {
      vi: 'Chính phủ nên đầu tư phương tiện công cộng',
      role: 'plus',
      patterns: ['op-think', 'res-easier', 'con-compared'],
      hint: 'I think governments should invest in public transport.',
    },
    'have a huge impact on': {
      vi: 'Luật lệ có tác động lớn hơn việc của một người',
      role: 'effect',
      patterns: ['op-think', 'cause-reason', 'op-believe'],
      hint: 'I think laws have a huge impact on how people behave.',
    },
    'cut down on': {
      vi: 'Mỗi người có thể bớt dùng nhựa',
      role: 'plus',
      patterns: ['hab-try', 'hab-tend', 'exp-last-time'],
      hint: 'I try to cut down on plastic at home.',
    },
    'single-use plastic': {
      vi: 'Cấm đồ nhựa dùng một lần là việc của chính phủ',
      role: 'minus',
      patterns: ['op-think', 'hab-used', 'cause-due-to'],
      hint: 'I think governments should ban single-use plastic.',
    },
    'air pollution': {
      vi: 'Một người không thể tự giải quyết ô nhiễm không khí',
      role: 'minus',
      patterns: ['op-think', 'cause-due-to', 'con-compared'],
      hint: "I think one person can't solve air pollution alone.",
    },
  },

  // Describe a time you saw a lot of rubbish in a public place. (Part 2)
  'env-p2': {
    'single-use plastic': {
      vi: 'Có rất nhiều chai nhựa dùng một lần',
      role: 'minus',
      patterns: ['op-think', 'hab-used', 'cause-due-to'],
      hint: 'I think most of the rubbish was single-use plastic.',
    },
    'take responsibility for': {
      vi: 'Không ai muốn chịu trách nhiệm dọn rác',
      role: 'fact',
      patterns: ['op-think', 'op-important-to', 'op-believe'],
      hint: 'I think nobody wanted to take responsibility for the mess.',
    },
    'have a huge impact on': {
      vi: 'Rác ảnh hưởng lớn tới cảnh đẹp ở đó',
      role: 'effect',
      patterns: ['op-think', 'cause-reason', 'op-believe'],
      hint: 'I think the rubbish had a huge impact on the view.',
    },
    'cut down on': {
      vi: 'Từ hôm đó tôi bớt dùng đồ nhựa',
      role: 'plus',
      patterns: ['hab-try', 'hab-tend', 'exp-last-time'],
      hint: 'I try to cut down on plastic since that day.',
    },
    'strict regulations': {
      vi: 'Nơi đó cần quy định nghiêm hơn',
      role: 'plus',
      patterns: ['op-think', 'cause-because-of', 'conc-despite'],
      hint: 'I think the beach needs strict regulations.',
    },
    'public transport': {
      vi: 'Tôi đến đó bằng xe buýt',
      role: 'fact',
      patterns: ['op-think', 'res-easier', 'con-compared'],
      hint: 'I think public transport was the easiest way to get there.',
    },
    'air pollution': {
      vi: 'Người ta còn đốt rác gây ô nhiễm không khí',
      role: 'minus',
      patterns: ['op-think', 'cause-due-to', 'con-compared'],
      hint: 'I think burning the rubbish caused air pollution too.',
    },
  },
};

/** The uses of one question, or none yet (C-01 then lists no phrase for the chunks path). */
export const usesFor = (lessonId: string): Record<string, PhraseUse> => PHRASE_USES[lessonId] ?? {};
