// Content for db/seed-content.js.
//
// Articles are educational and non-clinical, written to safe-messaging
// guidance (no method detail, help options always offered). Paragraphs are
// separated by a blank line — the views split the body on blank lines.
//
// Support contacts are inserted UNPUBLISHED: an administrator must confirm
// each number, set "last verified", and publish it from Admin → Support.

// Opening words of the short placeholder articles from the original seed. An
// existing article whose body still starts with one of these is upgraded to
// the full version below; anything edited in the admin is left alone.
const legacyResourceBodies = [
  'Stress is a normal response to pressure. This is general educational information',
  'Anxiety can show up as worry, restlessness or physical tension.',
  'Self-care includes rest, connection, movement and asking for help.',
];

const resources = [
  {
    title: 'Understanding Stress',
    category: 'stress',
    summary: 'What stress is, how it shows up in your body and mind, and practical ways to bring it down.',
    body: `Stress is your body's response to pressure. When you face a deadline, a difficult conversation or money worries, your body releases hormones such as adrenaline and cortisol that make you more alert and ready to act. In short bursts this is useful: it helps you focus and get things done.

Problems start when stress doesn't switch off. Long-term stress can wear you down physically and emotionally. Common signs include headaches, tight shoulders, a racing heart, trouble sleeping, changes in appetite, irritability, difficulty concentrating, and feeling constantly "on edge" or overwhelmed.

A helpful first step is to notice what is causing the pressure. Try writing down the situations that leave you tense this week. Some will be within your control (how you plan your time), some partly (how you respond to a difficult person), and some not at all (the economy, other people's choices). Put your energy into the first two groups.

Simple things make a real difference. Break big tasks into small steps and do the first one today. Take short breaks — even five minutes of walking or stretching lowers tension. Slow breathing (in for four counts, out for six) signals to your body that it is safe. Protect your sleep, eat regularly, and limit caffeine and alcohol, which can make stress feel worse.

Talking helps too. Sharing what you are carrying with a friend, family member, mentor or faith leader can make problems feel smaller and may bring new ideas for solving them.

If stress is affecting your sleep, work, studies or relationships for weeks at a time, or you are using alcohol or other substances to cope, it is a good idea to speak to a health worker or counsellor. This article is general information, not a substitute for professional advice.`,
  },
  {
    title: 'Coping with Anxiety',
    category: 'anxiety',
    summary: 'Understanding anxious feelings, grounding techniques that work in the moment, and when to seek help.',
    body: `Everyone feels anxious sometimes — before an exam, an interview or an important decision. Anxiety is the mind's alarm system, warning us of possible danger. For some people the alarm becomes too sensitive and goes off often, even when there is no real threat.

Anxiety can affect your thoughts ("What if something goes wrong?"), your body (fast heartbeat, sweating, shaking, stomach upset, shallow breathing) and your behaviour (avoiding places, people or tasks that feel stressful). Avoidance brings short-term relief but often makes anxiety stronger over time.

When anxiety rises, grounding can help bring you back to the present. Try the 5-4-3-2-1 exercise: name five things you can see, four you can touch, three you can hear, two you can smell and one you can taste. Or breathe slowly — in through your nose for four counts, hold for two, and out through your mouth for six. Repeat for a few minutes.

It also helps to look at anxious thoughts more closely. Ask yourself: What evidence do I have for this worry? What would I say to a friend who had this thought? What is the most likely outcome, not just the worst one? Writing worries down, or setting aside a short "worry time" each day, can stop them filling your whole day.

Day-to-day habits matter: regular sleep, physical activity, cutting back on caffeine and energy drinks, and gradually facing situations you have been avoiding, one small step at a time.

Panic attacks — sudden waves of intense fear with a pounding heart, dizziness or a feeling of choking — are frightening but not dangerous in themselves, and they pass. If you have chest pain or are unsure what is happening, seek medical help to rule out other causes.

If anxiety is stopping you from doing the things you need or want to do, please speak to a health worker or counsellor. Anxiety is very treatable, and you do not have to manage it alone.`,
  },
  {
    title: 'Caring for Your Well-being',
    category: 'self-care',
    summary: 'Small, sustainable habits that support emotional health — and why self-care is not selfish.',
    body: `Self-care means the everyday things you do to look after your body, mind and relationships. It is not about expensive treats or doing everything perfectly. It is about small, steady habits that help you cope with life's pressures.

Start with the basics. Aim for regular sleep and wake times. Eat regular meals, including fruit and vegetables where you can. Drink water. Move your body in a way you enjoy — walking, dancing, football, gardening or stretching all count.

Connection is one of the strongest protectors of mental health. Spend time with people who make you feel accepted. A short phone call, a shared meal or sitting with a friend can lift your mood. If you feel isolated, consider joining a group — a church or mosque community, a sports club, a study group or a volunteering project.

Make room for things that give you a sense of meaning or enjoyment: music, prayer, reading, creating something, or helping others. Even fifteen minutes a day matters.

Set boundaries. It is okay to say no to extra commitments when you are already stretched. Protect some time that is just for rest.

Notice your warning signs. Everyone has early signs that they are struggling — sleeping badly, withdrawing from people, snapping at others, losing interest in things. When you spot them, it is a cue to slow down and ask for support.

Self-care is not selfish. Looking after yourself makes you better able to look after others. And sometimes the most important act of self-care is reaching out for help.`,
  },
  {
    title: 'Recognising Low Mood and Depression',
    category: 'depression',
    summary: 'The difference between a bad week and depression, common signs, and steps toward feeling better.',
    body: `Everyone has days when they feel sad, flat or unmotivated. Low mood is a normal reaction to disappointment, loss or stress, and it usually lifts within a few days or weeks.

Depression is different. It is a common health condition in which low mood or loss of interest lasts for most of the day, nearly every day, for two weeks or more, and makes it hard to manage daily life. It is not a sign of weakness, laziness or a lack of faith, and it is not something you can simply "snap out of".

Common signs include: feeling sad, empty or hopeless; losing interest in things you used to enjoy; sleeping much more or much less than usual; changes in appetite or weight; tiredness and low energy; difficulty concentrating or making decisions; feeling worthless or guilty; moving or speaking more slowly, or feeling restless; and pulling away from family and friends. Some people also experience unexplained aches and pains.

There are steps that can help. Try to keep a simple daily routine — getting up at the same time, eating, and stepping outside. Do one small activity you used to enjoy, even if you don't feel like it; motivation often follows action rather than coming first. Gentle physical activity can improve mood. Stay in contact with at least one person you trust, and tell them how you are really feeling.

Depression is treatable. Talking therapies, support from a counsellor and, in some cases, medication prescribed by a qualified health worker help many people recover. A clinic or hospital is a good place to start the conversation.

Sometimes depression brings thoughts that life is not worth living. If you are having thoughts of ending your life, please reach out now — talk to someone you trust, contact a support service listed on this site, or go to your nearest hospital. You deserve support, and things can get better.`,
  },
  {
    title: 'Better Sleep, Better Mood',
    category: 'sleep',
    summary: 'How sleep and mental health affect each other, and practical habits for more restful nights.',
    body: `Sleep and mental health are closely linked. Poor sleep can make you more irritable, anxious and low, and harder to concentrate. In turn, stress and worry can make it difficult to fall or stay asleep. Improving sleep is one of the most effective things you can do for your well-being.

Most adults need around seven to nine hours of sleep a night; teenagers usually need more. Quality matters as much as quantity.

Keep a regular rhythm. Going to bed and getting up at roughly the same time every day — including weekends — helps set your body clock. If you must nap, keep it short (under 30 minutes) and before mid-afternoon.

Wind down. Give yourself 30 to 60 minutes before bed to slow down: dim the lights, read, pray, listen to calm music or do some gentle stretching. Put your phone away — bright screens and endless scrolling keep the brain alert.

Make your sleeping space work for you. Keep it as dark, quiet and cool as you can. If you share a room, earplugs or a cloth over the eyes can help.

Watch what you take in. Caffeine (in coffee, tea, energy drinks and some soft drinks) can stay in your system for many hours, so avoid it from the afternoon. Alcohol may make you sleepy at first but disturbs sleep later in the night. Heavy meals close to bedtime can also keep you awake.

If you can't sleep, don't lie in bed worrying. After about 20 minutes, get up, do something calm in low light, and return when you feel sleepy. Keeping a notebook by the bed to write down worries can help clear your mind.

If sleep problems continue for several weeks, or you snore loudly and wake up exhausted, talk to a health worker. Ongoing sleep difficulties can be a sign of stress, depression or a physical health issue that deserves attention.`,
  },
  {
    title: 'Managing Exam and Academic Pressure',
    category: 'students',
    summary: 'Practical ways for students to study well, handle pressure from others, and keep perspective.',
    body: `Exams, assignments and expectations from family can put students under a lot of pressure. Some pressure can motivate you, but too much can lead to stress, poor sleep and losing confidence in yourself.

Plan rather than panic. Write down every exam and deadline, then work backwards to make a realistic study timetable. Break subjects into small topics and tick them off as you go. Seeing progress reduces anxiety.

Study in focused blocks. Many students find that 25 to 45 minutes of focused study followed by a 5 to 10 minute break works better than long hours of tired reading. Test yourself with past papers and practice questions instead of only re-reading notes. Explaining a topic to a friend is a powerful way to learn it.

Look after your body. Late-night cramming often backfires because memory depends on sleep. Eat regular meals, drink water, and move your body each day — even a short walk can clear your head.

Talk about expectations. Pressure from parents, guardians or sponsors can feel heavy. Calmly sharing your plan and your progress can help them understand your effort. If you are struggling with a subject, speak to a lecturer, teacher or tutor early rather than waiting.

Keep perspective. One exam does not define your worth or your whole future. Many successful people have repeated a year, changed course or found a different path.

Watch for warning signs: being unable to sleep, feeling constantly tearful or hopeless, losing interest in everything, or thinking about harming yourself. If you notice these, please talk to someone you trust or a counsellor at your school, college or university, or contact a support service on this site.`,
  },
  {
    title: 'Coping with Grief and Loss',
    category: 'grief',
    summary: 'Understanding grief after losing someone or something important, and how to look after yourself.',
    body: `Grief is the natural response to losing someone or something important to us. It often follows a death, but people can also grieve the end of a relationship, a job, their health, a home or a hoped-for future.

There is no right way to grieve and no fixed timetable. Grief can bring sadness, numbness, anger, guilt, relief, confusion and longing — sometimes all in one day. It can also affect your body, causing tiredness, poor sleep, changes in appetite and difficulty concentrating. Feelings often come in waves and may be stirred up by anniversaries, holidays or familiar places.

Funerals, mourning periods and family gatherings can be a source of comfort and community. They can also be exhausting, and the support may fade once the formal mourning ends. It is common to feel the loss more deeply weeks or months later, when others have returned to normal life.

Things that may help: allow yourself to feel what you feel without judging it; talk about the person or what you have lost with someone who will listen; keep up basic routines such as eating and sleeping; and find your own ways to remember, such as prayer, visiting a grave, writing a letter or looking at photographs.

Be patient with yourself. Grief does not mean "getting over" a loss but gradually learning to carry it. Many people find that, over time, the pain becomes less sharp and they can remember with love as well as sadness.

Sometimes grief becomes stuck or overwhelming. If months have passed and you cannot function day to day, feel that life has lost all meaning, or are using alcohol or other substances to cope, please speak to a counsellor, faith leader or health worker. If you are having thoughts of ending your life, reach out for help straight away using the contacts on this site.`,
  },
  {
    title: 'Healthy Relationships and Boundaries',
    category: 'relationships',
    summary: 'What healthy relationships look like, how to set boundaries, and recognising warning signs of abuse.',
    body: `The people around us have a big effect on how we feel. Healthy relationships — with partners, family, friends and colleagues — can be a source of comfort, confidence and joy. Unhealthy ones can leave us anxious, drained and unsure of ourselves.

Healthy relationships are built on respect, trust, honesty and good communication. Each person can share their views, spend time with others, make their own choices and say no without fear. Disagreements happen, but they are worked through without threats, insults or violence.

Boundaries are the limits we set to protect our well-being — for example, how much time we can give, what topics we are comfortable discussing, or how we expect to be spoken to. Setting a boundary can be as simple as: "I can't lend money right now," or "I'm happy to talk, but not when you're shouting." Use a calm, clear tone, and remember that you are responsible for your own boundaries, not for other people's reactions to them.

Warning signs of an unhealthy or abusive relationship include: a person checking your phone or controlling who you see; constant criticism or humiliation; extreme jealousy; controlling your money; pressuring you into sexual activity; threats; and any form of physical violence. Abuse can happen to anyone, of any gender or age, and it is never the fault of the person being abused.

If you feel unsafe, trust that feeling. Talk to someone you trust, and contact the police or a support service listed on this site. If you are in immediate danger, contact emergency services.

If you are worried about a friend, listen without judging, let them know you believe them, and gently share where they can find help. Respect their choices — leaving an abusive relationship can be complicated and dangerous, and they know their own situation best.`,
  },
  {
    title: 'How to Support a Friend Who Is Struggling',
    category: 'supporting-others',
    summary: 'What to say, what to avoid, and how to help someone take the next step toward support.',
    body: `When someone you care about is going through a hard time, it can be difficult to know what to do. You do not need to be an expert. Often the most helpful thing is simply being there.

Notice the signs. A friend may seem withdrawn, tired, irritable or unusually quiet. They may stop coming to activities they used to enjoy, or say things like "What's the point?" or "Everyone would be better off without me."

Start the conversation. Choose a private, relaxed moment and say what you have noticed: "I've noticed you seem down lately. How are you really doing?" Be prepared for them to say "I'm fine" at first. Let them know you are there whenever they want to talk.

Listen more than you speak. Give them your full attention, and let them share at their own pace. Avoid jumping in with solutions, comparing their situation to yours, or saying things like "Just think positive" or "Others have it worse." Phrases such as "That sounds really hard" and "Thank you for telling me" show that you care.

Encourage support. Gently suggest talking to a counsellor, health worker or support service, and offer practical help — finding a contact, going with them to an appointment, or sitting with them while they make a call.

Ask directly about suicide if you are worried. Asking "Are you thinking about ending your life?" does not put the idea in someone's head; it shows you are willing to talk about it and can bring relief. If the answer is yes, do not leave them alone if they are in immediate danger, and help them contact a crisis service or go to the nearest hospital straight away.

Look after yourself too. Supporting someone can be emotionally demanding. You do not have to do it alone — share the load with other trusted people, and make time for your own rest and support.`,
  },
  {
    title: 'Alcohol, Substances and Your Mental Health',
    category: 'substance-use',
    summary: 'How alcohol and drugs affect mood, signs that use is becoming a problem, and where to start.',
    body: `Many people drink alcohol or use other substances to relax, to fit in, or to cope with stress, sadness or difficult memories. In the short term it may seem to help. Over time, it often makes mental health worse.

Alcohol is a depressant: it slows down the brain. After the initial lift, it can deepen low mood and anxiety, disturb sleep, and make problems harder to deal with. Cannabis, especially in strong forms or with heavy use, can increase anxiety and paranoia and is linked to more serious mental health problems in some people. Other drugs carry risks of dependence, overdose and lasting harm.

Signs that use may be becoming a problem include: needing more to get the same effect; drinking or using to cope with feelings; feeling unable to relax or have fun without it; missing school, work or responsibilities; spending money you need on it; friends or family expressing concern; and feeling unwell, shaky or anxious when you stop.

If you want to cut down, start by noticing when, where and why you drink or use. Set clear limits, have alcohol-free days, and avoid situations where you feel pressured. Find other ways to manage stress, such as exercise, talking to someone, prayer or a hobby. Spend time with people who support your goals.

Stopping suddenly after heavy, long-term drinking or some drug use can be dangerous. If you have been using heavily, speak to a health worker before stopping so it can be done safely.

Asking for help is a sign of strength. Clinics, hospitals, counsellors and support groups can help people reduce or stop use and deal with the feelings underneath it. You do not have to wait until things are very bad to reach out.`,
  },
  {
    title: 'Looking After Your Mind Online',
    category: 'digital-wellbeing',
    summary: 'How social media can affect mood and self-esteem, and simple habits for healthier screen time.',
    body: `Phones and social media help us stay connected, learn and be entertained. They can also affect how we feel about ourselves — often without us noticing.

Online, people tend to share the best moments of their lives. Constantly comparing your everyday life to other people's highlights can leave you feeling that you are not good enough, not successful enough or not having enough fun. Endless scrolling can also eat into sleep, study and time with people in person.

Check in with yourself. After using an app, ask: "Do I feel better or worse than before?" If certain accounts regularly leave you feeling low, anxious or angry, it is okay to mute, unfollow or block them. Follow people and pages that inspire, teach or make you laugh.

Set some limits. Turn off non-essential notifications. Keep your phone out of the bedroom, or at least away from your bed, and avoid screens for the last half hour before sleep. Try phone-free meals or set times of day when you are offline.

Be careful what you share. Think before posting personal details, photos or your location. Once something is online, it can be difficult to remove.

Cyberbullying — threats, insults, spreading rumours or sharing private images without permission — is never acceptable. If it happens to you, do not respond in anger. Save evidence with screenshots, block the person, use the platform's reporting tools, and tell someone you trust. In serious cases, such as threats or the sharing of intimate images, you can report it to the police.

Used well, technology can support your mental health — through good information, helpful communities and staying in touch with the people you love.`,
  },
  {
    title: 'Coping with Financial Stress',
    category: 'stress',
    summary: 'Money worries are a common cause of stress. Practical steps to regain some control and protect your well-being.',
    body: `Worrying about money is one of the most common causes of stress. Rising prices, unemployment, school fees, debt and supporting extended family can all feel overwhelming. Money worries can affect sleep, relationships and self-esteem.

You are not alone, and struggling with money is not a personal failure. Many people are under similar pressure, even if they don't talk about it.

Face the numbers gently. Avoiding bills or messages from lenders can make anxiety grow. Set aside a calm time to write down what comes in and what goes out each month. Seeing the full picture, even if it is difficult, is the first step to making a plan.

Prioritise essentials. Rent, food, transport, utilities and school fees come first. Look for small savings that add up, such as buying in bulk with others, reducing talk-time and data bundles, or cooking at home.

Be cautious with borrowing. Quick loans and informal lenders with very high interest can trap people in a cycle of debt. If you already owe money, speak to lenders early about a repayment plan you can manage.

Talk about it. Share your worries with someone you trust. Discussing money openly with a partner or family can reduce conflict and help you plan together. It is also okay to explain to relatives that you cannot support everyone right now.

Look after yourself through the pressure. Keep up the low-cost things that support your mental health: sleep, walks, time with friends, prayer or reflection.

If money worries leave you feeling hopeless or having thoughts of harming yourself, please reach out to someone you trust or a support service listed on this site. Financial problems can be worked through, and support is available.`,
  },
];

