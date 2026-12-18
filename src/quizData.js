/**
 * 10-Question Interactive Planet Quiz for The Little Prince (Trilingual: 中文 / EN / FR)
 */
export const QUIZ_UI = {
  zh: {
    sectionTitle: '✦ 星球十問挑戰',
    sectionSub: '答對十題關於小王子各個星球嘅問題，睇下你係咪真正嘅「B-612 星空守護者」！',
    navBtn: '❓ 十問挑戰',
    scoreLabel: (score, answered, total) => `得分：${score} / ${total}（已答 ${answered}/${total}）`,
    correctBadge: '✓ 答啱咗！',
    wrongBadge: '✕ 差少少～',
    visitHint: '去呢粒星球睇下 →',
    resetBtn: '重新挑戰',
    rankTitle: (score) => {
      if (score === 10) return '👑 滿分！B-612 星空守護者';
      if (score >= 7) return '🦊 小狐狸嘅摯友';
      if (score >= 4) return '🌹 馴服玫瑰嘅旅人';
      return '🚀 星際見習探險家';
    },
  },
  en: {
    sectionTitle: '✦ 10-Question Planet Quiz',
    sectionSub: 'Test your knowledge across all the Little Prince’s planets and see if you are a true Guardian of B-612!',
    navBtn: '❓ 10-Q Quiz',
    scoreLabel: (score, answered, total) => `Score: ${score} / ${total} (${answered}/${total} answered)`,
    correctBadge: '✓ Correct!',
    wrongBadge: '✕ Not quite…',
    visitHint: 'Fly to this planet →',
    resetBtn: 'Play Again',
    rankTitle: (score) => {
      if (score === 10) return '👑 Perfect! Guardian of Asteroid B-612';
      if (score >= 7) return '🦊 True Friend of the Fox';
      if (score >= 4) return '🌹 Keeper of the Rose';
      return '🚀 Apprentice Star Traveler';
    },
  },
  fr: {
    sectionTitle: '✦ Quiz des 10 Planètes',
    sectionSub: 'Répondez à dix questions sur les planètes du Petit Prince pour devenir le Gardien de B-612 !',
    navBtn: '❓ Quiz (10 Q)',
    scoreLabel: (score, answered, total) => `Score : ${score} / ${total} (${answered}/${total} répondues)`,
    correctBadge: '✓ Bonne réponse !',
    wrongBadge: '✕ Pas tout à fait…',
    visitHint: 'Voir cette planète →',
    resetBtn: 'Recommencer',
    rankTitle: (score) => {
      if (score === 10) return '👑 Parfait ! Gardien de B-612';
      if (score >= 7) return '🦊 Ami fidèle du Renard';
      if (score >= 4) return '🌹 Protecteur de la Rose';
      return '🚀 Apprenti voyageur des étoiles';
    },
  },
};

