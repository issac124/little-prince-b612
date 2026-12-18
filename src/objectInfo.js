/**
 * Bilingual Story Encyclopedia for every clickable 3D object across all 9 planets + Little Prince.
 * Maps Blender / Three.js mesh names to rich, poetic storybook descriptions (中文 / English).
 */
export const OBJECT_INFO = {
  // --- The Little Prince ---
  little_prince: {
    icon: '👑',
    zh: {
      name: '小王子與金色圍巾',
      tag: '星際旅人',
      desc: '來自 B-612 小行星嘅金髮小王子，披住喺星風中飄揚嘅金色圍巾。佢帶住純真嘅好奇心離開家園，拜訪一個又一個大人嘅星球，只為尋找真正嘅朋友同愛嘅意義。',
      quote: '「所有大人最初都係細路仔，只係好少人仲記得。」',
    },
    en: {
      name: 'The Little Prince & Golden Scarf',
      tag: 'Star Traveler',
      desc: 'The golden-haired prince from Asteroid B-612, his yellow scarf fluttering in the starlight. He leaves home to explore the cosmos, questioning grown-up absurdities in search of true friendship.',
      quote: '“All grown-ups were once children… but only few of them remember it.”',
    },
  },

  // --- Asteroid B-612 ---
  b612_rose: {
    icon: '🌹',
    zh: {
      name: '玻璃罩下的玫瑰',
      tag: 'B-612 · 唯一嘅愛',
      desc: '一朵驕傲、愛撒嬌又口是心非嘅玫瑰。佢怕吹風，所以要求小王子每日夜晚幫佢蓋上玻璃罩。直到離開之後，小王子先明白佢藏喺四根刺背後嘅溫柔。',
      quote: '「正係因為你為你嘅玫瑰花費咗時間，先至令你嘅玫瑰變得咁重要。」',
    },
    en: {
      name: 'The Rose Under Glass',
      tag: 'B-612 · One of a Kind',
      desc: 'Proud, dramatic, and secretly tender—she asks for a glass globe each night to shield her from drafts. Only after leaving does the Prince understand the love hidden behind her four thorns.',
      quote: '“It is the time you have wasted for your rose that makes your rose so important.”',
    },
  },
  b612_volcano_active: {
    icon: '🌋',
    zh: {
      name: '兩座活火山',
      tag: 'B-612 · 每日早課',
      desc: 'B-612 上有兩座剛好去到小王子膝頭咁高嘅活火山。每日朝早佢都會用呢兩座活火山加熱早餐，仲每個星期細心清通煙囪，等佢哋溫和、規律咁燃燒。',
      quote: '「火山如果好好清通，就會溫和而規律咁燃燒，唔會突然爆發。」',
    },
    en: {
      name: 'Two Active Volcanoes',
      tag: 'B-612 · Morning Routine',
      desc: 'Knee-high active volcanoes that the Little Prince uses to warm his breakfast each morning—and sweeps out carefully every week so they burn gently without erupting.',
      quote: '“If they are well cleaned out, volcanoes burn slowly and steadily, without any eruptions.”',
    },
  },
  b612_volcano_extinct: {
    icon: '⛰️',
    zh: {
      name: '死火山',
      tag: 'B-612 · 以防萬一',
      desc: '除咗兩座活火山，B-612 仲有一座熄滅咗嘅死火山。但小王子依然每次都會順手清通佢，因為佢成日講：「邊個講得埋呢？」',
      quote: '「佢仲有一座死火山，不過佢話：『邊個講得埋呢！』所以佢一樣照清通。」',
    },
    en: {
      name: 'The Extinct Volcano',
      tag: 'B-612 · Just in Case',
      desc: 'Though this third volcano has long gone quiet, the Little Prince still sweeps it out faithfully—because, as he always says, “One never knows!”',
      quote: '“He also had one extinct volcano. But, as he said, ‘One never knows!’ So he cleaned out the extinct volcano, too.”',
    },
  },
  b612_chair: {
    icon: '🪑',
    zh: {
      name: '睇日落嘅小木櫈',
      tag: 'B-612 · 四十四次日落',
      desc: '因為 B-612 太細粒，小王子只要將張小木櫈向後移幾步，就可以再睇一次黃昏。喺佢最傷心嗰一日，佢一共睇咗四十四次日落。',
      quote: '「你知道嗎……當一個人好傷心嗰陣，就會特別鍾意睇日落。」',
    },
    en: {
      name: 'The Sunset Chair',
      tag: 'B-612 · 44 Sunsets',
      desc: 'Because B-612 is so tiny, moving this little wooden chair a few paces lets the Prince watch twilight all over again. One sorrowful day, he saw the sun set forty-four times.',
      quote: '“One loves the sunset, when one is so sad…”',
    },
  },
  b612_watering_can: {
    icon: '🚿',
    zh: {
      name: '花灑壺',
      tag: 'B-612 · 每日澆灌',
      desc: '小王子每日清早用來為玫瑰澆水嘅花灑壺。喺商人只係忙住數星星嗰陣，呢把花灑壺見證住咩先係真正嘅「照顧」同「責任」。',
      quote: '「我每日為佢澆水，用玻璃罩保護佢，仲聽佢訴苦或者吹牛。」',
    },
    en: {
      name: 'The Watering Can',
      tag: 'B-612 · Daily Devotion',
      desc: 'Used every morning to bring fresh water to the Rose. Unlike the Businessman who merely counts stars, this little watering can symbolizes true care and responsibility.',
      quote: '“I water my flower every day. I am of some use to my flower.”',
    },
  },
  b612_baobab: {
    icon: '🌱',
    zh: {
      name: '猴麵包樹幼苗',
      tag: 'B-612 · 必須及早拔除',
      desc: '猴麵包樹初長出來嗰陣同玫瑰苗好似，但如果唔及早分辨並拔除，佢哋龐大嘅樹根就會撐爆成粒細細粒嘅 B-612 星球！',
      quote: '「細路仔呀！小心猴麵包樹！」',
    },
    en: {
      name: 'Baobab Shoots',
      tag: 'B-612 · Hidden Danger',
      desc: 'Young baobab sprouts look deceptively like rosebushes—but if left unattended on such a tiny asteroid, their colossal roots would tear the whole planet to pieces!',
      quote: '“Children, watch out for the baobabs!”',
    },
  },
  b612_flora: {
    icon: '🌼',
    zh: {
      name: 'B-612 嘅青苔與小野花',
      tag: 'B-612 · 星球花園',
      desc: '點綴喺 B-612 溫暖泥土上嘅柔軟青苔同微光小野花，陪住小王子度過無數個靜謐嘅黃昏。',
      quote: '「佢嘅星球細到連一間屋都大過佢，卻承載住佢成個世界。」',
    },
    en: {
      name: 'Moss & Wildflowers of B-612',
      tag: 'B-612 · Tiny Meadow',
      desc: 'Soft moss and glowing miniature wildflowers dotting the warm ochre soil of B-612, keeping the Prince company through countless quiet twilights.',
      quote: '“His planet was scarcely any larger than a house, yet it held his whole world.”',
    },
  },

  // --- Asteroid 325: The King ---
  king_throne: {
    icon: '🪑',
    zh: {
      name: '國王嘅華麗王座',
      tag: '325 號小行星 · 權威',
      desc: '簡樸卻莊嚴嘅黃金王座。國王坐喺上面統治成個宇宙，卻連一個臣民都冇，唯有盼望有人來訪，俾佢下達「合理」嘅命令。',
      quote: '「權威首先建立喺理性嘅基礎上。」',
    },
    en: {
      name: 'The Royal Throne',
      tag: 'Asteroid 325 · Authority',
      desc: 'A majestic crimson-and-gold throne from which the King rules the entire universe—yet without a single subject, he eagerly awaits any visitor to command.',
      quote: '“Accepted authority rests first of all on reason.”',
    },
  },
  king_crown: {
    icon: '👑',
    zh: {
      name: '懸浮黃金王冠',
      tag: '325 號小行星 · 王權象徵',
      desc: '鑲滿紅寶石、喺王座上方緩緩旋轉嘅黃金王冠，象徵住國王對「絕對統治」嘅執念——即使佢能命令嘅，只係本來就會發生嘅日落。',
      quote: '「審判自己比審判別人困難得多。」',
    },
    en: {
      name: 'The Floating Golden Crown',
      tag: 'Asteroid 325 · Sovereignty',
      desc: 'Set with glowing rubies above the throne, this crown embodies the King’s obsession with absolute rule—even when he only commands the sun to set at sunset.',
      quote: '“It is much more difficult to judge oneself than to judge others.”',
    },
  },
  king_scepter: {
    icon: '🪄',
    zh: {
      name: '星辰權杖',
      tag: '325 號小行星 · 發號施令',
      desc: '國王聲稱憑呢支權杖可以號令萬千星辰，但佢聰明到只會喺星星本來就要運轉嘅時候先下達命令。',
      quote: '「每個人都應該做佢能夠做到嘅事。」',
    },
    en: {
      name: 'The Royal Scepter',
      tag: 'Asteroid 325 · Command',
      desc: 'With this scepter the King claims command over every star in heaven—wisely ordering them to move only when they are already moving.',
      quote: '“One must require from each one the duty which each one can perform.”',
    },
  },
  king_mantle: {
    icon: '🧥',
    zh: {
      name: '紫紅貂皮王袍',
      tag: '325 號小行星 · 覆蓋星球',
      desc: '呢件華麗到誇張嘅紫紅絨布配白貂皮長袍，幾乎將成粒 325 號小行星都遮蓋住，連企位都唔夠留俾訪客！',
      quote: '「呢粒星球細到連國王件華麗貂皮長袍都幾乎包晒。」',
    },
    en: {
      name: 'The Crimson Ermine Mantle',
      tag: 'Asteroid 325 · Grand Robe',
      desc: 'So extravagant is this purple-crimson and white ermine robe that it drapes over almost the entire tiny asteroid, leaving scarcely room to stand!',
      quote: '“The planet was entirely covered by the magnificent ermine robe.”',
    },
  },

  // --- Asteroid 326: The Vain Man ---
  vain_hat: {
    icon: '🎩',
    zh: {
      name: '致意用高頂禮帽',
      tag: '326 號小行星 · 掌聲與鞠躬',
      desc: '愛慕虛榮嘅人戴住呢頂奇怪嘅高頂禮帽，唯一用途就係有人拍手嗰陣舉帽致意。只要掌聲一停，成場獨角戲即刻陷入死寂。',
      quote: '「呢頂帽係用來喺大家向我歡呼嗰陣舉起致意嘅！」',
    },
    en: {
      name: 'The Saluting Top Hat',
      tag: 'Asteroid 326 · Applause',
      desc: 'Worn strictly to tip in grand salute whenever someone claps. As soon as the applause stops, his solitary performance falls completely silent.',
      quote: '“It is to raise in salute when people acclaim me!”',
    },
  },
  vain_mirror: {
    icon: '🪞',
    zh: {
      name: '華麗大鏡',
      tag: '326 號小行星 · 自我陶醉',
      desc: '一面映照住自我崇拜嘅鍍金大鏡。對愛慕虛榮嘅人來講，世界唔需要真正嘅對話，只需要無止境嘅讚美同回聲。',
      quote: '「對愛慕虛榮嘅人來講，所有其他人都係崇拜者。」',
    },
    en: {
      name: 'The Ornate Vanity Mirror',
      tag: 'Asteroid 326 · Self-Admiration',
      desc: 'A gilded full-length mirror reflecting endless self-admiration. To the conceited man, the world exists only to echo his praise.',
      quote: '“To conceited men, all other men are admirers.”',
    },
  },
  vain_stage: {
    icon: '✨',
    zh: {
      name: '聚光燈舞台與星光柱',
      tag: '326 號小行星 · 獨角戲',
      desc: '閃亮燈泡圍繞住嘅迷你舞台，雖然台下一個觀眾都冇，佢依然渴望被稱讚為呢粒空蕩星球上最英俊、最富有嘅人。',
      quote: '「愛慕虛榮嘅人除咗讚美之外，咩都聽唔入耳。」',
    },
    en: {
      name: 'The Spotlight Stage',
      tag: 'Asteroid 326 · Solo Show',
      desc: 'A glittering marquee stage with no audience in sight—yet he longs to be acclaimed the handsomest, richest, and cleverest person on his empty planet.',
      quote: '“Conceited people never hear anything but praise.”',
    },
  },

  // --- Asteroid 327: The Tippler ---
  tippler_bottles: {
    icon: '🍾',
    zh: {
      name: '空酒樽與滿酒樽',
      tag: '327 號小行星 · 惡性循環',
      desc: '成粒星球靜靜擺滿翠綠同琥珀色嘅空酒樽同滿酒樽。飲酒係為咗忘記羞愧，而羞愧正係因為自己飲酒——令人窒息嘅死循環。',
      quote: '「我飲酒係為咗忘記我嘅羞愧——羞愧我飲酒。」',
    },
    en: {
      name: 'Full & Empty Bottles',
      tag: 'Asteroid 327 · Endless Circle',
      desc: 'Emerald and amber bottles scattered silently across the cobblestones—drinking to forget the shame of drinking, trapped in a heartbreaking loop.',
      quote: '“I drink so that I may forget that I am ashamed—ashamed of drinking.”',
    },
  },
  tippler_candle: {
    icon: '🕯️',
    zh: {
      name: '微弱燭火',
      tag: '327 號小行星 · 沉默夜色',
      desc: '木檯上一點搖曳嘅微光，照亮酒鬼沉默孤獨嘅側影，亦令短暫停留嘅小王子陷入深深嘅憂傷。',
      quote: '「呢場拜訪好短暫，卻令小王子感到深深嘅憂傷。」',
    },
    en: {
      name: 'The Dim Tavern Candle',
      tag: 'Asteroid 327 · Quiet Melancholy',
      desc: 'A lone flickering flame casting long shadows over the bottles, leaving the visiting Little Prince plunged into deep sorrow.',
      quote: '“This visit was very short, but it plunged the Little Prince into deep dejection.”',
    },
  },
  tippler_furniture: {
    icon: '🪑',
    zh: {
      name: '酒館木檯與圓櫈',
      tag: '327 號小行星 · 孤獨角落',
      desc: '陳舊嘅木檯同小圓櫈，見證住酒鬼日復一日喺沉默入面逃避自己。',
      quote: '「大人們真係非常、非常奇怪。」',
    },
    en: {
      name: 'Tavern Table & Stool',
      tag: 'Asteroid 327 · Solitary Corner',
      desc: 'A weathered wooden table and three-legged stool where the Tippler sits in heavy silence, day after day.',
      quote: '“The grown-ups are certainly very, very odd.”',
    },
  },

  // --- Asteroid 328: The Businessman ---
  biz_starjar: {
    icon: '⭐',
    zh: {
      name: '裝滿星星嘅玻璃樽',
      tag: '328 號小行星 · 虛幻擁有',
      desc: '商人聲稱自己「擁有」五億零一百萬粒星星，以為鎖起來就屬於自己；但小王子指出：真正嘅擁有，係你對佢哋有所付出同照顧。',
      quote: '「你對你所擁有嘅星星，一啲用處都冇。」',
    },
    en: {
      name: 'Jar of Captured Stars',
      tag: 'Asteroid 328 · Illusion of Ownership',
      desc: 'The Businessman claims to own five hundred million stars—yet as the Little Prince points out, he is of no use to a single one of them.',
      quote: '“You are of no use to the stars.”',
    },
  },
  biz_ledgers: {
    icon: '📚',
    zh: {
      name: '數星星帳簿',
      tag: '328 號小行星 · 永無止境嘅加法',
      desc: '一疊又一疊厚重嘅皮革帳簿。商人連抬頭望向星空嘅時間都冇，淨係忙住將星星嘅數目抄落紙片再鎖入抽屜。',
      quote: '「我將星星嘅數目寫喺一張小紙片上，再將張紙鎖進抽屜。」',
    },
    en: {
      name: 'Star-Counting Ledgers',
      tag: 'Asteroid 328 · Endless Arithmetic',
      desc: 'Towering stacks of leather-bound ledgers. Too busy adding numbers to ever look up at the sky, he locks his tallies inside a drawer.',
      quote: '“I write the number of my stars on a little paper, and lock it in a drawer.”',
    },
  },
  biz_lamp: {
    icon: '💡',
    zh: {
      name: '銀行家檯燈與算帳書檯',
      tag: '328 號小行星 · 正經事',
      desc: '綠色燈罩下嘅紅木書檯，商人成日掛喺嘴邊嗰句「我係個正經人，我好忙！」，成為大人世界最經典嘅縮影。',
      quote: '「我係個正經人！我唔會將時間浪費喺無聊幻想上！」',
    },
    en: {
      name: 'Banker’s Lamp & Counting Desk',
      tag: 'Asteroid 328 · Serious Matters',
      desc: 'A mahogany counting desk beneath a green banker’s lamp—the domain of a man who insists he deals only with “matters of consequence.”',
      quote: '“I am concerned with matters of consequence! I have no time for idle dreaming.”',
    },
  },
  biz_ring: {
    icon: '🪙',
    zh: {
      name: '黃銅星環與星幣',
      tag: '328 號小行星 · 數字帝國',
      desc: '環繞星球赤道嘅黃銅計算環與金光星幣，象徵住將浪漫星辰全部量化成數字嘅冰冷邏輯。',
      quote: '「五億零一百萬粒細小嘅發光物體……」',
    },
    en: {
      name: 'Brass Ledger Ring & Star Coins',
      tag: 'Asteroid 328 · Empire of Numbers',
      desc: 'A brass equatorial band and golden star tokens—turning the poetry of the night sky into cold balance sheets.',
      quote: '“Five hundred and one million little golden objects…”',
    },
  },

  // --- Asteroid 329: The Lamplighter ---
  lamp_post: {
    icon: '🏮',
    zh: {
      name: '巴黎復古街燈',
      tag: '329 號小行星 · 星辰與花朵',
      desc: '呢粒最細嘅星球每一分鐘就日夜交替一次。點燈人忠於職守、唔停咁點燈同熄燈——佢係唯一一個唔只顧住自己嘅大人。',
      quote: '「當佢點亮街燈嗰陣，就好似多咗一粒星星或者一朵花誕生。」',
    },
    en: {
      name: 'The Parisian Streetlamp',
      tag: 'Asteroid 329 · Faithfulness',
      desc: 'On this tiniest planet where day and night cycle every minute, the Lamplighter faithfully lights and extinguishes his lamp—caring for something beyond himself.',
      quote: '“When he lights his street lamp, it is as if he brought one more star to life, or one flower.”',
    },
  },
  lamp_ladder: {
    icon: '🪜',
    zh: {
      name: '點燈人嘅木梯',
      tag: '329 號小行星 · 永不停歇',
      desc: '靠喺街燈旁邊嘅小木梯。因為星球越轉越快，點燈人連一秒鐘休息、瞓覺嘅時間都冇，卻從未放棄自己嘅責任。',
      quote: '「唯有呢個人冇顯得可笑，也許因為佢關心嘅唔係佢自己。」',
    },
    en: {
      name: 'The Lamplighter’s Ladder',
      tag: 'Asteroid 329 · Tireless Duty',
      desc: 'Leaning right against the iron post. Though the spinning planet leaves him no time to sleep, he never abandons his orders.',
      quote: '“Perhaps because he is thinking of something else besides himself.”',
    },
  },

  // --- Asteroid 330: The Geographer ---
  geo_atlas: {
    icon: '📖',
    zh: {
      name: '巨型古地圖冊',
      tag: '330 號小行星 · 永恆與短暫',
      desc: '攤開喺書檯上嘅厚重地理書。地理學家話佢哋只記錄山川海洋，唔記錄花朵，因為花係「轉瞬即逝」嘅——呢句話令小王子第一次擔心獨留喺星球嘅玫瑰。',
      quote: '「我們唔記錄花朵，因為佢哋係轉瞬即逝嘅。」',
    },
    en: {
      name: 'The Giant Antique Atlas',
      tag: 'Asteroid 330 · Eternal vs. Ephemeral',
      desc: 'Open wide upon the desk. The Geographer records only eternal mountains and oceans, never flowers, because flowers are “ephemeral”—awakening the Prince’s longing for his rose.',
      quote: '“We do not record flowers, because they are ephemeral.”',
    },
  },
  geo_armillary: {
    icon: '🌐',
    zh: {
      name: '黃銅渾天儀',
      tag: '330 號小行星 · 星象儀器',
      desc: '緩緩轉動嘅古典黃銅渾天儀，標記住遙遠星海嘅軌道。正係喺呢間書齋，地理學家推薦小王子去拜訪「地球」。',
      quote: '「我建議你去拜訪地球，佢嘅名聲幾唔錯。」',
    },
    en: {
      name: 'The Brass Armillary Sphere',
      tag: 'Asteroid 330 · Celestial Map',
      desc: 'A slowly revolving brass sphere charting distant worlds. Right here in his study, the Geographer recommends that the Little Prince visit Earth.',
      quote: '“I advise you to visit the planet Earth. It has a good reputation.”',
    },
  },
  geo_telescope: {
    icon: '🔭',
    zh: {
      name: '黃銅望遠鏡與羊皮卷軸',
      tag: '330 號小行星 · 紙上探險',
      desc: '地理學家從未離開過自己嘅書檯，只係等探險家帶返來山河嘅見聞，再用墨水抄錄落羊皮卷軸。',
      quote: '「地理學家太重要喇，唔會四圍行來行去。」',
    },
    en: {
      name: 'Brass Telescope & Scrolls',
      tag: 'Asteroid 330 · Armchair Scholar',
      desc: 'The Geographer never leaves his office to count towns or rivers; he waits for explorers to bring back accounts to copy onto parchment.',
      quote: '“A geographer is much too important to go loafing about.”',
    },
  },
  geo_desk: {
    icon: '🕯️',
    zh: {
      name: '地理學家書檯與微縮山脈',
      tag: '330 號小行星 · 學者書齋',
      desc: '比其他小行星大十倍嘅書齋星球，燭光映照住永遠唔會輕易改變位置嘅山脈同海洋。',
      quote: '「一座山好少改變位置，一片海好少乾涸。」',
    },
    en: {
      name: 'Cartographer’s Study & Mountains',
      tag: 'Asteroid 330 · Scholar’s Realm',
      desc: 'Ten times larger than the other asteroids, lit by warm candlelight among stylized mountains that rarely change their place.',
      quote: '“It is very rarely that a mountain changes its position.”',
    },
  },

  // --- Earth ---
  earth_fox: {
    icon: '🦊',
    zh: {
      name: '小狐狸',
      tag: '地球 · 馴服嘅秘密',
      desc: '喺沙漠蘋果樹下遇見嘅小狐狸，教識小王子咩叫「馴服」同「建立聯繫」，仲喺離別時送咗佢一生最重要嘅秘密。',
      quote: '「真正重要嘅嘢，用眼睛係睇唔到嘅，只有用心先至睇得清楚。」',
    },
    en: {
      name: 'The Little Fox',
      tag: 'Earth · Secret of Taming',
      desc: 'Met in the desert, the wise Fox teaches the Little Prince what it means to “tame” and build ties—gifting him the book’s most treasured secret before they part.',
      quote: '“It is only with the heart that one can see rightly; what is essential is invisible to the eye.”',
    },
  },
  earth_biplane: {
    icon: '✈️',
    zh: {
      name: '飛行員嘅古董雙翼機',
      tag: '地球 · 撒哈拉奇遇',
      desc: '引擎故障迫降喺撒哈拉沙漠嘅古董雙翼飛機。就喺飛行員急住修飛機嗰陣，一把細細聲嘅聲音喺背後響起：「請你……幫我畫一隻綿羊！」',
      quote: '「請你……幫我畫一隻綿羊！」',
    },
    en: {
      name: 'The Pilot’s Vintage Biplane',
      tag: 'Earth · Sahara Encounter',
      desc: 'Downed in the Sahara with a broken engine. While the Pilot struggled to repair it, a small voice spoke behind him: “If you please—draw me a sheep!”',
      quote: '“If you please—draw me a sheep!”',
    },
  },
  earth_well: {
    icon: '🪣',
    zh: {
      name: '沙漠水井',
      tag: '地球 · 閃耀星光嘅井水',
      desc: '小王子同飛行員喺星光下走過無盡沙丘，終於喺黎明前搵到呢口水井。轆轤轉動嘅聲音好似生鏽嘅風向標，而井水清甜得猶如一份禮物。',
      quote: '「沙漠之所以美麗，係因為佢喺某個地方藏住一口水井。」',
    },
    en: {
      name: 'The Hidden Desert Well',
      tag: 'Earth · Starlit Water',
      desc: 'Discovered at dawn after walking beneath the stars. Its pulley sang like an old weathervane, and its cool water tasted sweet as a gift born of friendship.',
      quote: '“What makes the desert beautiful is that somewhere it hides a well.”',
    },
  },
  earth_wheat: {
    icon: '🌾',
    zh: {
      name: '金色麥田',
      tag: '地球 · 思念嘅顏色',
      desc: '狐狸原本唔食麵包，麥田對佢毫無意義；但因為小王子擁有一頭金黃色嘅頭髮，從此每當微風吹過金色麥浪，狐狸就會想起佢。',
      quote: '「麥田嘅顏色係金黃色嘅，佢會令我諗起你。我連風吹過麥浪嘅聲音都會愛上。」',
    },
    en: {
      name: 'The Golden Wheat Field',
      tag: 'Earth · Color of Memory',
      desc: 'Wheat meant nothing to the Fox—until he met the Little Prince. Because the wheat is golden like the Prince’s hair, the Fox will forever love the sound of wind in the grain.',
      quote: '“The wheat, which is golden, will bring me back the thought of you. And I shall love to listen to the wind in the wheat.”',
    },
  },
  earth_clouds: {
    icon: '☁️',
    zh: {
      name: '地球雲朵與海洋',
      tag: '地球 · 蔚藍家園',
      desc: '飄浮喺撒哈拉沙漠上空嘅純白雲朵同遠處蔚藍海洋。喺地理學家眼中，地球係一顆遼闊而充滿故事嘅星球。',
      quote: '「地球唔係一粒普通嘅星球！」',
    },
    en: {
      name: 'Earth’s Clouds & Ocean',
      tag: 'Earth · Vast World',
      desc: 'Soft white clouds drifting above golden dunes and deep blue seas—a vast planet brimming with millions of stories.',
      quote: '“The Earth is not just an ordinary planet!”',
    },
  },

  // --- Planet of 5,000 Roses ---
  roses_archway: {
    icon: '⛩️',
    zh: {
      name: '白色玫瑰花門',
      tag: '5000 玫瑰星球 · 花園入口',
      desc: '纏滿發光玫瑰與金色小燈籠嘅鍛鐵花門。穿過呢度，小王子遇見咗五千朵同自己嗰朵一模一樣嘅玫瑰。',
      quote: '「佢哋全部都同佢嗰朵花一模一樣！」',
    },
    en: {
      name: 'The White Rose Archway',
      tag: '5,000 Roses · Garden Gate',
      desc: 'A wrought-iron archway draped in glowing roses and a golden fairy lantern—the entrance to the garden that first made the Prince weep, then smile with understanding.',
      quote: '“They all looked just like his flower!”',
    },
  },
  roses_fountain: {
    icon: '⛲',
    zh: {
      name: '大理石花園噴泉',
      tag: '5000 玫瑰星球 · 靜謐水聲',
      desc: '散發微光嘅古典大理石噴泉，滋潤住呢片繁茂嘅玫瑰花園，映照出星夜下嘅粉紅花海。',
      quote: '「真正滋養玫瑰嘅，唔只係泉水，仲有傾注喺佢身上嘅時間與愛。」',
    },
    en: {
      name: 'The Marble Garden Fountain',
      tag: '5,000 Roses · Quiet Waters',
      desc: 'A luminous marble fountain watering the lush garden—reminding us that what truly nourishes a rose is not water alone, but devotion and time.',
      quote: '“It is the care poured into a flower that makes it shine above all others.”',
    },
  },
  roses_bench: {
    icon: '🪑',
    zh: {
      name: '花園長櫈',
      tag: '5000 玫瑰星球 · 頓悟之處',
      desc: '小王子曾喺玫瑰園嘅草地同長櫈邊傷心落淚，以為自己並唔富有；直到遇見狐狸，佢先帶住微笑重返呢度，明白點解自己嗰一朵無可取代。',
      quote: '「你哋好靚，但係你哋係空洞嘅。冇人會為你哋去死。」',
    },
    en: {
      name: 'The Garden Bench',
      tag: '5,000 Roses · Place of Clarity',
      desc: 'Where the Little Prince wept believing he owned only an ordinary rose—before returning with the Fox’s wisdom to see why his single rose is unique.',
      quote: '“You are beautiful, but you are empty. One could not die for you.”',
    },
  },
  roses_sea: {
    icon: '🌹',
    zh: {
      name: '五千朵玫瑰花海',
      tag: '5000 玫瑰星球 · 5,000 朵盛放玫瑰',
      desc: '整整 5,000 朵喺星光下同時綻放嘅玫瑰！雖然每一朵都艷麗迷人，但正因為 B-612 嗰一朵係小王子親手灌溉、傾聽並守護過嘅，佢先至勝過眼前成片花海。',
      quote: '「我嗰一朵玫瑰，單係佢一朵，就比你哋全部加埋都重要得多。」',
    },
    en: {
      name: 'The Sea of 5,000 Roses',
      tag: '5,000 Roses · Blooming Garden',
      desc: 'Five thousand radiant roses blooming all at once! Yet because he watered, sheltered, and listened to his one rose on B-612, she alone outweighs this entire garden.',
      quote: '“She alone is more important than all the hundreds of you other roses.”',
    },
  },
};