// Unpublished until an administrator confirms each number. Do not publish a
// contact you have not personally verified.
const supportContacts = [
  {
    name: 'Ambulance (Zambia)',
    description: 'Emergency medical help.',
    phone: '992',
    isEmergency: 1,
  },
  {
    name: 'Zambia Police',
    description: 'Report a crime or get help if you are in immediate danger.',
    phone: '999',
    isEmergency: 1,
  },
  {
    name: 'Lifeline Zambia',
    description: 'Free, confidential telephone counselling and support.',
    phone: '933',
    isEmergency: 0,
  },
  {
    name: 'Childline Zambia',
    description: 'Free, confidential support for children and young people.',
    phone: '116',
    isEmergency: 0,
  },
  {
    name: 'Chainama Hills College Hospital',
    description: "Zambia's national specialist psychiatric hospital, in Lusaka. Outpatient and inpatient mental health care.",
    isEmergency: 0,
  },
];

// ---------------------------------------------------------------------------
// Demo community content (only inserted with --demo). Demo accounts get a
// random password and cannot be signed in to.
// ---------------------------------------------------------------------------

const demoUsers = [
  { key: 'thandi', displayName: 'Thandi', email: 'demo.thandi@example.com', role: 'user' },
  { key: 'mwila', displayName: 'Mwila K.', email: 'demo.mwila@example.com', role: 'user' },
  { key: 'chanda', displayName: 'Chanda', email: 'demo.chanda@example.com', role: 'user' },
  { key: 'naledi', displayName: 'Naledi', email: 'demo.naledi@example.com', role: 'user' },
  { key: 'bwalya', displayName: 'Bwalya M.', email: 'demo.bwalya@example.com', role: 'user' },
  { key: 'joseph', displayName: 'Joseph', email: 'demo.joseph@example.com', role: 'user' },
  { key: 'peer', displayName: 'Safe Space Peer Support', email: 'demo.peersupport@example.com', role: 'support' },
];

