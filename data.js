/* =========================================================
   PETAL 2027 — Schema (10 Areas / 58 Pages) & Sample Data
   ========================================================= */

window.PETAL_THEMES = [
  { id: 'rose-petal', name: 'Rose Petal', sub: 'Blush · Matcha · Gold', swatches: ['#B54866', '#3F6A4F', '#C89B4F'] },
  { id: 'matcha-garden', name: 'Matcha Garden', sub: 'Sage · Rose · Gold', swatches: ['#2F5D46', '#C15B78', '#C49546'] },
  { id: 'peach-blossom', name: 'Peach Blossom', sub: 'Coral · Sage · Honey', swatches: ['#C85A45', '#477054', '#C8943A'] },
  { id: 'berry-velvet', name: 'Berry Velvet', sub: 'Plum · Moss · Antique', swatches: ['#8C2F54', '#496F56', '#C39144'] },
  { id: 'warm-terracotta', name: 'Warm Terracotta', sub: 'Clay · Olive · Amber', swatches: ['#B34B32', '#4E6C47', '#C38A38'] },
  { id: 'midnight-plum', name: 'Midnight Plum', sub: 'Dark Mode · Velvet Rose', swatches: ['#191117', '#E87A9A', '#7CC494'] }
];

window.PETAL_CURRENCIES = ['$', '£', '€', '₹', 'A$', 'C$'];

window.PETAL_AREAS = [
  {
    id: 'today', num: '01', name: 'Today', icon: '☀', demoOpen: true,
    pages: [
      { id: 'my-day', name: 'My Day' },
      { id: 'statistics', name: 'Statistics' }
    ]
  },
  {
    id: 'plan', num: '02', name: 'Plan', icon: '◷', demoOpen: false,
    pages: [
      { id: 'day', name: 'Day' },
      { id: 'week', name: 'Week' },
      { id: 'month', name: 'Month' },
      { id: 'year', name: 'Year 2027' },
      { id: 'brain-dump', name: 'Brain Dump' },
      { id: 'focus-timer', name: 'Focus Timer' },
      { id: 'countdowns', name: 'Countdowns' }
    ]
  },
  {
    id: 'dreams', num: '03', name: 'Dreams', icon: '✦', demoOpen: true,
    pages: [
      { id: 'vision-board', name: 'Vision Board' },
      { id: 'year-plan', name: 'Year Plan' },
      { id: 'someday', name: 'Someday' },
      { id: 'kind-words', name: 'Kind Words' },
      { id: 'letters', name: 'Letters to Future Me' },
      { id: 'wishlist', name: 'Wishlist' }
    ]
  },
  {
    id: 'money', num: '04', name: 'Money', icon: '◈', demoOpen: true,
    pages: [
      { id: 'budget', name: 'Budget' },
      { id: 'bills', name: 'Bills & Subs' },
      { id: 'savings-jars', name: 'Savings Jars' },
      { id: 'net-worth', name: 'Net Worth' },
      { id: 'debt-free', name: 'Debt-Free' },
      { id: 'no-spend', name: 'No-Spend' }
    ]
  },
  {
    id: 'health', num: '05', name: 'Health', icon: '❀', demoOpen: true,
    pages: [
      { id: 'habits', name: 'Habits' },
      { id: 'meals', name: 'Meals' },
      { id: 'movement', name: 'Movement' },
      { id: 'routines', name: 'Routines' },
      { id: 'sleep', name: 'Sleep' },
      { id: 'cycle', name: 'Cycle' }
    ]
  },
  {
    id: 'mind', num: '06', name: 'Mind', icon: '☽', demoOpen: false,
    pages: [
      { id: 'mood', name: 'Mood' },
      { id: 'gratitude', name: 'Gratitude' },
      { id: 'diary', name: 'One-Line Diary' },
      { id: 'therapy', name: 'Therapy Notes' },
      { id: 'calm', name: 'Calm Toolkit' },
      { id: 'worry-box', name: 'Worry Box' }
    ]
  },
  {
    id: 'grow', num: '07', name: 'Grow', icon: '✧', demoOpen: false,
    pages: [
      { id: 'books', name: 'Books' },
      { id: 'watch-play', name: 'Watch & Play' },
      { id: 'courses', name: 'Courses' },
      { id: 'saved-ideas', name: 'Saved Ideas' },
      { id: 'skill-paths', name: 'Skill Paths' },
      { id: 'brand-kit', name: 'Brand Kit' },
      { id: 'side-hustle', name: 'Side Hustle' },
      { id: 'income-streams', name: 'Income Streams' },
      { id: 'networking', name: 'Networking' }
    ]
  },
  {
    id: 'people', num: '08', name: 'People', icon: '♡', demoOpen: false,
    pages: [
      { id: 'my-people', name: 'My People' },
      { id: 'birthdays', name: 'Birthdays' },
      { id: 'gift-ideas', name: 'Gift Ideas' },
      { id: 'parties', name: 'Parties' },
      { id: 'date-ideas', name: 'Date Ideas' }
    ]
  },
  {
    id: 'adventures', num: '09', name: 'Adventures', icon: '✈', demoOpen: false,
    pages: [
      { id: 'places', name: 'Places' },
      { id: 'trip-plans', name: 'Trip Plans' },
      { id: 'packing', name: 'Packing' },
      { id: 'memories', name: 'Memories' },
      { id: 'weekend', name: 'Weekend Ideas' }
    ]
  },
  {
    id: 'home', num: '10', name: 'Home', icon: '⌂', demoOpen: false,
    pages: [
      { id: 'cleaning', name: 'Cleaning' },
      { id: 'fix-it', name: 'Fix-It' },
      { id: 'car', name: 'Car' },
      { id: 'pets', name: 'Pets' },
      { id: 'plants', name: 'Plants' },
      { id: 'passwords', name: 'Passwords' }
    ]
  }
];