/**
 * French lore & original Saint-Exupéry quotes for all 32 clickable objects.
 */
const OBJECT_INFO_FR = {
  little_prince: {
    name: 'Le Petit Prince et son écharpe d’or',
    tag: 'Voyageur des étoiles',
    desc: 'Le prince aux cheveux d’or venu de l’astéroïde B-612, son écharpe flottant dans le vent stellaire. Il explore l’univers avec une curiosité pure à la recherche d’un véritable ami.',
    quote: '« Toutes les grandes personnes ont d’abord été des enfants. Mais peu d’entre elles s’en souviennent. »',
  },
  b612_rose: {
    name: 'La Rose sous globe de verre',
    tag: 'B-612 · Unique au monde',
    desc: 'Orgueilleuse, coquette mais secrètement tendre, elle réclame chaque soir un globe de verre contre les courants d’air. Ce n’est qu’en la quittant que le Petit Prince comprend son amour.',
    quote: '« C’est le temps que tu as perdu pour ta rose qui fait ta rose si importante. »',
  },
  b612_volcano_active: {
    name: 'Les deux volcans en activité',
    tag: 'B-612 · Rituel du matin',
    desc: 'Ces deux volcans qui lui arrivent au genou servent à réchauffer son petit-déjeuner. Il les ramone avec soin chaque semaine pour qu’ils brûlent doucement et régulièrement.',
    quote: '« S’ils sont bien ramonés, les volcans brûlent doucement et régulièrement, sans éruptions. »',
  },
  b612_volcano_extinct: {
    name: 'Le volcan éteint',
    tag: 'B-612 · On ne sait jamais',
    desc: 'Même si ce troisième volcan est éteint depuis longtemps, le Petit Prince le ramone aussi fidèlement — car, dit-il, « on ne sait jamais ! »',
    quote: '« Il possédait aussi un volcan éteint. Mais, comme il disait : “On ne sait jamais !” il ramona donc également le volcan éteint. »',
  },
  b612_chair: {
    name: 'La chaise des couchers de soleil',
    tag: 'B-612 · 44 couchers de soleil',
    desc: 'Sur sa planète si petite, il lui suffisait de tirer sa chaise de quelques pas pour contempler à nouveau le crépuscule. Un jour de grande tristesse, il en regarda quarante-quatre.',
    quote: '« Tu sais… quand on est tellement triste on aime les couchers de soleil… »',
  },
  b612_watering_can: {
    name: 'L’arrosoir',
    tag: 'B-612 · Soin quotidien',
    desc: 'L’arrosoir qui sert chaque matin à désaltérer la Rose. À l’opposé du Businessman qui compte les étoiles, il incarne le véritable soin et la responsabilité.',
    quote: '« Moi, je possède une fleur que j’arrose tous les jours. Je suis utile à ma fleur. »',
  },
  b612_baobab: {
    name: 'Les pousses de baobabs',
    tag: 'B-612 · Danger caché',
    desc: 'Jeunes, les baobabs ressemblent aux rosiers ; mais si on ne les arrache pas à temps sur une si petite planète, leurs racines géantes la font éclater !',
    quote: '« Enfants ! Faites attention aux baobabs ! »',
  },
  b612_flora: {
    name: 'Mousse et fleurs sauvages de B-612',
    tag: 'B-612 · Petit jardin',
    desc: 'Une mousse tendre et de minuscules fleurs lumineuses qui tapissent la terre chaude de B-612 au fil des crépuscules.',
    quote: '« Sa planète était à peine plus grande qu’une maison, mais elle contenait tout son univers. »',
  },
  king_throne: {
    name: 'Le Trône royal',
    tag: 'Astéroïde 325 · Autorité',
    desc: 'Un trône simple et majestueux d’où le Roi règne sur tout l’univers — sans aucun sujet, espérant la venue d’un visiteur à qui donner des ordres raisonnables.',
    quote: '« L’autorité repose d’abord sur la raison. »',
  },
  king_crown: {
    name: 'La Couronne d’or flottante',
    tag: 'Astéroïde 325 · Souveraineté',
    desc: 'Sertie de rubis au-dessus du trône, elle symbolise l’obsession d’un pouvoir absolu qui ne commande que ce qui advient naturellement.',
    quote: '« Il est bien plus difficile de se juger soi-même que de juger autrui. »',
  },
  king_scepter: {
    name: 'Le Sceptre des étoiles',
    tag: 'Astéroïde 325 · Commandement',
    desc: 'Avec ce sceptre, le Roi affirme gouverner les étoiles — veillant à ne leur ordonner de tourner que lorsqu’elles tournent déjà.',
    quote: '« Il faut exiger de chacun ce que chacun peut donner. »',
  },
  king_mantle: {
    name: 'Le Manteau de pourpre et d’hermine',
    tag: 'Astéroïde 325 · Grand manteau',
    desc: 'Si immense et somptueux qu’il recouvre presque toute la minuscule planète 325, laissant à peine la place de s’asseoir !',
    quote: '« La planète était tout encombrée par le magnifique manteau d’hermine. »',
  },
  vain_hat: {
    name: 'Le Chapeau pour saluer',
    tag: 'Astéroïde 326 · Applaudissements',
    desc: 'Un haut-de-forme conçu uniquement pour saluer lorsqu’on l’acclame. Dès que les applaudissements s’arrêtent, le spectacle tombe dans le silence.',
    quote: '« C’est pour saluer quand on m’acclame ! »',
  },
  vain_mirror: {
    name: 'Le Grand Miroir doré',
    tag: 'Astéroïde 326 · Vanité',
    desc: 'Un miroir d’apparat qui renvoie sans fin sa propre admiration. Pour le vaniteux, le monde n’existe que pour refléter ses louanges.',
    quote: '« Pour les vaniteux, les autres hommes sont des admirateurs. »',
  },
  vain_stage: {
    name: 'La Scène illuminée',
    tag: 'Astéroïde 326 · Monologue',
    desc: 'Une scène bordée d’ampoules sans aucun spectateur — où il rêve pourtant d’être reconnu comme l’homme le plus beau et le plus riche de sa planète vide.',
    quote: '« Les vaniteux n’entendent jamais que les louanges. »',
  },
  tippler_bottles: {
    name: 'Bouteilles vides et pleines',
    tag: 'Astéroïde 327 · Cercle vicieux',
    desc: 'Des bouteilles émeraude et ambre dispersées en silence sur les pavés : boire pour oublier la honte de boire, prisonnier de son propre piège.',
    quote: '« Je bois pour oublier que j’ai honte de boire. »',
  },
  tippler_candle: {
    name: 'La Bougie vacillante',
    tag: 'Astéroïde 327 · Mélancolie',
    desc: 'Une petite flamme solitaire éclairant le silence du Buveur, plongeant le Petit Prince dans une profonde tristesse.',
    quote: '« Cette visite fut très courte, mais elle plongea le Petit Prince dans une grande mélancolie. »',
  },
  tippler_furniture: {
    name: 'Table et tabouret de taverne',
    tag: 'Astéroïde 327 · Solitude',
    desc: 'Une vieille table en bois et un tabouret où le Buveur demeure immobile dans un silence pesant.',
    quote: '« Les grandes personnes sont décidément très très bizarres. »',
  },
  biz_starjar: {
    name: 'Le Bocal d’étoiles capturées',
    tag: 'Astéroïde 328 · Illusion de posséder',
    desc: 'Le Businessman prétend posséder cinq cents millions d’étoiles — mais comme le souligne le Petit Prince, il ne leur est d’aucune utilité.',
    quote: '« Tu n’es pas utile aux étoiles. »',
  },
  biz_ledgers: {
    name: 'Les Registres d’étoiles',
    tag: 'Astéroïde 328 · Additions sans fin',
    desc: 'Des piles de grands livres reliés de cuir. Trop absorbé par ses chiffres pour contempler le ciel, il enferme le nombre des étoiles dans un tiroir.',
    quote: '« J’écris sur un petit papier le nombre de mes étoiles, puis je l’enferme à clef. »',
  },
  biz_lamp: {
    name: 'Lampe de banquier et bureau',
    tag: 'Astéroïde 328 · Affaires sérieuses',
    desc: 'Un bureau en acajou sous une lampe verte — le royaume d’un homme qui répète sans cesse : « Je suis un homme sérieux ! »',
    quote: '« Je suis un homme sérieux, je ne m’amuse pas à des balivernes ! »',
  },
  biz_ring: {
    name: 'Anneau de laiton et pièces d’étoiles',
    tag: 'Astéroïde 328 · Empire des chiffres',
    desc: 'Un cercle de laiton gradué et des jetons dorés qui transforment la poésie du ciel nocturne en simples colonnes de comptes.',
    quote: '« Cinq cent un millions de petites choses dorées… »',
  },
  lamp_post: {
    name: 'Le Réverbère parisien',
    tag: 'Astéroïde 329 · Fidélité',
    desc: 'Sur la plus petite des planètes où le jour dure une minute, l’Allumeur allume et éteint fidèlement sa lampe — seul adulte à penser à autre chose qu’à lui-même.',
    quote: '« Quand il allume son réverbère, c’est comme s’il faisait naître une étoile de plus, ou une fleur. »',
  },
  lamp_ladder: {
    name: 'L’Échelle de l’Allumeur',
    tag: 'Astéroïde 329 · Devoir sans repos',
    desc: 'Appuyée contre le réverbère. La planète tournant toujours plus vite, il n’a plus une seconde pour dormir, mais respecte la consigne.',
    quote: '« Peut-être parce qu’il s’occupe d’autre chose que de soi-même. »',
  },
  geo_atlas: {
    name: 'Le Grand Atlas ancien',
    tag: 'Astéroïde 330 · Éternel et éphémère',
    desc: 'Ouvert sur le bureau, ce livre ne recense que montagnes et océans, jamais les fleurs jugées « éphémères » — éveillant l’inquiétude du Petit Prince pour sa rose.',
    quote: '« Nous ne notons pas les fleurs, parce qu’elles sont éphémères. »',
  },
  geo_armillary: {
    name: 'La Sphère armillaire en laiton',
    tag: 'Astéroïde 330 · Carte céleste',
    desc: 'Une sphère de laiton qui tourne lentement, traçant la course des mondes. C’est ici que le Géographe conseille au Petit Prince de visiter la Terre.',
    quote: '« Je te conseille de visiter la planète Terre. Elle a une bonne réputation. »',
  },
  geo_telescope: {
    name: 'Télescope et parchemins',
    tag: 'Astéroïde 330 · Savant de cabinet',
    desc: 'Le Géographe ne quitte jamais son bureau ; il attend les récits des explorateurs pour les consigner à l’encre sur ses parchemins.',
    quote: '« Le géographe est trop important pour flâner. »',
  },
  geo_desk: {
    name: 'Bureau du savant et montagnes',
    tag: 'Astéroïde 330 · Domaine du savoir',
    desc: 'Dix fois plus grande que les autres planètes, éclairée à la bougie parmi des montagnes qui ne changent presque jamais de place.',
    quote: '« Il est très rare qu’une montagne change de place. »',
  },
  earth_fox: {
    name: 'Le Renard',
    tag: 'Terre · Secret d’apprivoiser',
    desc: 'Rencontré dans le désert, le sage Renard apprend au Petit Prince ce que signifie « apprivoiser » et lui offre son plus beau secret au moment des adieux.',
    quote: '« On ne voit bien qu’avec le cœur. L’essentiel est invisible pour les yeux. »',
  },
  earth_biplane: {
    name: 'Le Biplan de l’Aviateur',
    tag: 'Terre · Rencontre au Sahara',
    desc: 'En panne de moteur au cœur du Sahara. Tandis que l’Aviateur tentait de le réparer, une petite voix s’éleva derrière lui : « S’il vous plaît… dessine-moi un mouton ! »',
    quote: '« S’il vous plaît… dessine-moi un mouton ! »',
  },
  earth_well: {
    name: 'Le Puits du désert',
    tag: 'Terre · Eau née de la marche',
    desc: 'Découvert à l’aube après une marche sous les étoiles. Sa poulie chantait comme une vieille girouette, et son eau fraîche avait le goût d’une fête.',
    quote: '« Ce qui embellit le désert, c’est qu’il cache un puits quelque part. »',
  },
  earth_wheat: {
    name: 'Le Champ de blé doré',
    tag: 'Terre · Couleur du souvenir',
    desc: 'Le blé ne signifiait rien pour le Renard — mais comme il a la couleur d’or des cheveux du Petit Prince, le vent dans le blé lui rappellera toujours son ami.',
    quote: '« Le blé, qui est doré, me fera souvenir de toi. Et j’aimerai le bruit du vent dans le blé… »',
  },
  earth_clouds: {
    name: 'Nuages et océan de la Terre',
    tag: 'Terre · Vaste monde',
    desc: 'De doux nuages blancs glissant au-dessus des dunes dorées et de l’océan bleu — une planète immense peuplée de millions d’histoires.',
    quote: '« La Terre n’est pas une planète quelconque ! »',
  },
  roses_archway: {
    name: 'L’Arche blanche aux roses',
    tag: '5 000 Roses · Entrée du jardin',
    desc: 'Une arche en fer forgé couverte de roses lumineuses et d’une lanterne dorée — l’entrée du jardin où le Petit Prince comprit la valeur de son unique fleur.',
    quote: '« Elles ressemblaient toutes à sa fleur ! »',
  },
  roses_fountain: {
    name: 'La Fontaine en marbre',
    tag: '5 000 Roses · Eaux calmes',
    desc: 'Une fontaine de marbre qui rafraîchit ce jardin fleuri — rappelant que ce qui fait rayonner une rose, c’est l’attention qu’on lui porte.',
    quote: '« C’est l’amour qu’on donne à une fleur qui la rend unique au monde. »',
  },
  roses_bench: {
    name: 'Le Banc du jardin',
    tag: '5 000 Roses · Lieu de clarté',
    desc: 'Là où le Petit Prince pleura d’abord en se croyant pauvre, avant de revenir avec la sagesse du Renard pour sourire devant les cinq mille roses.',
    quote: '« Vous êtes belles, mais vous êtes vides. On ne peut pas mourir pour vous. »',
  },
  roses_sea: {
    name: 'La Mer des 5 000 Roses',
    tag: '5 000 Roses · Jardin en fleurs',
    desc: 'Cinq mille roses épanouies sous les étoiles ! Pourtant, parce qu’il a arrosé, abrité et écouté sa seule rose de B-612, elle vaut infiniment plus que tout ce jardin.',
    quote: '« Elle seule est plus importante que vous toutes. »',
  },
};