// hoursAgo spreads content over the past few weeks so the feed looks natural.
const demoPosts = [
  {
    author: 'mwila',
    displayMode: 'anonymous',
    hoursAgo: 520,
    title: 'Final year stress is getting to me',
    body: `I'm in my final year and between my dissertation, exams and looking for work, I feel like I'm drowning. I lie awake thinking about everything I haven't done.

My family keeps asking about my plans after graduation and I don't have an answer. Has anyone else been through this? How did you cope?`,
    comments: [
      { author: 'chanda', displayMode: 'name', hoursAgo: 515, body: "I felt exactly the same last year. What helped me was writing a list every evening of just three things to do the next day. Not everything — just three. It made it feel possible again." },
      { author: 'peer', displayMode: 'name', hoursAgo: 510, body: "Thank you for sharing this — final year really is a lot. Breaking work into small steps, like Chanda said, can help. If the sleeplessness carries on, your institution's counselling service is a good place to talk it through. The article 'Managing Exam and Academic Pressure' in Resources has some practical ideas too." },
      { author: 'mwila', displayMode: 'anonymous', hoursAgo: 490, body: "Thank you both. I tried the three-things list today and actually finished two. Small win." },
    ],
  },
  {
    author: 'thandi',
    displayMode: 'name',
    hoursAgo: 430,
    title: 'Small things that helped my mood this month',
    body: `I wanted to share something positive. I've had a rough few months, but a few small changes have helped:

Going for a 20-minute walk every morning before work. Putting my phone in another room at night. Calling my sister on Sundays instead of just texting.

None of it fixed everything, but I feel more like myself. What small things help you?`,
    comments: [
      { author: 'naledi', displayMode: 'name', hoursAgo: 425, body: 'Love this. For me it is music — I made a playlist of songs that calm me down and I play it on the bus.' },
      { author: 'bwalya', displayMode: 'anonymous', hoursAgo: 410, body: "Gardening! Even just a few tomato plants outside the door. Watching something grow helps." },
      { author: 'joseph', displayMode: 'name', hoursAgo: 400, body: 'The phone in another room thing is so true. I sleep much better since I started doing that.' },
    ],
  },
  {
    author: 'bwalya',
    displayMode: 'anonymous',
    hoursAgo: 340,
    title: 'Lost my mother three months ago',
    body: `My mother passed away three months ago. At the funeral everyone was around, but now it feels like everyone has moved on and I'm still stuck.

Some days I'm fine and other days I can't get out of bed. Is this normal?`,
    comments: [
      { author: 'thandi', displayMode: 'name', hoursAgo: 335, body: "I'm so sorry for your loss. What you're describing sounds very normal to me. When my father died, the hardest time was a few months later, when people stopped checking in. Be gentle with yourself." },
      { author: 'peer', displayMode: 'name', hoursAgo: 330, body: "We're very sorry about your mother. Grief often comes in waves like this, and many people find the months after the funeral the hardest. The 'Coping with Grief and Loss' article may help. If the difficult days start to outnumber the okay ones, talking to a counsellor or faith leader can really help — you don't have to carry this alone." },
      { author: 'bwalya', displayMode: 'anonymous', hoursAgo: 300, body: "Thank you. It helps to know I'm not the only one. I'm going to talk to my pastor this week." },
    ],
  },
  {
    author: 'naledi',
    displayMode: 'name',
    hoursAgo: 260,
    title: 'Panic attacks on the bus',
    body: `For the past few weeks I've been getting sudden panic on my way to work — heart racing, can't breathe properly, feel like I need to get off immediately. I'm starting to dread the journey.

Has anyone dealt with this? I'm thinking of seeing someone about it.`,
    comments: [
      { author: 'joseph', displayMode: 'name', hoursAgo: 255, body: "I used to get this. Slow breathing helped me a lot — breathing out longer than you breathe in. It doesn't stop it straight away but it takes the edge off." },
      { author: 'peer', displayMode: 'name', hoursAgo: 250, body: "That sounds really frightening, and seeing someone is a good idea. A health worker can check there's nothing physical going on, and anxiety like this responds well to support. The grounding exercise in 'Coping with Anxiety' can be done quietly on a bus." },
      { author: 'chanda', displayMode: 'anonymous', hoursAgo: 240, body: 'Sending you strength. You are not alone in this.' },
    ],
  },
  {
    author: 'joseph',
    displayMode: 'name',
    hoursAgo: 180,
    title: 'How do I talk to my friend who has gone quiet?',
    body: `My closest friend has stopped replying to messages and doesn't come to football anymore. When I saw him last week he looked really tired and said he's "just busy".

I'm worried but I don't want to push him away. How do I start that conversation?`,
    comments: [
      { author: 'thandi', displayMode: 'name', hoursAgo: 175, body: "Maybe invite him to something low-pressure, just the two of you, like a walk or a meal. People often open up more side by side than face to face." },
      { author: 'peer', displayMode: 'name', hoursAgo: 170, body: "It's kind of you to notice. You could say something like, 'I've missed you and I've noticed you seem tired lately. How are you really doing?' Then mainly listen. If you're ever worried about his safety, it's okay to ask him directly. Our article 'How to Support a Friend Who Is Struggling' covers this step by step." },
      { author: 'joseph', displayMode: 'name', hoursAgo: 120, body: "Update: we went for a walk and he told me he's been having a hard time since losing his job. He agreed to talk to someone. Thank you all." },
    ],
  },
  {
    author: 'chanda',
    displayMode: 'anonymous',
    hoursAgo: 110,
    title: "Can't switch off at night",
    body: `Every night I get into bed and my mind starts going through everything — work, money, what people think of me. I end up on my phone until 2am and wake up exhausted.

Any tips that have actually worked for people?`,
    comments: [
      { author: 'mwila', displayMode: 'anonymous', hoursAgo: 105, body: "Writing everything down before bed helps me. It's like taking the thoughts out of my head and putting them on paper so I don't have to hold them." },
      { author: 'naledi', displayMode: 'name', hoursAgo: 100, body: 'Getting up if I cannot sleep after a while, and doing something boring in low light, helped me more than lying there.' },
      // This comment is hidden by moderation (see demoModeration) — it
      // promotes an unverified "cure", which the community guidelines forbid.
      { key: 'hiddenRemedy', author: 'bwalya', displayMode: 'name', hoursAgo: 96, status: 'hidden', body: 'Forget doctors, there is a herbal mixture that cures sleeplessness and stress in one week guaranteed. Message me and I will sell you some.' },
    ],
  },
  {
    author: 'thandi',
    displayMode: 'anonymous',
    hoursAgo: 60,
    title: 'Feeling lonely after moving to a new city',
    body: `I moved to Lusaka for work two months ago and I don't really know anyone. Weekends are the hardest. I talk to family on the phone but it's not the same.

How do people make friends as adults?`,
    comments: [
      { key: 'reportedComment', author: 'joseph', displayMode: 'name', hoursAgo: 55, body: 'Join a church or a sports group. That is how I met most of my friends when I moved.' },
      { author: 'naledi', displayMode: 'name', hoursAgo: 50, body: 'Volunteering helped me. You meet people while doing something meaningful, so there is less pressure to make conversation.' },
    ],
  },
  {
    author: 'peer',
    displayMode: 'name',
    hoursAgo: 24,
    title: 'Welcome — please read before posting',
    body: `Welcome to the Safe Space community. This is a place to share experiences and support one another with kindness.

Please read the community guidelines before posting. Be respectful, don't share anyone's personal details, and don't offer medical diagnoses or sell products. Posts are moderated, and you can report anything that worries you using the report link.

This community is not an emergency service. If you or someone else is in immediate danger, please use the contacts on the "Get help now" page.`,
    comments: [],
  },
];