window.petalDefaultData = function() {
  return {
    settings: {
      name: 'Maya',
      theme: 'rose-petal',
      currency: '$',
      wordOfYear: 'Radiance',
      pin: '2027'
    },
    today: {
      bigThree: [
        { id: 'b1', text: 'Finish Q1 creative portfolio refresh', done: true },
        { id: 'b2', text: '30-min Pilates sculpt & sunlit walk', done: false },
        { id: 'b3', text: 'Transfer $150 to Kyoto Blossom Jar', done: false }
      ],
      todos: [
        { id: 't1', text: 'Pick up fresh peonies & matcha powder', done: true },
        { id: 't2', text: 'Reply to Sofia about Sunday brunch', done: false },
        { id: 't3', text: 'Prep overnight chia berry oats', done: false },
        { id: 't4', text: 'Read 25 pages before bed', done: false }
      ],
      dayPlan: [
        { id: 'dp1', time: '07:30', text: 'Matcha latte & 10-min morning pages', done: true },
        { id: 'dp2', time: '09:00', text: 'Deep work block — Client design deck', done: true },
        { id: 'dp3', time: '12:30', text: 'Warm salmon avocado bowl + sunlight walk', done: false },
        { id: 'dp4', time: '15:00', text: 'Reformer Pilates studio session', done: false },
        { id: 'dp5', time: '19:30', text: 'Silk skincare ritual & herbal rose tea', done: false }
      ],
      water: 5,
      mood: 'Radiant'
    },
    plan: {
      weekFocus: 'Soft discipline: protect mornings, hydrate deeply, finish before 5 PM.',
      weekTasks: {
        Mon: [{ id: 'w1', text: 'Weekly reset & grocery order', done: true }],
        Tue: [{ id: 'w2', text: 'Pilates + shoot aesthetic desk reel', done: true }],
        Wed: [{ id: 'w3', text: 'Mid-week budget check-in', done: false }],
        Thu: [{ id: 'w4', text: 'Coffee date with Elena at 4 PM', done: false }],
        Fri: [{ id: 'w5', text: 'Wrap projects + cozy movie night', done: false }],
        Sat: [{ id: 'w6', text: 'Farmers market & floral arranging', done: false }],
        Sun: [{ id: 'w7', text: 'Everything shower + 2027 vision review', done: false }]
      },
      calMonth: 0,
      calEvents: {
        '2027-01-04': ['New Year Reset Dinner'],
        '2027-01-11': ['Pilates Workshop'],
        '2027-01-18': ['Sofia Birthday Brunch'],
        '2027-01-24': ['Monthly Budget Review'],
        '2027-02-14': ['Galentine Floral Night'],
        '2027-03-20': ['Spring Equinox Ritual']
      },
      yearMonths: [
        { m: 'Jan', theme: 'Gentle Reset', goal: 'Build 7 AM morning ritual' },
        { m: 'Feb', theme: 'Self-Love', goal: 'Save $800 in Emergency Jar' },
        { m: 'Mar', theme: 'Spring Bloom', goal: 'Complete 30-day Pilates streak' },
        { m: 'Apr', theme: 'Wanderlust', goal: 'Kyoto Cherry Blossom Trip' },
        { m: 'May', theme: 'Creative Flow', goal: 'Launch digital stationery shop' },
        { m: 'Jun', theme: 'Golden Energy', goal: 'Run 10K with joy' },
        { m: 'Jul', theme: 'Slow Summer', goal: 'Read 3 summer novels' },
        { m: 'Aug', theme: 'Abundance', goal: 'Hit $5,000 savings milestone' },
        { m: 'Sep', theme: 'Fresh Chapter', goal: 'Start French conversational class' },
        { m: 'Oct', theme: 'Cozy Rituals', goal: 'Host autumn candlelit dinner' },
        { m: 'Nov', theme: 'Gratitude', goal: 'Complete 30-day gratitude jar' },
        { m: 'Dec', theme: 'Celebration', goal: 'Debt-free & peaceful year close' }
      ],
      brainDump: [
        { id: 'bd1', text: 'Try making homemade strawberry matcha syrup' },
        { id: 'bd2', text: 'Organize linen closet with cedar sachets' },
        { id: 'bd3', text: 'Book dentist cleaning for February' }
      ],
      focusMinutes: 175,
      focusLog: [
        { id: 'fl1', label: 'Portfolio Layout', mins: 25, date: 'Today' },
        { id: 'fl2', label: 'Monthly Finances', mins: 25, date: 'Yesterday' }
      ],
      countdowns: [
        { id: 'cd1', title: 'Kyoto Cherry Blossoms', date: '2027-04-06', style: 'c1', emoji: '🌸' },
        { id: 'cd2', title: 'Spring Half Marathon', date: '2027-05-18', style: 'c2', emoji: '🌿' },
        { id: 'cd3', title: 'Sofia’s Birthday Dinner', date: '2027-02-19', style: 'c3', emoji: '🕯' }
      ]
    },
    dreams: {
      visionBoard: [
        { id: 'vb1', title: 'Kyoto in April', caption: 'Slow mornings under pink sakura petals', cat: 'Travel', pin: 'washi', grad: 'linear-gradient(135deg,#E68AA4,#F7C6CF,#F2D4A7)', emoji: '🌸', img: '' },
        { id: 'vb2', title: 'Sunlit Studio Desk', caption: 'Calm workspace, fresh peonies & matcha', cat: 'Home', pin: 'flower', grad: 'linear-gradient(135deg,#4B785B,#8EB69B,#E6C994)', emoji: '🪴', img: '' },
        { id: 'vb3', title: 'Strong & Graceful', caption: 'Pilates 4x/week & glowing skin energy', cat: 'Wellness', pin: 'washi', grad: 'linear-gradient(135deg,#C85E7A,#E59FB1,#C89B4F)', emoji: '🩰', img: '' },
        { id: 'vb4', title: '$10k Freedom Fund', caption: 'Calm finances, zero money anxiety', cat: 'Career', pin: 'flower', grad: 'linear-gradient(135deg,#9E4761,#D18397,#E6BE8A)', emoji: '✨', img: '' },
        { id: 'vb5', title: 'Slow Sunday Reads', caption: '24 books read with rose chamomile tea', cat: 'Soft Life', pin: 'washi', grad: 'linear-gradient(135deg,#B8634B,#DF9B84,#EAD1A2)', emoji: '📖', img: '' },
        { id: 'vb6', title: 'Creative Side Studio', caption: 'Profitable passion business on my terms', cat: 'Career', pin: 'flower', grad: 'linear-gradient(135deg,#6A3E57,#B0698B,#D9AE6C)', emoji: '🎨', img: '' }
      ],
      yearPlan: [
        { id: 'yp1', q: 'Q1 · Foundation', goal: 'Consistent 7 AM wake-up & save $1,500', done: true },
        { id: 'yp2', q: 'Q2 · Expansion', goal: 'Kyoto trip + launch creative offer', done: false },
        { id: 'yp3', q: 'Q3 · Glow Up', goal: 'Complete 100 Pilates classes & 15 books', done: false },
        { id: 'yp4', q: 'Q4 · Harvest', goal: 'Hit $10K savings & host Friendsgiving', done: false }
      ],
      someday: [
        { id: 'sd1', text: 'Take a pottery wheel class in Lisbon', cat: 'Travel', done: false },
        { id: 'sd2', text: 'Write & print a family recipe keepsake book', cat: 'Creative', done: false },
        { id: 'sd3', text: 'Stay in a glass cabin under autumn stars', cat: 'Adventure', done: false }
      ],
      affirmations: [
        { id: 'af1', text: 'I move at the pace of peace, and everything meant for me arrives effortlessly.', fav: true },
        { id: 'af2', text: 'My daily small rituals quietly build an extraordinary life.', fav: true },
        { id: 'af3', text: 'I manage my money with grace, clarity, and calm confidence.', fav: false },
        { id: 'af4', text: 'Rest is productive; softness is my superpower.', fav: false }
      ],
      letters: [
        { id: 'lt1', title: 'To Myself on December 31, 2027', unlockDate: '2027-12-31', sealed: true, body: 'Dear Maya, I hope you are proud of how gently yet consistently you showed up this year. You kept your promises to yourself!' },
        { id: 'lt2', title: 'Open When You Need Courage', unlockDate: '2027-01-01', sealed: false, body: 'Remember how many things once felt scary that now feel like second nature. Take one tiny brave step today.' }
      ],
      wishlist: [
        { id: 'wl1', item: 'Silk Pillowcase Set (Rosewood)', price: 68, priority: 'Treat', bought: false },
        { id: 'wl2', item: 'Ceremonial Matcha Whisk Kit', price: 42, priority: 'High', bought: true },
        { id: 'wl3', item: 'Linen Carry-On Weekender Bag', price: 185, priority: 'Dream', bought: false }
      ]
    },
    money: {
      monthlyIncome: 4600,
      budgetCats: [
        { id: 'bc1', name: 'Home & Rent', planned: 1450, spent: 1450 },
        { id: 'bc2', name: 'Groceries & Matcha', planned: 480, spent: 315 },
        { id: 'bc3', name: 'Wellness & Pilates', planned: 220, spent: 165 },
        { id: 'bc4', name: 'Dining & Cafes', planned: 240, spent: 142 },
        { id: 'bc5', name: 'Savings & Investments', planned: 1150, spent: 950 },
        { id: 'bc6', name: 'Fun & Soft Treats', planned: 260, spent: 118 }
      ],
      bills: [
        { id: 'bl1', name: 'Apartment Rent', amount: 1450, due: '1st', paid: true },
        { id: 'bl2', name: 'Phone & Fiber Internet', amount: 95, due: '8th', paid: true },
        { id: 'bl3', name: 'Pilates Membership', amount: 149, due: '15th', paid: false },
        { id: 'bl4', name: 'Cloud Storage & Music', amount: 18, due: '22nd', paid: false }
      ],
      jars: [
        { id: 'jr1', name: 'Kyoto Blossom Trip', saved: 2150, target: 3000, tone: 'primary' },
        { id: 'jr2', name: 'Peace Emergency Fund', saved: 4200, target: 5000, tone: 'sage' },
        { id: 'jr3', name: 'Home Aesthetic Refresh', saved: 580, target: 1000, tone: 'primary' },
        { id: 'jr4', name: 'Holiday Gifts 2027', saved: 320, target: 600, tone: 'sage' }
      ],
      assets: [
        { id: 'as1', name: 'High-Yield Savings', amount: 8400 },
        { id: 'as2', name: 'Index Fund Portfolio', amount: 11200 },
        { id: 'as3', name: 'Checking Cushion', amount: 2150 }
      ],
      liabilities: [
        { id: 'lb1', name: 'Student Loan', amount: 4200 },
        { id: 'lb2', name: 'Credit Card (Auto-Pay)', amount: 340 }
      ],
      debts: [
        { id: 'db1', name: 'Student Loan — Tranche A', paid: 3800, total: 8000 },
        { id: 'db2', name: 'Laptop 0% Installment', paid: 900, total: 1200 }
      ],
      noSpend: [1,1,0,1,1,2,1,1,1,0,1,1,1,1,2,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0]
    },
    health: {
      habits: [
        { id: 'hb1', name: 'Morning Sunlight & Matcha', days: [1,1,1,1,1,0,0] },
        { id: 'hb2', name: '2L Water Hydration', days: [1,1,0,1,1,0,0] },
        { id: 'hb3', name: '30m Movement / Pilates', days: [1,0,1,1,0,0,0] },
        { id: 'hb4', name: 'Read 20 Pages', days: [1,1,1,1,1,0,0] },
        { id: 'hb5', name: 'Skincare & Silk Sleep', days: [1,1,1,0,1,0,0] }
      ],
      mealsWeek: [
        { day: 'Mon', b: 'Berry Chia Oats', l: 'Salmon Avocado Bowl', d: 'Lemon Herb Chicken' },
        { day: 'Tue', b: 'Avocado Sourdough', l: 'Miso Tofu Soup', d: 'Roasted Veggie Pasta' },
        { day: 'Wed', b: 'Greek Yogurt Parfait', l: 'Mediterranean Wrap', d: 'Honey Glazed Shrimp' },
        { day: 'Thu', b: 'Matcha Smoothie Bowl', l: 'Harvest Quinoa Salad', d: 'Thai Coconut Curry' },
        { day: 'Fri', b: 'Soft Scrambled Eggs', l: 'Caprese Panini', d: 'Homemade Margherita' }
      ],
      recipes: [
        { id: 'rc1', name: 'Iced Strawberry Matcha', time: '5 min', notes: 'Ceremonial matcha + crushed fresh strawberries + oat milk' },
        { id: 'rc2', name: 'Glow Salmon Rice Bowl', time: '18 min', notes: 'Crispy baked salmon, jasmine rice, avocado, cucumber, sesame' }
      ],
      shopping: [
        { id: 'sh1', text: 'Organic strawberries & blueberries', done: false },
        { id: 'sh2', text: 'Oat barista milk (2 cartons)', done: true },
        { id: 'sh3', text: 'Wild salmon fillets & avocados', done: false }
      ],
      fridge: [
        { id: 'fr1', item: 'Baby Spinach', status: 'Use Soon' },
        { id: 'fr2', item: 'Greek Yogurt', status: 'Fresh' },
        { id: 'fr3', item: 'Roasted Sweet Potatoes', status: 'Prepped' }
      ],
      movement: [
        { id: 'mv1', type: 'Reformer Pilates', mins: 45, feel: 'Energized', date: 'Today' },
        { id: 'mv2', type: 'Golden Hour Walk', mins: 35, feel: 'Peaceful', date: 'Yesterday' },
        { id: 'mv3', type: 'Slow Flow Yoga', mins: 30, feel: 'Grounded', date: '2 days ago' }
      ],
      morningRoutine: [
        { id: 'mr1', text: 'Open blinds + glass of lemon water', mins: 5, done: true },
        { id: 'mr2', text: 'SPF & Vitamin C glow skincare', mins: 7, done: true },
        { id: 'mr3', text: '5-minute stretch & set Big Three', mins: 8, done: false }
      ],
      eveningRoutine: [
        { id: 'er1', text: '10-minute kitchen & desk tidy', mins: 10, done: false },
        { id: 'er2', text: 'Chamomile tea + phone on nightstand', mins: 15, done: false },
        { id: 'er3', text: 'One-line diary & silk pillow', mins: 5, done: false }
      ],
      sleep: [
        { id: 'sl1', date: 'Last Night', bed: '22:45', wake: '06:45', hours: 8.0, rating: 5, note: 'Deep restful sleep' },
        { id: 'sl2', date: '2 Nights Ago', bed: '23:15', wake: '06:45', hours: 7.5, rating: 4, note: 'Read 30 pages first' }
      ],
      cycle: {
        day: 11,
        phase: 'Follicular',
        note: 'High creative energy, social clarity & glowing skin.',
        logs: [
          { id: 'cy1', date: 'Day 11', phase: 'Follicular', symptoms: 'High energy · Clear mind' },
          { id: 'cy2', date: 'Day 8', phase: 'Follicular', symptoms: 'Light workout · Hydrated' }
        ]
      }
    },
    mind: {
      moodLogs: [
        { id: 'md1', date: 'Today', mood: 'Radiant', energy: 8, note: 'Morning sunlight made everything feel effortless.' },
        { id: 'md2', date: 'Yesterday', mood: 'Calm', energy: 7, note: 'Slow afternoon tea & zero rush.' }
      ],
      gratitude: [
        { id: 'gr1', date: 'Today', items: ['Fresh pink peonies on my desk', 'Warm laugh with Sofia on voice note', 'Healthy strong body after Pilates'] },
        { id: 'gr2', date: 'Yesterday', items: ['Golden sunset walk', 'Quiet uninterrupted deep work', 'Cozy linen sheets'] }
      ],
      diary: [
        { id: 'dr1', date: 'Jan 12, 2027', line: 'Stopped to watch pink clouds over the park and felt completely at home in my life.' },
        { id: 'dr2', date: 'Jan 11, 2027', line: 'Made my best iced strawberry matcha yet and finished my design pitch early.' }
      ],
      therapy: [
        { id: 'th1', date: 'Jan 10, 2027', topic: 'Protecting boundaries without guilt', takeaway: 'A gentle no to extra work is a warm yes to my peace.' }
      ],
      calmAnchors: [
        { id: 'ca1', text: 'Place warm hands over heart & drop shoulders', done: false },
        { id: 'ca2', text: 'Brew rose chamomile tea & step outside for 3 mins', done: false },
        { id: 'ca3', text: 'Name 5 warm textures I can see right now', done: false }
      ],
      worries: [
        { id: 'wr1', text: 'Overthinking next month’s presentation timing' }
      ],
      releasedCount: 14
    },
    grow: {
      books: [
        { id: 'bk1', title: 'Pride and Prejudice', author: 'Jane Austen', status: 'Reading', pagesRead: 210, totalPages: 340, rating: 5 },
        { id: 'bk2', title: 'Atomic Habits', author: 'James Clear', status: 'Finished', pagesRead: 320, totalPages: 320, rating: 5 },
        { id: 'bk3', title: 'The Creative Act', author: 'Rick Rubin', status: 'Want to Read', pagesRead: 0, totalPages: 400, rating: 0 }
      ],
      watchPlay: [
        { id: 'wp1', title: 'Bridgerton', kind: 'Show', progress: 5, total: 8, rating: 5, release: 'Streaming Now' },
        { id: 'wp2', title: 'Past Lives', kind: 'Movie', progress: 0, total: 1, rating: 0, release: 'Watchlist' },
        { id: 'wp3', title: 'Stardew Valley Cozy Farm', kind: 'Game', progress: 14, total: 20, rating: 5, release: 'Playing' },
        { id: 'wp4', title: 'Little Women (2019)', kind: 'Movie', progress: 0, total: 1, rating: 5, release: 'Watchlist' }
      ],
      courses: [
        { id: 'cr1', title: 'Editorial Brand Design', platform: 'Studio Class', pct: 72 },
        { id: 'cr2', title: 'Conversational French A1', platform: 'Evening Audio', pct: 40 }
      ],
      savedIdeas: [
        { id: 'si1', title: 'Sunday Reset 60-Second Aesthetic Reel', cat: 'Content' },
        { id: 'si2', title: 'Pressed Flower Bookmark DIY Gift', cat: 'Craft' },
        { id: 'si3', title: 'Minimalist Capsule Wardrobe Checklist', cat: 'Style' }
      ],
      skills: [
        { id: 'sk1', name: 'Pilates Core Control', level: 'Intermediate', pct: 68 },
        { id: 'sk2', name: 'Watercolor Florals', level: 'Beginner+', pct: 45 }
      ],
      brandKit: {
        name: 'Studio Rose & Sage',
        fonts: 'Cormorant Garamond Italic + Plus Jakarta Sans',
        voice: 'Warm, sunlit, editorial, calm luxury, encouraging.',
        colors: ['#B54866', '#3F6A4F', '#C89B4F', '#FFF8F6', '#321F26']
      },
      sideHustle: [
        { id: 'shh1', title: 'Launch 2027 Aesthetic Templates', stage: 'In Progress' },
        { id: 'shh2', title: 'Design Pinterest Pin Collection', stage: 'Ideas' },
        { id: 'shh3', title: 'Set up Welcome Email Sequence', stage: 'Launched' }
      ],
      incomeStreams: [
        { id: 'is1', name: 'Full-Time Design Role', monthly: 3800 },
        { id: 'is2', name: 'Digital Templates Shop', monthly: 580 },
        { id: 'is3', name: 'UGC & Brand Collabs', monthly: 220 }
      ],
      networking: [
        { id: 'nw1', name: 'Claire Bennett', role: 'Art Director', last: 'Jan 8', note: 'Send updated spring lookbook' },
        { id: 'nw2', name: 'Hannah Sato', role: 'Ceramicist', last: 'Jan 3', note: 'Collab idea for studio photoshoot' }
      ]
    },
    people: {
      circle: [
        { id: 'pp1', name: 'Sofia Morales', rel: 'Best Friend', favs: 'Iced oat matcha · White peonies', last: '2 days ago' },
        { id: 'pp2', name: 'Mom', rel: 'Family', favs: 'Earl Grey tea · Gardening books', last: 'Yesterday' },
        { id: 'pp3', name: 'Elena Park', rel: 'Work Bestie', favs: 'Pistachio croissants · Vintage films', last: '4 days ago' }
      ],
      birthdays: [
        { id: 'bday1', name: 'Sofia Morales', date: '2027-02-19', idea: 'Diptyque Rose Candle' },
        { id: 'bday2', name: 'Mom', date: '2027-03-28', idea: 'Linen Apron + Bouquet' },
        { id: 'bday3', name: 'Elena Park', date: '2027-06-12', idea: 'Ceramic Matcha Bowl' }
      ],
      gifts: [
        { id: 'gf1', person: 'Sofia', item: 'Rosewood Travel Perfume', budget: 65, status: 'Bought' },
        { id: 'gf2', person: 'Mom', item: 'Botanical Tea Sampler', budget: 48, status: 'Idea' }
      ],
      parties: [
        { id: 'pt1', name: 'Galentine Floral & Mocktail Night', date: 'Feb 14, 2027', guests: 'Sofia, Elena, Maya, Chloe', vibe: 'Pink taper candles, tulip bar, berry tarts' }
      ],
      dates: [
        { id: 'dt1', text: 'Botanical garden stroll + picnic scones', cat: 'Outdoor', done: false },
        { id: 'dt2', text: 'Independent bookstore + latte swap', cat: 'Cozy', done: true },
        { id: 'dt3', text: 'Candlelight homemade pasta night', cat: 'Creative', done: false },
        { id: 'dt4', text: 'Solo museum morning & sketchbook', cat: 'Solo Date', done: false }
      ]
    },
    adventures: {
      places: [
        { id: 'pl1', name: 'Kyoto, Japan', tag: 'Dream Trip', visited: false },
        { id: 'pl2', name: 'Amalfi Coast, Italy', tag: 'Summer Bucket', visited: false },
        { id: 'pl3', name: 'Rosewood Conservatory Cafe', tag: 'Local Gem', visited: true }
      ],
      tripName: 'Kyoto Cherry Blossom Escape · April 2027',
      tripDays: [
        { id: 'td1', day: 'Day 1', plan: 'Arrive Kyoto · Check into machiya ryokan · Evening walk in Gion' },
        { id: 'td2', day: 'Day 2', plan: 'Philosopher’s Path sakura walk · Ceremonial matcha in Uji' },
        { id: 'td3', day: 'Day 3', plan: 'Arashiyama bamboo grove at sunrise · Pottery shopping' }
      ],
      packing: [
        { id: 'pk1', item: 'Passport & travel insurance PDF', cat: 'Docs', done: true },
        { id: 'pk2', item: 'Cream trench coat & silk scarf', cat: 'Clothes', done: false },
        { id: 'pk3', item: 'Mini SPF, lip oil & sheet masks', cat: 'Skincare', done: false },
        { id: 'pk4', item: 'Portable charger & universal adapter', cat: 'Tech', done: true }
      ],
      memories: [
        { id: 'mm1', date: 'Oct 2026', place: 'Autumn Orchard', story: 'Picked honeycrisp apples in golden light and baked warm cinnamon galette.' }
      ],
      weekends: [
        { id: 'wk1', text: 'Saturday sunrise farmers market + fresh bouquet styling' },
        { id: 'wk2', text: 'Bake rosemary focaccia & watch a comforting period drama' }
      ]
    },
    home: {
      cleaning: [
        { id: 'cl1', freq: 'Daily', text: 'Make bed + 5-min evening kitchen reset', done: true },
        { id: 'cl2', freq: 'Weekly', text: 'Fresh linen sheets & vacuum rugs', done: false },
        { id: 'cl3', freq: 'Monthly', text: 'Deep clean fridge shelves & dust plants', done: false }
      ],
      fixIt: [
        { id: 'fx1', item: 'Tighten brass bedroom door handle', priority: 'Low', done: false },
        { id: 'fx2', item: 'Replace warm LED bulb in reading lamp', priority: 'Done', done: true }
      ],
      car: [
        { id: 'car1', item: 'Oil & filter service', due: 'Mar 2027', status: 'Upcoming' },
        { id: 'car2', item: 'Tire pressure & rotation', due: 'Jan 2027', status: 'Done' }
      ],
      pet: {
        name: 'Mochi',
        kind: 'Cream British Shorthair Cat',
        vet: 'Annual checkup · May 14, 2027',
        tasks: [
          { id: 'pet1', text: 'Order freeze-dried salmon treats', done: true },
          { id: 'pet2', text: 'Brush coat & trim claws Sunday', done: false },
          { id: 'pet3', text: 'Refill ceramic water fountain filter', done: false }
        ]
      },
      plants: [
        { id: 'plt1', name: 'Monstera Deliciosa', light: 'Bright Indirect', every: 7, lastWatered: '3 days ago' },
        { id: 'plt2', name: 'String of Pearls', light: 'Sunny Sill', every: 12, lastWatered: '5 days ago' },
        { id: 'plt3', name: 'Olive Tree Mini', light: 'Direct Sun', every: 5, lastWatered: 'Yesterday' }
      ],
      passwords: [
        { id: 'pw1', site: 'Home Wi-Fi (Petal5G)', user: 'PetalHome', secret: 'RoseMatcha2027!' },
        { id: 'pw2', site: 'Pilates Studio Portal', user: 'maya@example.com', secret: 'GlowSoftly#99' }
      ]
    }
  };
};

window.petalBlankData = function() {
  const d = window.petalDefaultData();
  d.today.bigThree = [];
  d.today.todos = [];
  d.today.dayPlan = [];
  d.today.water = 0;
  d.plan.brainDump = [];
  d.plan.countdowns = [];
  d.dreams.visionBoard = [];
  d.dreams.someday = [];
  d.dreams.wishlist = [];
  d.money.budgetCats.forEach(c => { c.spent = 0; });
  d.money.noSpend = Array(30).fill(0);
  d.health.habits.forEach(h => { h.days = [0,0,0,0,0,0,0]; });
  d.mind.worries = [];
  d.home.passwords = [];
  return d;
};
