import { QUIZ_BANK_100, drawRandomQuiz } from './quizBank100.js';

export { QUIZ_BANK_100, drawRandomQuiz };

/**
 * Trilingual UI text for the 10-of-100 Random Full-Book Little Prince Quiz
 */
export const QUIZ_UI = {
  zh: {
    sectionTitle: '✦ 《小王子》全書百題隨機十問',
    sectionSub: '從《小王子》全書 27 章 100 題題庫每次隨機抽出 10 題！答完可拎專屬證書，AI Agent 亦可以經 MCP 挑戰。',
    navBtn: '❓ 百題十問',
    scoreLabel: (score, answered, total) => `得分：${score} / ${total}（已答 ${answered}/${total} · 題庫 100 題）`,
    correctBadge: '✓ 答啱咗！',
    wrongBadge: '✕ 差少少～ 正確答案：',
    visitHint: '去相關星球睇下 →',
    resetBtn: '🎲 換一組新 10 題',
    rankTitle: (score) => {
      if (score === 10) return '👑 滿分！B-612 星空守護者';
      if (score >= 7) return '🦊 小狐狸嘅摯友';
      if (score >= 4) return '🌹 馴服玫瑰嘅旅人';
      return '🚀 星際見習探險家';
    },
  },
  en: {
    sectionTitle: '✦ 10-of-100 Random Little Prince Quiz',
    sectionSub: 'Each round draws 10 random questions from our 100-question full-book bank (all 27 chapters)!',
    navBtn: '❓ 100-Q Quiz',
    scoreLabel: (score, answered, total) => `Score: ${score} / ${total} (${answered}/${total} answered · 100-Q Bank)`,
    correctBadge: '✓ Correct!',
    wrongBadge: '✕ Not quite—Correct answer: ',
    visitHint: 'Fly to related planet →',
    resetBtn: '🎲 Draw 10 New Questions',
    rankTitle: (score) => {
      if (score === 10) return '👑 Perfect! Guardian of Asteroid B-612';
      if (score >= 7) return '🦊 True Friend of the Fox';
      if (score >= 4) return '🌹 Keeper of the Rose';
      return '🚀 Apprentice Star Traveler';
    },
  },
  fr: {
    sectionTitle: '✦ Quiz Aléatoire (10 sur 100 questions)',
    sectionSub: 'Chaque partie tire au sort 10 questions parmi notre banque de 100 questions sur tout le livre !',
    navBtn: '❓ Quiz (100 Q)',
    scoreLabel: (score, answered, total) => `Score : ${score} / ${total} (${answered}/${total} · Banque de 100 Q)`,
    correctBadge: '✓ Bonne réponse !',
    wrongBadge: '✕ Pas tout à fait — Réponse : ',
    visitHint: 'Voir la planète liée →',
    resetBtn: '🎲 10 nouvelles questions',
    rankTitle: (score) => {
      if (score === 10) return '👑 Parfait ! Gardien de B-612';
      if (score >= 7) return '🦊 Ami fidèle du Renard';
      if (score >= 4) return '🌹 Protecteur de la Rose';
      return '🚀 Apprenti voyageur des étoiles';
    },
  },
};