// Check-ins are private to each user; these give demo accounts some history.
const demoCheckins = [
  { user: 'mwila', mood: 'low', daysAgo: 21, reflection: 'Behind on my dissertation. Could not sleep.' },
  { user: 'mwila', mood: 'okay', daysAgo: 14, reflection: 'Made a plan with my supervisor. Feels more manageable.' },
  { user: 'mwila', mood: 'good', daysAgo: 7, reflection: 'Finished a chapter.' },
  { user: 'thandi', mood: 'okay', daysAgo: 10, reflection: null },
  { user: 'thandi', mood: 'good', daysAgo: 3, reflection: 'Morning walks are helping.' },
  { user: 'naledi', mood: 'very_low', daysAgo: 12, reflection: 'Another panic attack on the way to work.' },
  { user: 'naledi', mood: 'okay', daysAgo: 5, reflection: 'Booked an appointment at the clinic.' },
  { user: 'joseph', mood: 'great', daysAgo: 2, reflection: 'My friend is getting help.' },
];

// One handled report (comment hidden, logged) and one open report for the
// moderation queue.
const demoModeration = {
  actioned: {
    reporter: 'naledi',
    comment: 'hiddenRemedy',
    reason: 'Selling an unverified "cure" and telling people to avoid doctors.',
    action: 'hide',
    notes: 'Hidden: promotes an unverified treatment and sales (community guidelines).',
  },
  open: {
    reporter: 'mwila',
    comment: 'reportedComment',
    reason: 'Not sure this is harmful, but it assumes everyone is religious. Flagging for a moderator to check.',
  },
};