Object.keys(OBJECT_INFO_FR).forEach((k) => {
  if (OBJECT_INFO[k]) OBJECT_INFO[k].fr = OBJECT_INFO_FR[k];
});

/**
 * Resolves any clicked Three.js mesh inside a planet (or the Little Prince)
 * to its OBJECT_INFO key, or returns null if it's bare terrain.
 */
export function resolveObjectInfoKey(mesh, planetId) {
  // Walk up parents to inspect meaningful Blender object/group names
  let cur = mesh;
  while (cur) {
    const n = cur.name || '';

    // Explicit tag (e.g., 5,000 GPU-instanced roses)
    if (cur.userData && cur.userData.infoKey) {
      return cur.userData.infoKey;
    }

    // Little Prince
    if (n.startsWith('LP_') || n === 'LittlePrince_Root') return 'little_prince';

    // B-612
    if (planetId === 'b612') {
      if (n.startsWith('Rose_') || n === 'B612_RoseGroup') return 'b612_rose';
      if (n.startsWith('Volcano_Active')) return 'b612_volcano_active';
      if (n.startsWith('Volcano_Extinct')) return 'b612_volcano_extinct';
      if (n.startsWith('Chair_') || n === 'B612_SunsetChair') return 'b612_chair';
      if (n.startsWith('Can_') || n === 'B612_WateringCan') return 'b612_watering_can';
      if (n.startsWith('Bao_') || n.startsWith('Baobab_')) return 'b612_baobab';
      if (n.startsWith('B612_Wildflower_') || n === 'B612_MossCap' || n.startsWith('Blade_') || n.startsWith('GrassTuft_')) {
        return 'b612_flora';
      }
    }

    // 325 King
    if (planetId === 'king') {
      if (n.startsWith('Crown_') || n === 'King_Crown') return 'king_crown';
      if (n.startsWith('Scepter_') || n === 'King_Scepter') return 'king_scepter';
      if (n.startsWith('Throne_') || n === 'King_Throne') return 'king_throne';
      if (n.startsWith('King_Mantle') || n.startsWith('King_Ermine') || n.startsWith('Ermine_')) return 'king_mantle';
    }

    // 326 Vain Man
    if (planetId === 'vain') {
      if (n.startsWith('Hat_') || n === 'Vain_TopHat') return 'vain_hat';
      if (n.startsWith('Mirror_') || n === 'Vain_Mirror') return 'vain_mirror';
      if (n.startsWith('Stage_') || n === 'Vain_Stage' || n.startsWith('Vain_Pillar_') || n.startsWith('Vain_Orb_')) return 'vain_stage';
    }

    // 327 Tippler
    if (planetId === 'tippler') {
      if (n.includes('Bottle_')) return 'tippler_bottles';
      if (n === 'Table_Candle' || n === 'Table_Flame') return 'tippler_candle';
      if (n.startsWith('Table_') || n.startsWith('Stool_') || n === 'Tippler_Table' || n === 'Tippler_Stool') return 'tippler_furniture';
    }

    // 328 Businessman
    if (planetId === 'businessman') {
      if (n.startsWith('Jar_') || n.startsWith('Captured_Star_') || n === 'Biz_StarJar') return 'biz_starjar';
      if (n.startsWith('Ledger_') || n === 'Open_Ledger') return 'biz_ledgers';
      if (n.startsWith('Lamp_') || n.startsWith('Desk_') || n === 'Biz_Desk') return 'biz_lamp';
      if (n === 'Biz_EqRing' || n.startsWith('Star_Coin_') || n.startsWith('Star_Bit_')) return 'biz_ring';
    }

    // 329 Lamplighter
    if (planetId === 'lamplighter') {
      if (n.startsWith('Ladder_') || n === 'Lamp_Ladder') return 'lamp_ladder';
      if (n.startsWith('Lamp_') || n.startsWith('Lantern_') || n === 'Parisian_Streetlamp') return 'lamp_post';
    }

    // 330 Geographer
    if (planetId === 'geographer') {
      if (n.startsWith('Atlas_')) return 'geo_atlas';
      if (n.startsWith('Arm_') || n === 'Geo_Armillary') return 'geo_armillary';
      if (n.startsWith('Scope_') || n === 'Geo_Telescope' || n.startsWith('Geo_Scroll_')) return 'geo_telescope';
      if (n.startsWith('Geo_Desk') || n.startsWith('Geo_Leg_') || n.startsWith('Geo_Candle') || n.startsWith('Geo_Mountain_') || n === 'Geo_Study') {
        return 'geo_desk';
      }
    }

    // Earth
    if (planetId === 'earth') {
      if (n.startsWith('Fox_') || n === 'Earth_LittleFox') return 'earth_fox';
      if (n.startsWith('Plane_') || n.startsWith('Wing_') || n === 'Earth_Biplane') return 'earth_biplane';
      if (n.startsWith('Well_') || n === 'Earth_DesertWell') return 'earth_well';
      if (n.startsWith('Wheat_') || n === 'Earth_WheatField') return 'earth_wheat';
      if (n.startsWith('CloudPuff_') || n.startsWith('Earth_Cloud_') || n === 'Earth_OceanPatch') return 'earth_clouds';
    }

    // 5,000 Roses
    if (planetId === 'roses5000') {
      if (n.startsWith('Arch_') || n === 'Rose_Archway') return 'roses_archway';
      if (n.startsWith('Fountain_') || n === 'Rose_Fountain') return 'roses_fountain';
      if (n.startsWith('Bench_') || n === 'Rose_Bench') return 'roses_bench';
      if (n.startsWith('Bush_') || n.startsWith('Hero_RoseBush_') || n.startsWith('Garden_Stone_')) return 'roses_sea';
    }

    cur = cur.parent;
  }
  return null;
}