export const QUIZ_QUESTIONS = [
  {
    planetIndex: 0,
    answer: 1,
    zh: {
      q: '1. 小行星 B-612 上面一共有幾座火山？',
      options: ['一座活火山、兩座死火山', '兩座活火山、一座死火山', '三座全部都係活火山', '只有一座巨大火山'],
      explain: 'B-612 有兩座剛好去到膝頭高嘅活火山（用來加熱早餐）同一座死火山，小王子每次都會全部清通。',
    },
    en: {
      q: '1. How many volcanoes are on Asteroid B-612?',
      options: ['One active, two extinct', 'Two active, one extinct', 'Three active volcanoes', 'One giant volcano'],
      explain: 'B-612 has two knee-high active volcanoes for warming breakfast and one extinct volcano—all cleaned faithfully.',
    },
    fr: {
      q: '1. Combien y a-t-il de volcans sur l’astéroïde B-612 ?',
      options: ['Un actif et deux éteints', 'Deux en activité et un éteint', 'Trois volcans en activité', 'Un seul grand volcan'],
      explain: 'B-612 possède deux volcans en activité pour réchauffer son déjeuner et un volcan éteint, tous soigneusement ramonés.',
    },
  },
  {
    planetIndex: 0,
    answer: 2,
    zh: {
      q: '2. 喺小王子最傷心嘅一日，佢喺 B-612 一共睇咗幾多次日落？',
      options: ['7 次', '24 次', '44 次', '100 次'],
      explain: '因為 B-612 太細，佢只要將小木櫈向後移幾步就可以再睇黃昏，嗰一日佢睇咗 44 次日落。',
    },
    en: {
      q: '2. How many sunsets did the Little Prince watch on his saddest day on B-612?',
      options: ['7 times', '24 times', '44 times', '100 times'],
      explain: 'On his tiny planet, moving his chair a few steps let him watch twilight again—44 times in a single day.',
    },
    fr: {
      q: '2. Combien de couchers de soleil le Petit Prince a-t-il regardés un jour de tristesse ?',
      options: ['7 fois', '24 fois', '44 fois', '100 fois'],
      explain: 'Sur sa planète minuscule, il lui suffisait de tirer sa chaise de quelques pas — il en vit quarante-quatre en un jour.',
    },
  },
  {
    planetIndex: 1,
    answer: 0,
    zh: {
      q: '3. 325 號小行星嘅國王聲稱統治宇宙，佢點樣確保自己嘅命令一定被服從？',
      options: ['只下達合乎理性、本來就會發生嘅命令', '用魔法控制星辰', '派軍隊監督每個星球', '命令大家唔准打呵欠'],
      explain: '國王話「權威首先建立喺理性之上」，所以佢只會喺太陽原本就要落山嗰一分鐘先命令太陽落山。',
    },
    en: {
      q: '3. How does the King on Asteroid 325 ensure his orders are always obeyed?',
      options: ['He only gives reasonable orders that will happen anyway', 'He uses cosmic magic', 'He sends royal guards across the galaxy', 'He forbids anyone from yawning'],
      explain: 'The King insists authority rests on reason—so he only commands the sun to set at the exact time of twilight.',
    },
    fr: {
      q: '3. Comment le Roi de l’astéroïde 325 s’assure-t-il d’être toujours obéi ?',
      options: ['Il ne donne que des ordres raisonnables qui arrivent déjà', 'Il utilise la magie', 'Il envoie des gardes', 'Il interdit de bâiller'],
      explain: 'Le Roi affirme que l’autorité repose sur la raison : il n’ordonne au soleil de se coucher qu’à l’heure du crépuscule.',
    },
  },
  {
    planetIndex: 2,
    answer: 3,
    zh: {
      q: '4. 326 號小行星上愛慕虛榮嘅人戴住嗰頂奇怪高帽，有咩用途？',
      options: ['用來遮太陽', '用來變魔術', '用來裝星星', '有人向佢拍手歡呼嗰陣用來舉帽致意'],
      explain: '佢話：「呢頂帽係用來喺大家向我歡呼嗰陣舉起致意嘅！」但可惜呢粒星球平時根本冇人經過。',
    },
    en: {
      q: '4. What is the Vain Man’s top hat on Asteroid 326 used for?',
      options: ['Blocking the sun', 'Performing magic tricks', 'Storing stars', 'Raising in salute when people applaud him'],
      explain: '“It is to raise in salute when people acclaim me!”—even though nobody ever passes by his empty planet.',
    },
    fr: {
      q: '4. À quoi sert le chapeau du Vaniteux sur l’astéroïde 326 ?',
      options: ['Se protéger du soleil', 'Faire de la magie', 'Ranger des étoiles', 'Saluer quand on l’acclame'],
      explain: '« C’est pour saluer quand on m’acclame ! » — bien que personne ne passe jamais par sa planète.',
    },
  },
  {
    planetIndex: 3,
    answer: 1,
    zh: {
      q: '5. 327 號小行星嘅酒鬼點解要不停飲酒？',
      options: ['為咗慶祝節日', '為咗忘記自己對飲酒感到羞愧', '因為星球冇水飲', '為咗寫詩'],
      explain: '「我飲酒係為咗忘記我嘅羞愧——羞愧我飲酒。」呢段對話描繪咗令人窒息嘅惡性循環。',
    },
    en: {
      q: '5. Why does the Tippler on Asteroid 327 keep drinking?',
      options: ['To celebrate a festival', 'To forget that he is ashamed of drinking', 'Because there is no water', 'To write poetry'],
      explain: '“I drink so that I may forget that I am ashamed—ashamed of drinking.” A poignant portrait of a vicious circle.',
    },
    fr: {
      q: '5. Pourquoi le Buveur de l’astéroïde 327 boit-il sans cesse ?',
      options: ['Pour fêter un événement', 'Pour oublier qu’il a honte de boire', 'Parce qu’il n’y a pas d’eau', 'Pour écrire des poèmes'],
      explain: '« Je bois pour oublier que j’ai honte de boire. » Un cercle vicieux bouleversant.',
    },
  },
  {
    planetIndex: 4,
    answer: 2,
    zh: {
      q: '6. 328 號小行星嘅商人點樣「擁有」天上五億幾粒星星？',
      options: ['每晚幫星星抹乾淨', '用太空船飛去插旗', '將星星嘅數目寫喺小紙片再鎖入抽屜', '幫每粒星星改名'],
      explain: '商人以為寫落紙鎖入抽屜就係擁有，但小王子指出佢對星星一啲用都冇。',
    },
    en: {
      q: '6. How does the Businessman on Asteroid 328 claim to “own” five hundred million stars?',
      options: ['By polishing them every night', 'By planting flags on them', 'By writing their number on paper and locking it in a drawer', 'By naming every star'],
      explain: 'He locks the written count in a drawer—yet as the Little Prince notes, he is of no use to the stars.',
    },
    fr: {
      q: '6. Comment le Businessman de l’astéroïde 328 prétend-il « posséder » les étoiles ?',
      options: ['En les nettoyant chaque soir', 'En y plantant un drapeau', 'En écrivant leur nombre sur un papier enfermé à clef', 'En leur donnant un nom'],
      explain: 'Il enferme le compte dans un tiroir — mais le Petit Prince lui montre qu’il n’est d’aucune utilité aux étoiles.',
    },
  },
  {
    planetIndex: 5,
    answer: 0,
    zh: {
      q: '7. 點解小王子覺得 329 號小行星嘅點燈人係唯一可以做朋友嘅大人？',
      options: ['因為佢關心嘅唔係自己，而係其他人與職責', '因為佢嘅星球最大', '因為佢好識講笑話', '因為佢送咗盞燈俾小王子'],
      explain: '喺一眾只顧自己嘅大人之中，唯有忠於職守嘅點燈人關心嘅係自己以外嘅嘢。',
    },
    en: {
      q: '7. Why did the Little Prince feel the Lamplighter on Asteroid 329 was the only grown-up he could befriend?',
      options: ['Because he thinks of something other than himself', 'Because his planet was the largest', 'Because he told funny jokes', 'Because he gave the Prince a lamp'],
      explain: 'Unlike all the self-absorbed grown-ups, the faithful Lamplighter cares about something beyond himself.',
    },
    fr: {
      q: '7. Pourquoi l’Allumeur de réverbères (329) est-il le seul adulte dont le Petit Prince aurait fait son ami ?',
      options: ['Parce qu’il s’occupe d’autre chose que de soi-même', 'Parce que sa planète est la plus grande', 'Parce qu’il est très drôle', 'Parce qu’il lui a offert une lampe'],
      explain: 'Parmi tous ces adultes tournés vers eux-mêmes, lui seul est fidèle à une tâche qui le dépasse.',
    },
  },
  {
    planetIndex: 6,
    answer: 3,
    zh: {
      q: '8. 330 號小行星嘅地理學家點解唔記錄花朵？',
      options: ['因為花朵太細粒睇唔到', '因為佢對花粉過敏', '因為花朵太多數唔晒', '因為花朵係「轉瞬即逝」嘅'],
      explain: '地理學家話花係「轉瞬即逝」（面臨消失威脅），令小王子第一次掛念獨自留喺星球嘅玫瑰。',
    },
    en: {
      q: '8. Why does the Geographer on Asteroid 330 refuse to record flowers?',
      options: ['They are too small to see', 'He is allergic to pollen', 'There are too many to count', 'Because flowers are “ephemeral”'],
      explain: 'Hearing that flowers are “ephemeral” (in danger of speedy disappearance) makes the Prince worry about his rose for the first time.',
    },
    fr: {
      q: '8. Pourquoi le Géographe de l’astéroïde 330 refuse-t-il de noter les fleurs ?',
      options: ['Elles sont trop petites', 'Il est allergique au pollen', 'Elles sont trop nombreuses', 'Parce qu’elles sont « éphémères »'],
      explain: 'Apprendre que les fleurs sont « éphémères » fait naître chez le Petit Prince son premier regret pour sa rose.',
    },
  },
  {
    planetIndex: 7,
    answer: 1,
    zh: {
      q: '9. 喺地球嘅撒哈拉沙漠，小狐狸送俾小王子最重要嘅秘密係咩？',
      options: ['要學識點樣畫一隻綿羊', '真正重要嘅嘢用眼睛睇唔到，必須用心感受', '星星入面全部都有水井', '日落每日只有一次'],
      explain: '「On ne voit bien qu’avec le cœur. L’essentiel est invisible pour les yeux.」——用心先睇得清楚。',
    },
    en: {
      q: '9. On Earth, what is the Fox’s most precious secret gifted to the Little Prince?',
      options: ['How to draw the perfect sheep', 'What is essential is invisible to the eye; one sees rightly only with the heart', 'Every star hides a well', 'Sunsets happen only once a day'],
      explain: '“It is only with the heart that one can see rightly; what is essential is invisible to the eye.”',
    },
    fr: {
      q: '9. Sur Terre, quel est le plus précieux secret que le Renard confie au Petit Prince ?',
      options: ['Comment dessiner un mouton', 'On ne voit bien qu’avec le cœur, l’essentiel est invisible pour les yeux', 'Chaque étoile cache un puits', 'Le soleil ne se couche qu’une fois'],
      explain: '« On ne voit bien qu’avec le cœur. L’essentiel est invisible pour les yeux. »',
    },
  },
  {
    planetIndex: 8,
    answer: 2,
    zh: {
      q: '10. 面對五千朵一模一樣嘅玫瑰，點解 B-612 嗰一朵依然係宇宙中獨一無二？',
      options: ['因為佢嘅花瓣最紅最大', '因為佢識講法文', '因為小王子為佢花費咗時間、澆水同傾聽，馴服咗佢', '因為佢有四根好尖嘅刺'],
      explain: '「正係因為你為你嘅玫瑰花費咗時間，先至令你嘅玫瑰變得咁重要。」愛同責任賦予咗唯一性。',
    },
    en: {
      q: '10. Among 5,000 identical roses, why is the single rose on B-612 still unique in all the universe?',
      options: ['Her petals are the largest and reddest', 'She can speak French', 'Because of the time, care, and love the Little Prince spent on her', 'Because she has four sharp thorns'],
      explain: 'Because he watered her, sheltered her under glass, and listened to her, she alone is irreplaceable.',
    },
    fr: {
      q: '10. Parmi 5 000 roses semblables, pourquoi la rose de B-612 reste-t-elle unique au monde ?',
      options: ['Ses pétales sont les plus grands', 'Elle sait parler français', 'Par le temps, le soin et l’amour que le Petit Prince lui a consacrés', 'Parce qu’elle a quatre épines'],
      explain: 'Parce qu’il l’a arrosée, abritée sous un globe et écoutée, elle seule est plus importante que toutes les autres.',
    },
  },
];