// Conversations with the admins. One answered, one waiting for a reply.
const demoMessages = [
  {
    user: 'naledi',
    subject: 'Looking for a counsellor near me',
    body: "Hi, I've been having panic attacks on my way to work. Do you know where I can talk to a counsellor in Lusaka? I don't know where to start.",
    hoursAgo: 230,
    replies: [
      { fromAdmin: true, hoursAgo: 200, body: "Hi Naledi, thank you for reaching out — that took courage. A good first step is your nearest clinic or the University Teaching Hospital, where a health worker can refer you to counselling. Lifeline Zambia also offers free, confidential telephone support. The 'Coping with Anxiety' guide has techniques you can use on the bus in the meantime." },
      { fromAdmin: false, hoursAgo: 180, body: 'Thank you so much. I have booked an appointment at the clinic for next week.' },
      { fromAdmin: true, hoursAgo: 170, body: "That's great to hear. We're here if you need anything else." },
    ],
  },
  {
    user: 'mwila',
    subject: 'Can I delete my old check-ins?',
    body: "I'd like to remove some check-ins from last year. Is that possible, and is anything kept after I delete them?",
    hoursAgo: 30,
    replies: [],
  },
];

module.exports = { demoMessages, legacyResourceBodies, resources, supportContacts, demoUsers, demoPosts, demoCheckins, demoModeration };
