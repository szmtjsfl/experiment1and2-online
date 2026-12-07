/****************************** 
 * Experiment1_2_Builder *
 ******************************/

import { core, data, sound, util, visual, hardware } from './lib/psychojs-2026.2.5.js';
const { PsychoJS } = core;
const { TrialHandler, MultiStairHandler } = data;
const { Scheduler } = util;
//some handy aliases as in the psychopy scripts;
const { abs, sin, cos, PI: pi, sqrt } = Math;
const { round } = util;


// store info about the experiment session:
let expName = 'Experiment1_2_Builder';  // from the Builder filename that created this script
let expInfo = {
    '开始位置': ['完整实验（从视觉部分开始）', '调试模式（直接进入听觉部分）'],
    '材料版本': ['1', '2', '3', '4'],
    '组内编号': '001',
    '测试区块顺序': ['自动（奇数编号=中文先，偶数编号=英文先）', '中文→英文', '英文→中文'],
};
let PILOTING = util.getUrlParameters().has('__pilotToken');

// Start code blocks for 'Before Experiment'
var participantNumber;
var orderSet;
var visualNReps;
var visualOrderCode;
var auditoryOrderCode;
var versionText;
var studyFile;
var visualBlockFile;
var auditoryStudyFile1;
var auditoryStudyFile2;
var auditoryBlockFile;
var startLabel;
var introText;
var practiceScore = 0;
var practiceAttempt = 0;
var practicePassed = false;
var practiceEndText = '';
var practiceEndFooter = '';
var currentPracticeLabel = '';
var currentPracticeReminder = '';
// init psychoJS:
const psychoJS = new PsychoJS({
  debug: true
});

// Some translation/word-selection extensions reject an internal request with
// "NoResponse: No response from target". PsychoJS normally turns every
// unhandled rejection on the page into a fatal-looking experiment dialog.
// Ignore only this known extension rejection; keep PsychoJS handling for all
// genuine experiment errors.
const psychoJSUnhandledRejectionHandler = window.onunhandledrejection;
window.onunhandledrejection = function (event) {
  const reason = event?.reason;
  const reasonName = reason?.name ?? '';
  const reasonMessage = reason?.message ?? '';
  const reasonText = `${reasonName}: ${reasonMessage} ${String(reason ?? '')}`;
  if (reasonText.includes('NoResponse') && reasonText.includes('No response from target')) {
    console.warn('Ignored browser-extension rejection:', reason);
    event.preventDefault?.();
    return true;
  }
  return psychoJSUnhandledRejectionHandler
    ? psychoJSUnhandledRejectionHandler.call(window, event)
    : false;
};


function resetCriterionPractice() {
  return async function () {
    practicePassed = false;
    return Scheduler.Event.NEXT;
  };
}

function beginCriterionPractice(attemptScheduler, labelGetter, reminder, attempt) {
  return async function () {
    // A previous attempt in the same practice block has already passed.
    // Stop this pre-scheduled attempt before it can present any trial.
    if (practicePassed) {
      attemptScheduler.stop();
      return Scheduler.Event.NEXT;
    }
    practiceScore = 0;
    practiceAttempt = attempt;
    practicePassed = false;
    currentPracticeLabel = labelGetter();
    currentPracticeReminder = reminder;
    return Scheduler.Event.NEXT;
  };
}

function prepareCriterionPracticeResult() {
  practicePassed = (practiceScore >= 6);
  if (practicePassed) {
    practiceEndText = currentPracticeLabel + '\n\n本轮答对 ' + practiceScore.toString() + '/8 题，已达到练习要求。';
    practiceEndFooter = '按空格进入正式实验';
  } else if (practiceAttempt < 3) {
    practiceEndText = currentPracticeLabel + '\n\n本轮答对 ' + practiceScore.toString() + '/8 题，尚未达到 6/8 的要求。\n\n' + currentPracticeReminder;
    practiceEndFooter = '按空格重新练习（题目顺序会改变）';
  } else {
    practiceEndText = currentPracticeLabel + '\n\n连续三轮仍未达到 6/8。\n请联系实验员，不要继续正式实验。';
    practiceEndFooter = '按空格结束本次实验';
  }
  psychoJS.experiment.addData('practiceAttempt', practiceAttempt);
  psychoJS.experiment.addData('practiceScore', practiceScore);
  psychoJS.experiment.addData('practicePassed', practicePassed);
}

function addCriterionPractice(parentScheduler, snapshot, config, attempt = 1) {
  // Pre-schedule all three attempts in one isolated chain. Attempts 2 and 3
  // stop themselves immediately when an earlier attempt has passed. This is
  // deliberately static: dynamically appended conditional schedulers can be
  // bypassed when the parent flow has already queued the formal trials.
  const criterionScheduler = new Scheduler(psychoJS);
  criterionScheduler.add(resetCriterionPractice());
  for (let attemptNumber = 1; attemptNumber <= 3; attemptNumber += 1) {
    const attemptScheduler = new Scheduler(psychoJS);
    attemptScheduler.add(beginCriterionPractice(
      attemptScheduler, config.label, config.reminder, attemptNumber));
    const trialScheduler = new Scheduler(psychoJS);
    attemptScheduler.add(config.loopBegin(trialScheduler, snapshot));
    attemptScheduler.add(trialScheduler);
    attemptScheduler.add(config.loopEnd);
    attemptScheduler.add(config.endBegin(snapshot));
    attemptScheduler.add(config.endEachFrame());
    attemptScheduler.add(config.endEnd(snapshot));
    criterionScheduler.add(attemptScheduler);
  }
  criterionScheduler.add(async function () {
    if (!practicePassed) {
      return quitPsychoJS('练习连续三轮未达到要求，请联系实验员。', false);
    }
    return Scheduler.Event.NEXT;
  });
  parentScheduler.add(criterionScheduler);
}

const studyPracticeConfig = {
  label: () => '日语视觉生命性判断',
  reminder: '人、动物、植物、果实、蔬菜和花均按F（生命）；其他按J。',
  loopBegin: studyPracticeLoopBegin,
  loopEnd: studyPracticeLoopEnd,
  endBegin: StudyPracticeEndRoutineBegin,
  endEachFrame: StudyPracticeEndRoutineEachFrame,
  endEnd: StudyPracticeEndRoutineEnd,
};

const lexPracticeConfig = {
  label: () => languageName + '视觉词汇判断',
  reminder: 'F=真词，J=假词。',
  loopBegin: lexPracticeLoopBegin,
  loopEnd: lexPracticeLoopEnd,
  endBegin: LexPracticeEndRoutineBegin,
  endEachFrame: LexPracticeEndRoutineEachFrame,
  endEnd: LexPracticeEndRoutineEnd,
};

const auditoryStudyPracticeConfig = {
  label: () => '日语听觉生命性判断',
  reminder: '人、动物、植物、果实、蔬菜和花均按F（生命）；其他按J。',
  loopBegin: audStudyPracticeLoopBegin,
  loopEnd: audStudyPracticeLoopEnd,
  endBegin: AuditoryStudyPracticeEndRoutineBegin,
  endEachFrame: AuditoryStudyPracticeEndRoutineEachFrame,
  endEnd: AuditoryStudyPracticeEndRoutineEnd,
};

const auditoryTestPracticeConfig = {
  label: () => languageName + '听觉词汇判断',
  reminder: 'F=真词，J=假词。',
  loopBegin: audTestPracticeLoopBegin,
  loopEnd: audTestPracticeLoopEnd,
  endBegin: AuditoryTestPracticeEndRoutineBegin,
  endEachFrame: AuditoryTestPracticeEndRoutineEachFrame,
  endEnd: AuditoryTestPracticeEndRoutineEnd,
};

// open window:
psychoJS.openWindow({
  fullscr: true,
  color: new util.Color('#F2F2F2'),
  units: 'height',
  waitBlanking: true,
  backgroundImage: '',
  backgroundFit: 'none',
});
// schedule the experiment:
psychoJS.schedule(psychoJS.gui.DlgFromDict({
  dictionary: expInfo,
  title: expName
}));

const flowScheduler = new Scheduler(psychoJS);
const dialogCancelScheduler = new Scheduler(psychoJS);
psychoJS.scheduleCondition(function() { return (psychoJS.gui.dialogComponent.button === 'OK'); },flowScheduler, dialogCancelScheduler);

// flowScheduler gets run if the participants presses OK
flowScheduler.add(updateInfo); // add timeStamp
flowScheduler.add(experimentInit);
flowScheduler.add(IntroConfirmRoutineBegin());
flowScheduler.add(IntroConfirmRoutineEachFrame());
flowScheduler.add(IntroConfirmRoutineEnd());
const visualSectionLoopScheduler = new Scheduler(psychoJS);
flowScheduler.add(visualSectionLoopBegin(visualSectionLoopScheduler));
flowScheduler.add(visualSectionLoopScheduler);
flowScheduler.add(visualSectionLoopEnd);




























flowScheduler.add(AuditoryVolumeCheckRoutineBegin());
flowScheduler.add(AuditoryVolumeCheckRoutineEachFrame());
flowScheduler.add(AuditoryVolumeCheckRoutineEnd());
flowScheduler.add(AuditoryStudyInstructionsRoutineBegin());
flowScheduler.add(AuditoryStudyInstructionsRoutineEachFrame());
flowScheduler.add(AuditoryStudyInstructionsRoutineEnd());
addCriterionPractice(flowScheduler, undefined, auditoryStudyPracticeConfig);
const audStudyPart1LoopScheduler = new Scheduler(psychoJS);
flowScheduler.add(audStudyPart1LoopBegin(audStudyPart1LoopScheduler));
flowScheduler.add(audStudyPart1LoopScheduler);
flowScheduler.add(audStudyPart1LoopEnd);



flowScheduler.add(AuditoryStudyMidBreakRoutineBegin());
flowScheduler.add(AuditoryStudyMidBreakRoutineEachFrame());
flowScheduler.add(AuditoryStudyMidBreakRoutineEnd());
const audStudyPart2LoopScheduler = new Scheduler(psychoJS);
flowScheduler.add(audStudyPart2LoopBegin(audStudyPart2LoopScheduler));
flowScheduler.add(audStudyPart2LoopScheduler);
flowScheduler.add(audStudyPart2LoopEnd);



flowScheduler.add(AuditoryPreTestBreakRoutineBegin());
flowScheduler.add(AuditoryPreTestBreakRoutineEachFrame());
flowScheduler.add(AuditoryPreTestBreakRoutineEnd());
const audTestBlocksLoopScheduler = new Scheduler(psychoJS);
flowScheduler.add(audTestBlocksLoopBegin(audTestBlocksLoopScheduler));
flowScheduler.add(audTestBlocksLoopScheduler);
flowScheduler.add(audTestBlocksLoopEnd);


















flowScheduler.add(EndPageRoutineBegin());
flowScheduler.add(EndPageRoutineEachFrame());
flowScheduler.add(EndPageRoutineEnd());
flowScheduler.add(quitPsychoJS, '感谢您的参与。', true);

// quit if user presses Cancel in dialog box:
dialogCancelScheduler.add(quitPsychoJS, '感谢您的参与。', false);

psychoJS.start({
  expName: expName,
  expInfo: expInfo,
  resources: [
    {"name": "conditions/AuditoryCNPractice.csv", "path": "resources/conditions/AuditoryCNPractice.csv"},
    {"name": "conditions/AuditoryENPractice.csv", "path": "resources/conditions/AuditoryENPractice.csv"},
    {"name": "conditions/AuditoryJPPractice.csv", "path": "resources/conditions/AuditoryJPPractice.csv"},
    {"name": "conditions/CNPractice.csv", "path": "resources/conditions/CNPractice.csv"},
    {"name": "conditions/ENPractice.csv", "path": "resources/conditions/ENPractice.csv"},
    {"name": "conditions/StudyPractice.csv", "path": "resources/conditions/StudyPractice.csv"},
    {"name": "conditions/V1_AuditoryCNTest_P1_O1.csv", "path": "resources/conditions/V1_AuditoryCNTest_P1_O1.csv"},
    {"name": "conditions/V1_AuditoryCNTest_P1_O2.csv", "path": "resources/conditions/V1_AuditoryCNTest_P1_O2.csv"},
    {"name": "conditions/V1_AuditoryCNTest_P2_O1.csv", "path": "resources/conditions/V1_AuditoryCNTest_P2_O1.csv"},
    {"name": "conditions/V1_AuditoryCNTest_P2_O2.csv", "path": "resources/conditions/V1_AuditoryCNTest_P2_O2.csv"},
    {"name": "conditions/V1_AuditoryENTest_P1_O1.csv", "path": "resources/conditions/V1_AuditoryENTest_P1_O1.csv"},
    {"name": "conditions/V1_AuditoryENTest_P1_O2.csv", "path": "resources/conditions/V1_AuditoryENTest_P1_O2.csv"},
    {"name": "conditions/V1_AuditoryENTest_P2_O1.csv", "path": "resources/conditions/V1_AuditoryENTest_P2_O1.csv"},
    {"name": "conditions/V1_AuditoryENTest_P2_O2.csv", "path": "resources/conditions/V1_AuditoryENTest_P2_O2.csv"},
    {"name": "conditions/V1_AuditoryStudy_P1_O1.csv", "path": "resources/conditions/V1_AuditoryStudy_P1_O1.csv"},
    {"name": "conditions/V1_AuditoryStudy_P1_O2.csv", "path": "resources/conditions/V1_AuditoryStudy_P1_O2.csv"},
    {"name": "conditions/V1_AuditoryStudy_P2_O1.csv", "path": "resources/conditions/V1_AuditoryStudy_P2_O1.csv"},
    {"name": "conditions/V1_AuditoryStudy_P2_O2.csv", "path": "resources/conditions/V1_AuditoryStudy_P2_O2.csv"},
    {"name": "conditions/V1_Auditory_CN-EN_O1.csv", "path": "resources/conditions/V1_Auditory_CN-EN_O1.csv"},
    {"name": "conditions/V1_Auditory_CN-EN_O2.csv", "path": "resources/conditions/V1_Auditory_CN-EN_O2.csv"},
    {"name": "conditions/V1_Auditory_EN-CN_O1.csv", "path": "resources/conditions/V1_Auditory_EN-CN_O1.csv"},
    {"name": "conditions/V1_Auditory_EN-CN_O2.csv", "path": "resources/conditions/V1_Auditory_EN-CN_O2.csv"},
    {"name": "conditions/V1_CN-EN_O1.csv", "path": "resources/conditions/V1_CN-EN_O1.csv"},
    {"name": "conditions/V1_CN-EN_O2.csv", "path": "resources/conditions/V1_CN-EN_O2.csv"},
    {"name": "conditions/V1_CNTest_O1.csv", "path": "resources/conditions/V1_CNTest_O1.csv"},
    {"name": "conditions/V1_CNTest_O2.csv", "path": "resources/conditions/V1_CNTest_O2.csv"},
    {"name": "conditions/V1_EN-CN_O1.csv", "path": "resources/conditions/V1_EN-CN_O1.csv"},
    {"name": "conditions/V1_EN-CN_O2.csv", "path": "resources/conditions/V1_EN-CN_O2.csv"},
    {"name": "conditions/V1_ENTest_O1.csv", "path": "resources/conditions/V1_ENTest_O1.csv"},
    {"name": "conditions/V1_ENTest_O2.csv", "path": "resources/conditions/V1_ENTest_O2.csv"},
    {"name": "conditions/V1_Study_O1.csv", "path": "resources/conditions/V1_Study_O1.csv"},
    {"name": "conditions/V1_Study_O2.csv", "path": "resources/conditions/V1_Study_O2.csv"},
    {"name": "conditions/V2_AuditoryCNTest_P1_O1.csv", "path": "resources/conditions/V2_AuditoryCNTest_P1_O1.csv"},
    {"name": "conditions/V2_AuditoryCNTest_P1_O2.csv", "path": "resources/conditions/V2_AuditoryCNTest_P1_O2.csv"},
    {"name": "conditions/V2_AuditoryCNTest_P2_O1.csv", "path": "resources/conditions/V2_AuditoryCNTest_P2_O1.csv"},
    {"name": "conditions/V2_AuditoryCNTest_P2_O2.csv", "path": "resources/conditions/V2_AuditoryCNTest_P2_O2.csv"},
    {"name": "conditions/V2_AuditoryENTest_P1_O1.csv", "path": "resources/conditions/V2_AuditoryENTest_P1_O1.csv"},
    {"name": "conditions/V2_AuditoryENTest_P1_O2.csv", "path": "resources/conditions/V2_AuditoryENTest_P1_O2.csv"},
    {"name": "conditions/V2_AuditoryENTest_P2_O1.csv", "path": "resources/conditions/V2_AuditoryENTest_P2_O1.csv"},
    {"name": "conditions/V2_AuditoryENTest_P2_O2.csv", "path": "resources/conditions/V2_AuditoryENTest_P2_O2.csv"},
    {"name": "conditions/V2_AuditoryStudy_P1_O1.csv", "path": "resources/conditions/V2_AuditoryStudy_P1_O1.csv"},
    {"name": "conditions/V2_AuditoryStudy_P1_O2.csv", "path": "resources/conditions/V2_AuditoryStudy_P1_O2.csv"},
    {"name": "conditions/V2_AuditoryStudy_P2_O1.csv", "path": "resources/conditions/V2_AuditoryStudy_P2_O1.csv"},
    {"name": "conditions/V2_AuditoryStudy_P2_O2.csv", "path": "resources/conditions/V2_AuditoryStudy_P2_O2.csv"},
    {"name": "conditions/V2_Auditory_CN-EN_O1.csv", "path": "resources/conditions/V2_Auditory_CN-EN_O1.csv"},
    {"name": "conditions/V2_Auditory_CN-EN_O2.csv", "path": "resources/conditions/V2_Auditory_CN-EN_O2.csv"},
    {"name": "conditions/V2_Auditory_EN-CN_O1.csv", "path": "resources/conditions/V2_Auditory_EN-CN_O1.csv"},
    {"name": "conditions/V2_Auditory_EN-CN_O2.csv", "path": "resources/conditions/V2_Auditory_EN-CN_O2.csv"},
    {"name": "conditions/V2_CN-EN_O1.csv", "path": "resources/conditions/V2_CN-EN_O1.csv"},
    {"name": "conditions/V2_CN-EN_O2.csv", "path": "resources/conditions/V2_CN-EN_O2.csv"},
    {"name": "conditions/V2_CNTest_O1.csv", "path": "resources/conditions/V2_CNTest_O1.csv"},
    {"name": "conditions/V2_CNTest_O2.csv", "path": "resources/conditions/V2_CNTest_O2.csv"},
    {"name": "conditions/V2_EN-CN_O1.csv", "path": "resources/conditions/V2_EN-CN_O1.csv"},
    {"name": "conditions/V2_EN-CN_O2.csv", "path": "resources/conditions/V2_EN-CN_O2.csv"},
    {"name": "conditions/V2_ENTest_O1.csv", "path": "resources/conditions/V2_ENTest_O1.csv"},
    {"name": "conditions/V2_ENTest_O2.csv", "path": "resources/conditions/V2_ENTest_O2.csv"},
    {"name": "conditions/V2_Study_O1.csv", "path": "resources/conditions/V2_Study_O1.csv"},
    {"name": "conditions/V2_Study_O2.csv", "path": "resources/conditions/V2_Study_O2.csv"},
    {"name": "conditions/V3_AuditoryCNTest_P1_O1.csv", "path": "resources/conditions/V3_AuditoryCNTest_P1_O1.csv"},
    {"name": "conditions/V3_AuditoryCNTest_P1_O2.csv", "path": "resources/conditions/V3_AuditoryCNTest_P1_O2.csv"},
    {"name": "conditions/V3_AuditoryCNTest_P2_O1.csv", "path": "resources/conditions/V3_AuditoryCNTest_P2_O1.csv"},
    {"name": "conditions/V3_AuditoryCNTest_P2_O2.csv", "path": "resources/conditions/V3_AuditoryCNTest_P2_O2.csv"},
    {"name": "conditions/V3_AuditoryENTest_P1_O1.csv", "path": "resources/conditions/V3_AuditoryENTest_P1_O1.csv"},
    {"name": "conditions/V3_AuditoryENTest_P1_O2.csv", "path": "resources/conditions/V3_AuditoryENTest_P1_O2.csv"},
    {"name": "conditions/V3_AuditoryENTest_P2_O1.csv", "path": "resources/conditions/V3_AuditoryENTest_P2_O1.csv"},
    {"name": "conditions/V3_AuditoryENTest_P2_O2.csv", "path": "resources/conditions/V3_AuditoryENTest_P2_O2.csv"},
    {"name": "conditions/V3_AuditoryStudy_P1_O1.csv", "path": "resources/conditions/V3_AuditoryStudy_P1_O1.csv"},
    {"name": "conditions/V3_AuditoryStudy_P1_O2.csv", "path": "resources/conditions/V3_AuditoryStudy_P1_O2.csv"},
    {"name": "conditions/V3_AuditoryStudy_P2_O1.csv", "path": "resources/conditions/V3_AuditoryStudy_P2_O1.csv"},
    {"name": "conditions/V3_AuditoryStudy_P2_O2.csv", "path": "resources/conditions/V3_AuditoryStudy_P2_O2.csv"},
    {"name": "conditions/V3_Auditory_CN-EN_O1.csv", "path": "resources/conditions/V3_Auditory_CN-EN_O1.csv"},
    {"name": "conditions/V3_Auditory_CN-EN_O2.csv", "path": "resources/conditions/V3_Auditory_CN-EN_O2.csv"},
    {"name": "conditions/V3_Auditory_EN-CN_O1.csv", "path": "resources/conditions/V3_Auditory_EN-CN_O1.csv"},
    {"name": "conditions/V3_Auditory_EN-CN_O2.csv", "path": "resources/conditions/V3_Auditory_EN-CN_O2.csv"},
    {"name": "conditions/V3_CN-EN_O1.csv", "path": "resources/conditions/V3_CN-EN_O1.csv"},
    {"name": "conditions/V3_CN-EN_O2.csv", "path": "resources/conditions/V3_CN-EN_O2.csv"},
    {"name": "conditions/V3_CNTest_O1.csv", "path": "resources/conditions/V3_CNTest_O1.csv"},
    {"name": "conditions/V3_CNTest_O2.csv", "path": "resources/conditions/V3_CNTest_O2.csv"},
    {"name": "conditions/V3_EN-CN_O1.csv", "path": "resources/conditions/V3_EN-CN_O1.csv"},
    {"name": "conditions/V3_EN-CN_O2.csv", "path": "resources/conditions/V3_EN-CN_O2.csv"},
    {"name": "conditions/V3_ENTest_O1.csv", "path": "resources/conditions/V3_ENTest_O1.csv"},
    {"name": "conditions/V3_ENTest_O2.csv", "path": "resources/conditions/V3_ENTest_O2.csv"},
    {"name": "conditions/V3_Study_O1.csv", "path": "resources/conditions/V3_Study_O1.csv"},
    {"name": "conditions/V3_Study_O2.csv", "path": "resources/conditions/V3_Study_O2.csv"},
    {"name": "conditions/V4_AuditoryCNTest_P1_O1.csv", "path": "resources/conditions/V4_AuditoryCNTest_P1_O1.csv"},
    {"name": "conditions/V4_AuditoryCNTest_P1_O2.csv", "path": "resources/conditions/V4_AuditoryCNTest_P1_O2.csv"},
    {"name": "conditions/V4_AuditoryCNTest_P2_O1.csv", "path": "resources/conditions/V4_AuditoryCNTest_P2_O1.csv"},
    {"name": "conditions/V4_AuditoryCNTest_P2_O2.csv", "path": "resources/conditions/V4_AuditoryCNTest_P2_O2.csv"},
    {"name": "conditions/V4_AuditoryENTest_P1_O1.csv", "path": "resources/conditions/V4_AuditoryENTest_P1_O1.csv"},
    {"name": "conditions/V4_AuditoryENTest_P1_O2.csv", "path": "resources/conditions/V4_AuditoryENTest_P1_O2.csv"},
    {"name": "conditions/V4_AuditoryENTest_P2_O1.csv", "path": "resources/conditions/V4_AuditoryENTest_P2_O1.csv"},
    {"name": "conditions/V4_AuditoryENTest_P2_O2.csv", "path": "resources/conditions/V4_AuditoryENTest_P2_O2.csv"},
    {"name": "conditions/V4_AuditoryStudy_P1_O1.csv", "path": "resources/conditions/V4_AuditoryStudy_P1_O1.csv"},
    {"name": "conditions/V4_AuditoryStudy_P1_O2.csv", "path": "resources/conditions/V4_AuditoryStudy_P1_O2.csv"},
    {"name": "conditions/V4_AuditoryStudy_P2_O1.csv", "path": "resources/conditions/V4_AuditoryStudy_P2_O1.csv"},
    {"name": "conditions/V4_AuditoryStudy_P2_O2.csv", "path": "resources/conditions/V4_AuditoryStudy_P2_O2.csv"},
    {"name": "conditions/V4_Auditory_CN-EN_O1.csv", "path": "resources/conditions/V4_Auditory_CN-EN_O1.csv"},
    {"name": "conditions/V4_Auditory_CN-EN_O2.csv", "path": "resources/conditions/V4_Auditory_CN-EN_O2.csv"},
    {"name": "conditions/V4_Auditory_EN-CN_O1.csv", "path": "resources/conditions/V4_Auditory_EN-CN_O1.csv"},
    {"name": "conditions/V4_Auditory_EN-CN_O2.csv", "path": "resources/conditions/V4_Auditory_EN-CN_O2.csv"},
    {"name": "conditions/V4_CN-EN_O1.csv", "path": "resources/conditions/V4_CN-EN_O1.csv"},
    {"name": "conditions/V4_CN-EN_O2.csv", "path": "resources/conditions/V4_CN-EN_O2.csv"},
    {"name": "conditions/V4_CNTest_O1.csv", "path": "resources/conditions/V4_CNTest_O1.csv"},
    {"name": "conditions/V4_CNTest_O2.csv", "path": "resources/conditions/V4_CNTest_O2.csv"},
    {"name": "conditions/V4_EN-CN_O1.csv", "path": "resources/conditions/V4_EN-CN_O1.csv"},
    {"name": "conditions/V4_EN-CN_O2.csv", "path": "resources/conditions/V4_EN-CN_O2.csv"},
    {"name": "conditions/V4_ENTest_O1.csv", "path": "resources/conditions/V4_ENTest_O1.csv"},
    {"name": "conditions/V4_ENTest_O2.csv", "path": "resources/conditions/V4_ENTest_O2.csv"},
    {"name": "conditions/V4_Study_O1.csv", "path": "resources/conditions/V4_Study_O1.csv"},
    {"name": "conditions/V4_Study_O2.csv", "path": "resources/conditions/V4_Study_O2.csv"},
    {"name": "嘀嘀.wav", "path": "resources/嘀嘀.wav"},
    {"name": "语音材料/中文材料-假词/001_来板.wav", "path": "resources/语音材料/中文材料-假词/001_来板.wav"},
    {"name": "语音材料/中文材料-假词/002_开林.wav", "path": "resources/语音材料/中文材料-假词/002_开林.wav"},
    {"name": "语音材料/中文材料-假词/003_运剧.wav", "path": "resources/语音材料/中文材料-假词/003_运剧.wav"},
    {"name": "语音材料/中文材料-假词/004_投方.wav", "path": "resources/语音材料/中文材料-假词/004_投方.wav"},
    {"name": "语音材料/中文材料-假词/005_听持.wav", "path": "resources/语音材料/中文材料-假词/005_听持.wav"},
    {"name": "语音材料/中文材料-假词/006_管因.wav", "path": "resources/语音材料/中文材料-假词/006_管因.wav"},
    {"name": "语音材料/中文材料-假词/007_婚脚.wav", "path": "resources/语音材料/中文材料-假词/007_婚脚.wav"},
    {"name": "语音材料/中文材料-假词/008_全娘.wav", "path": "resources/语音材料/中文材料-假词/008_全娘.wav"},
    {"name": "语音材料/中文材料-假词/009_办绝.wav", "path": "resources/语音材料/中文材料-假词/009_办绝.wav"},
    {"name": "语音材料/中文材料-假词/010_特端.wav", "path": "resources/语音材料/中文材料-假词/010_特端.wav"},
    {"name": "语音材料/中文材料-假词/011_让流.wav", "path": "resources/语音材料/中文材料-假词/011_让流.wav"},
    {"name": "语音材料/中文材料-假词/012_美病.wav", "path": "resources/语音材料/中文材料-假词/012_美病.wav"},
    {"name": "语音材料/中文材料-假词/013_交魔.wav", "path": "resources/语音材料/中文材料-假词/013_交魔.wav"},
    {"name": "语音材料/中文材料-假词/014_圣点.wav", "path": "resources/语音材料/中文材料-假词/014_圣点.wav"},
    {"name": "语音材料/中文材料-假词/015_爱营.wav", "path": "resources/语音材料/中文材料-假词/015_爱营.wav"},
    {"name": "语音材料/中文材料-假词/016_位案.wav", "path": "resources/语音材料/中文材料-假词/016_位案.wav"},
    {"name": "语音材料/中文材料-假词/017_味考.wav", "path": "resources/语音材料/中文材料-假词/017_味考.wav"},
    {"name": "语音材料/中文材料-假词/018_油定.wav", "path": "resources/语音材料/中文材料-假词/018_油定.wav"},
    {"name": "语音材料/中文材料-假词/019_除标.wav", "path": "resources/语音材料/中文材料-假词/019_除标.wav"},
    {"name": "语音材料/中文材料-假词/020_最腿.wav", "path": "resources/语音材料/中文材料-假词/020_最腿.wav"},
    {"name": "语音材料/中文材料-假词/021_局慢.wav", "path": "resources/语音材料/中文材料-假词/021_局慢.wav"},
    {"name": "语音材料/中文材料-假词/022_列马.wav", "path": "resources/语音材料/中文材料-假词/022_列马.wav"},
    {"name": "语音材料/中文材料-假词/023_顿费.wav", "path": "resources/语音材料/中文材料-假词/023_顿费.wav"},
    {"name": "语音材料/中文材料-假词/024_感边.wav", "path": "resources/语音材料/中文材料-假词/024_感边.wav"},
    {"name": "语音材料/中文材料-假词/025_黑顾.wav", "path": "resources/语音材料/中文材料-假词/025_黑顾.wav"},
    {"name": "语音材料/中文材料-假词/026_报博.wav", "path": "resources/语音材料/中文材料-假词/026_报博.wav"},
    {"name": "语音材料/中文材料-假词/027_判布.wav", "path": "resources/语音材料/中文材料-假词/027_判布.wav"},
    {"name": "语音材料/中文材料-假词/028_白下.wav", "path": "resources/语音材料/中文材料-假词/028_白下.wav"},
    {"name": "语音材料/中文材料-假词/029_锁警.wav", "path": "resources/语音材料/中文材料-假词/029_锁警.wav"},
    {"name": "语音材料/中文材料-假词/030_海脸.wav", "path": "resources/语音材料/中文材料-假词/030_海脸.wav"},
    {"name": "语音材料/中文材料-假词/031_所色.wav", "path": "resources/语音材料/中文材料-假词/031_所色.wav"},
    {"name": "语音材料/中文材料-假词/032_太告.wav", "path": "resources/语音材料/中文材料-假词/032_太告.wav"},
    {"name": "语音材料/中文材料-假词/033_章身.wav", "path": "resources/语音材料/中文材料-假词/033_章身.wav"},
    {"name": "语音材料/中文材料-假词/034_挂两.wav", "path": "resources/语音材料/中文材料-假词/034_挂两.wav"},
    {"name": "语音材料/中文材料-假词/035_河起.wav", "path": "resources/语音材料/中文材料-假词/035_河起.wav"},
    {"name": "语音材料/中文材料-假词/036_谢虫.wav", "path": "resources/语音材料/中文材料-假词/036_谢虫.wav"},
    {"name": "语音材料/中文材料-假词/037_才钟.wav", "path": "resources/语音材料/中文材料-假词/037_才钟.wav"},
    {"name": "语音材料/中文材料-假词/038_徒美.wav", "path": "resources/语音材料/中文材料-假词/038_徒美.wav"},
    {"name": "语音材料/中文材料-假词/039_怪资.wav", "path": "resources/语音材料/中文材料-假词/039_怪资.wav"},
    {"name": "语音材料/中文材料-假词/040_非导.wav", "path": "resources/语音材料/中文材料-假词/040_非导.wav"},
    {"name": "语音材料/中文材料-真词/001_铅笔.wav", "path": "resources/语音材料/中文材料-真词/001_铅笔.wav"},
    {"name": "语音材料/中文材料-真词/002_伯母.wav", "path": "resources/语音材料/中文材料-真词/002_伯母.wav"},
    {"name": "语音材料/中文材料-真词/003_公司.wav", "path": "resources/语音材料/中文材料-真词/003_公司.wav"},
    {"name": "语音材料/中文材料-真词/004_家具.wav", "path": "resources/语音材料/中文材料-真词/004_家具.wav"},
    {"name": "语音材料/中文材料-真词/005_家人.wav", "path": "resources/语音材料/中文材料-真词/005_家人.wav"},
    {"name": "语音材料/中文材料-真词/006_男友.wav", "path": "resources/语音材料/中文材料-真词/006_男友.wav"},
    {"name": "语音材料/中文材料-真词/007_牛肉.wav", "path": "resources/语音材料/中文材料-真词/007_牛肉.wav"},
    {"name": "语音材料/中文材料-真词/008_牛奶.wav", "path": "resources/语音材料/中文材料-真词/008_牛奶.wav"},
    {"name": "语音材料/中文材料-真词/009_机场.wav", "path": "resources/语音材料/中文材料-真词/009_机场.wav"},
    {"name": "语音材料/中文材料-真词/010_公园.wav", "path": "resources/语音材料/中文材料-真词/010_公园.wav"},
    {"name": "语音材料/中文材料-真词/011_杂志.wav", "path": "resources/语音材料/中文材料-真词/011_杂志.wav"},
    {"name": "语音材料/中文材料-真词/012_员工.wav", "path": "resources/语音材料/中文材料-真词/012_员工.wav"},
    {"name": "语音材料/中文材料-真词/013_住所.wav", "path": "resources/语音材料/中文材料-真词/013_住所.wav"},
    {"name": "语音材料/中文材料-真词/014_女生.wav", "path": "resources/语音材料/中文材料-真词/014_女生.wav"},
    {"name": "语音材料/中文材料-真词/015_记者.wav", "path": "resources/语音材料/中文材料-真词/015_记者.wav"},
    {"name": "语音材料/中文材料-真词/016_市民.wav", "path": "resources/语音材料/中文材料-真词/016_市民.wav"},
    {"name": "语音材料/中文材料-真词/017_小猫.wav", "path": "resources/语音材料/中文材料-真词/017_小猫.wav"},
    {"name": "语音材料/中文材料-真词/018_建筑.wav", "path": "resources/语音材料/中文材料-真词/018_建筑.wav"},
    {"name": "语音材料/中文材料-真词/019_信件.wav", "path": "resources/语音材料/中文材料-真词/019_信件.wav"},
    {"name": "语音材料/中文材料-真词/020_店员.wav", "path": "resources/语音材料/中文材料-真词/020_店员.wav"},
    {"name": "语音材料/中文材料-真词/021_动物.wav", "path": "resources/语音材料/中文材料-真词/021_动物.wav"},
    {"name": "语音材料/中文材料-真词/022_楼梯.wav", "path": "resources/语音材料/中文材料-真词/022_楼梯.wav"},
    {"name": "语音材料/中文材料-真词/023_玩偶.wav", "path": "resources/语音材料/中文材料-真词/023_玩偶.wav"},
    {"name": "语音材料/中文材料-真词/024_父母.wav", "path": "resources/语音材料/中文材料-真词/024_父母.wav"},
    {"name": "语音材料/中文材料-真词/025_选手.wav", "path": "resources/语音材料/中文材料-真词/025_选手.wav"},
    {"name": "语音材料/中文材料-真词/026_照片.wav", "path": "resources/语音材料/中文材料-真词/026_照片.wav"},
    {"name": "语音材料/中文材料-真词/027_电池.wav", "path": "resources/语音材料/中文材料-真词/027_电池.wav"},
    {"name": "语音材料/中文材料-真词/028_豆腐.wav", "path": "resources/语音材料/中文材料-真词/028_豆腐.wav"},
    {"name": "语音材料/中文材料-真词/029_字典.wav", "path": "resources/语音材料/中文材料-真词/029_字典.wav"},
    {"name": "语音材料/中文材料-真词/030_画家.wav", "path": "resources/语音材料/中文材料-真词/030_画家.wav"},
    {"name": "语音材料/中文材料-真词/031_乘客.wav", "path": "resources/语音材料/中文材料-真词/031_乘客.wav"},
    {"name": "语音材料/中文材料-真词/032_婴儿.wav", "path": "resources/语音材料/中文材料-真词/032_婴儿.wav"},
    {"name": "语音材料/中文材料-真词/033_老鼠.wav", "path": "resources/语音材料/中文材料-真词/033_老鼠.wav"},
    {"name": "语音材料/中文材料-真词/034_姐妹.wav", "path": "resources/语音材料/中文材料-真词/034_姐妹.wav"},
    {"name": "语音材料/中文材料-真词/035_主妇.wav", "path": "resources/语音材料/中文材料-真词/035_主妇.wav"},
    {"name": "语音材料/中文材料-真词/036_犯人.wav", "path": "resources/语音材料/中文材料-真词/036_犯人.wav"},
    {"name": "语音材料/中文材料-真词/037_患者.wav", "path": "resources/语音材料/中文材料-真词/037_患者.wav"},
    {"name": "语音材料/中文材料-真词/038_作业.wav", "path": "resources/语音材料/中文材料-真词/038_作业.wav"},
    {"name": "语音材料/中文材料-真词/039_地图.wav", "path": "resources/语音材料/中文材料-真词/039_地图.wav"},
    {"name": "语音材料/中文材料-真词/040_玄关.wav", "path": "resources/语音材料/中文材料-真词/040_玄关.wav"},
    {"name": "语音材料/日语材料-中文对应/001_鉛筆.wav", "path": "resources/语音材料/日语材料-中文对应/001_鉛筆.wav"},
    {"name": "语音材料/日语材料-中文对应/002_伯母.wav", "path": "resources/语音材料/日语材料-中文对应/002_伯母.wav"},
    {"name": "语音材料/日语材料-中文对应/003_会社.wav", "path": "resources/语音材料/日语材料-中文对应/003_会社.wav"},
    {"name": "语音材料/日语材料-中文对应/004_家具.wav", "path": "resources/语音材料/日语材料-中文对应/004_家具.wav"},
    {"name": "语音材料/日语材料-中文对应/005_家族.wav", "path": "resources/语音材料/日语材料-中文对应/005_家族.wav"},
    {"name": "语音材料/日语材料-中文对应/006_彼氏.wav", "path": "resources/语音材料/日语材料-中文对应/006_彼氏.wav"},
    {"name": "语音材料/日语材料-中文对应/007_牛肉.wav", "path": "resources/语音材料/日语材料-中文对应/007_牛肉.wav"},
    {"name": "语音材料/日语材料-中文对应/008_牛乳.wav", "path": "resources/语音材料/日语材料-中文对应/008_牛乳.wav"},
    {"name": "语音材料/日语材料-中文对应/009_空港.wav", "path": "resources/语音材料/日语材料-中文对应/009_空港.wav"},
    {"name": "语音材料/日语材料-中文对应/010_公園.wav", "path": "resources/语音材料/日语材料-中文对应/010_公園.wav"},
    {"name": "语音材料/日语材料-中文对应/011_雑誌.wav", "path": "resources/语音材料/日语材料-中文对应/011_雑誌.wav"},
    {"name": "语音材料/日语材料-中文对应/012_社員.wav", "path": "resources/语音材料/日语材料-中文对应/012_社員.wav"},
    {"name": "语音材料/日语材料-中文对应/013_住所.wav", "path": "resources/语音材料/日语材料-中文对应/013_住所.wav"},
    {"name": "语音材料/日语材料-中文对应/014_女子.wav", "path": "resources/语音材料/日语材料-中文对应/014_女子.wav"},
    {"name": "语音材料/日语材料-中文对应/015_記者.wav", "path": "resources/语音材料/日语材料-中文对应/015_記者.wav"},
    {"name": "语音材料/日语材料-中文对应/016_市民.wav", "path": "resources/语音材料/日语材料-中文对应/016_市民.wav"},
    {"name": "语音材料/日语材料-中文对应/017_子猫.wav", "path": "resources/语音材料/日语材料-中文对应/017_子猫.wav"},
    {"name": "语音材料/日语材料-中文对应/018_建物.wav", "path": "resources/语音材料/日语材料-中文对应/018_建物.wav"},
    {"name": "语音材料/日语材料-中文对应/019_手紙.wav", "path": "resources/语音材料/日语材料-中文对应/019_手紙.wav"},
    {"name": "语音材料/日语材料-中文对应/020_店員.wav", "path": "resources/语音材料/日语材料-中文对应/020_店員.wav"},
    {"name": "语音材料/日语材料-中文对应/021_動物.wav", "path": "resources/语音材料/日语材料-中文对应/021_動物.wav"},
    {"name": "语音材料/日语材料-中文对应/022_階段.wav", "path": "resources/语音材料/日语材料-中文对应/022_階段.wav"},
    {"name": "语音材料/日语材料-中文对应/023_人形.wav", "path": "resources/语音材料/日语材料-中文对应/023_人形.wav"},
    {"name": "语音材料/日语材料-中文对应/024_両親.wav", "path": "resources/语音材料/日语材料-中文对应/024_両親.wav"},
    {"name": "语音材料/日语材料-中文对应/025_選手.wav", "path": "resources/语音材料/日语材料-中文对应/025_選手.wav"},
    {"name": "语音材料/日语材料-中文对应/026_写真.wav", "path": "resources/语音材料/日语材料-中文对应/026_写真.wav"},
    {"name": "语音材料/日语材料-中文对应/027_電池.wav", "path": "resources/语音材料/日语材料-中文对应/027_電池.wav"},
    {"name": "语音材料/日语材料-中文对应/028_豆腐.wav", "path": "resources/语音材料/日语材料-中文对应/028_豆腐.wav"},
    {"name": "语音材料/日语材料-中文对应/029_辞書.wav", "path": "resources/语音材料/日语材料-中文对应/029_辞書.wav"},
    {"name": "语音材料/日语材料-中文对应/030_画家.wav", "path": "resources/语音材料/日语材料-中文对应/030_画家.wav"},
    {"name": "语音材料/日语材料-中文对应/031_乗客.wav", "path": "resources/语音材料/日语材料-中文对应/031_乗客.wav"},
    {"name": "语音材料/日语材料-中文对应/032_赤ちゃん.wav", "path": "resources/语音材料/日语材料-中文对应/032_赤ちゃん.wav"},
    {"name": "语音材料/日语材料-中文对应/033_ねずみ.wav", "path": "resources/语音材料/日语材料-中文对应/033_ねずみ.wav"},
    {"name": "语音材料/日语材料-中文对应/034_姉妹.wav", "path": "resources/语音材料/日语材料-中文对应/034_姉妹.wav"},
    {"name": "语音材料/日语材料-中文对应/035_主婦.wav", "path": "resources/语音材料/日语材料-中文对应/035_主婦.wav"},
    {"name": "语音材料/日语材料-中文对应/036_犯人.wav", "path": "resources/语音材料/日语材料-中文对应/036_犯人.wav"},
    {"name": "语音材料/日语材料-中文对应/037_患者.wav", "path": "resources/语音材料/日语材料-中文对应/037_患者.wav"},
    {"name": "语音材料/日语材料-中文对应/038_宿題.wav", "path": "resources/语音材料/日语材料-中文对应/038_宿題.wav"},
    {"name": "语音材料/日语材料-中文对应/039_地図.wav", "path": "resources/语音材料/日语材料-中文对应/039_地図.wav"},
    {"name": "语音材料/日语材料-中文对应/040_玄関.wav", "path": "resources/语音材料/日语材料-中文对应/040_玄関.wav"},
    {"name": "语音材料/日语材料-外来语/001_クッキー.wav", "path": "resources/语音材料/日语材料-外来语/001_クッキー.wav"},
    {"name": "语音材料/日语材料-外来语/002_ゲーム.wav", "path": "resources/语音材料/日语材料-外来语/002_ゲーム.wav"},
    {"name": "语音材料/日语材料-外来语/003_ケチャップ.wav", "path": "resources/语音材料/日语材料-外来语/003_ケチャップ.wav"},
    {"name": "语音材料/日语材料-外来语/004_コーラ.wav", "path": "resources/语音材料/日语材料-外来语/004_コーラ.wav"},
    {"name": "语音材料/日语材料-外来语/005_ジーンズ.wav", "path": "resources/语音材料/日语材料-外来语/005_ジーンズ.wav"},
    {"name": "语音材料/日语材料-外来语/006_ジュース.wav", "path": "resources/语音材料/日语材料-外来语/006_ジュース.wav"},
    {"name": "语音材料/日语材料-外来语/007_スカート.wav", "path": "resources/语音材料/日语材料-外来语/007_スカート.wav"},
    {"name": "语音材料/日语材料-外来语/008_スプーン.wav", "path": "resources/语音材料/日语材料-外来语/008_スプーン.wav"},
    {"name": "语音材料/日语材料-外来语/009_チーズ.wav", "path": "resources/语音材料/日语材料-外来语/009_チーズ.wav"},
    {"name": "语音材料/日语材料-外来语/010_テープ.wav", "path": "resources/语音材料/日语材料-外来语/010_テープ.wav"},
    {"name": "语音材料/日语材料-外来语/011_トイレ.wav", "path": "resources/语音材料/日语材料-外来语/011_トイレ.wav"},
    {"name": "语音材料/日语材料-外来语/012_ネクタイ.wav", "path": "resources/语音材料/日语材料-外来语/012_ネクタイ.wav"},
    {"name": "语音材料/日语材料-外来语/013_バター.wav", "path": "resources/语音材料/日语材料-外来语/013_バター.wav"},
    {"name": "语音材料/日语材料-外来语/014_ビデオ.wav", "path": "resources/语音材料/日语材料-外来语/014_ビデオ.wav"},
    {"name": "语音材料/日语材料-外来语/015_フォーク.wav", "path": "resources/语音材料/日语材料-外来语/015_フォーク.wav"},
    {"name": "语音材料/日语材料-外来语/016_ペット.wav", "path": "resources/语音材料/日语材料-外来语/016_ペット.wav"},
    {"name": "语音材料/日语材料-外来语/017_ベルト.wav", "path": "resources/语音材料/日语材料-外来语/017_ベルト.wav"},
    {"name": "语音材料/日语材料-外来语/018_ポケット.wav", "path": "resources/语音材料/日语材料-外来语/018_ポケット.wav"},
    {"name": "语音材料/日语材料-外来语/019_ワイン.wav", "path": "resources/语音材料/日语材料-外来语/019_ワイン.wav"},
    {"name": "语音材料/日语材料-外来语/020_ウエーター.wav", "path": "resources/语音材料/日语材料-外来语/020_ウエーター.wav"},
    {"name": "语音材料/日语材料-外来语/021_エンジニア.wav", "path": "resources/语音材料/日语材料-外来语/021_エンジニア.wav"},
    {"name": "语音材料/日语材料-外来语/022_スパイ.wav", "path": "resources/语音材料/日语材料-外来语/022_スパイ.wav"},
    {"name": "语音材料/日语材料-外来语/023_ダンサー.wav", "path": "resources/语音材料/日语材料-外来语/023_ダンサー.wav"},
    {"name": "语音材料/日语材料-外来语/024_デザイナー.wav", "path": "resources/语音材料/日语材料-外来语/024_デザイナー.wav"},
    {"name": "语音材料/日语材料-外来语/025_ランナー.wav", "path": "resources/语音材料/日语材料-外来语/025_ランナー.wav"},
    {"name": "语音材料/日语材料-外来语/026_パイロット.wav", "path": "resources/语音材料/日语材料-外来语/026_パイロット.wav"},
    {"name": "语音材料/日语材料-外来语/027_オーナー.wav", "path": "resources/语音材料/日语材料-外来语/027_オーナー.wav"},
    {"name": "语音材料/日语材料-外来语/028_カップル.wav", "path": "resources/语音材料/日语材料-外来语/028_カップル.wav"},
    {"name": "语音材料/日语材料-外来语/029_ゲスト.wav", "path": "resources/语音材料/日语材料-外来语/029_ゲスト.wav"},
    {"name": "语音材料/日语材料-外来语/030_メンバー.wav", "path": "resources/语音材料/日语材料-外来语/030_メンバー.wav"},
    {"name": "语音材料/日语材料-外来语/031_モンキー.wav", "path": "resources/语音材料/日语材料-外来语/031_モンキー.wav"},
    {"name": "语音材料/日语材料-外来语/032_ユーザー.wav", "path": "resources/语音材料/日语材料-外来语/032_ユーザー.wav"},
    {"name": "语音材料/日语材料-外来语/033_ライダー.wav", "path": "resources/语音材料/日语材料-外来语/033_ライダー.wav"},
    {"name": "语音材料/日语材料-外来语/034_ハムスター.wav", "path": "resources/语音材料/日语材料-外来语/034_ハムスター.wav"},
    {"name": "语音材料/日语材料-外来语/035_ライバル.wav", "path": "resources/语音材料/日语材料-外来语/035_ライバル.wav"},
    {"name": "语音材料/日语材料-外来语/036_パートナー.wav", "path": "resources/语音材料/日语材料-外来语/036_パートナー.wav"},
    {"name": "语音材料/日语材料-外来语/037_ヘルパー.wav", "path": "resources/语音材料/日语材料-外来语/037_ヘルパー.wav"},
    {"name": "语音材料/日语材料-外来语/038_マネージャー.wav", "path": "resources/语音材料/日语材料-外来语/038_マネージャー.wav"},
    {"name": "语音材料/日语材料-外来语/039_リボン.wav", "path": "resources/语音材料/日语材料-外来语/039_リボン.wav"},
    {"name": "语音材料/日语材料-外来语/040_マスク.wav", "path": "resources/语音材料/日语材料-外来语/040_マスク.wav"},
    {"name": "语音材料/练习材料-中文/001_月亮.wav", "path": "resources/语音材料/练习材料-中文/001_月亮.wav"},
    {"name": "语音材料/练习材料-中文/002_河流.wav", "path": "resources/语音材料/练习材料-中文/002_河流.wav"},
    {"name": "语音材料/练习材料-中文/003_雨伞.wav", "path": "resources/语音材料/练习材料-中文/003_雨伞.wav"},
    {"name": "语音材料/练习材料-中文/004_牙刷.wav", "path": "resources/语音材料/练习材料-中文/004_牙刷.wav"},
    {"name": "语音材料/练习材料-中文/005_灯床.wav", "path": "resources/语音材料/练习材料-中文/005_灯床.wav"},
    {"name": "语音材料/练习材料-中文/006_桥云.wav", "path": "resources/语音材料/练习材料-中文/006_桥云.wav"},
    {"name": "语音材料/练习材料-中文/007_鞋雨.wav", "path": "resources/语音材料/练习材料-中文/007_鞋雨.wav"},
    {"name": "语音材料/练习材料-中文/008_墙米.wav", "path": "resources/语音材料/练习材料-中文/008_墙米.wav"},
    {"name": "语音材料/练习材料-日语/001_ひつじ.wav", "path": "resources/语音材料/练习材料-日语/001_ひつじ.wav"},
    {"name": "语音材料/练习材料-日语/002_にわとり.wav", "path": "resources/语音材料/练习材料-日语/002_にわとり.wav"},
    {"name": "语音材料/练习材料-日语/003_ぶた.wav", "path": "resources/语音材料/练习材料-日语/003_ぶた.wav"},
    {"name": "语音材料/练习材料-日语/004_ひまわり.wav", "path": "resources/语音材料/练习材料-日语/004_ひまわり.wav"},
    {"name": "语音材料/练习材料-日语/005_ゆき.wav", "path": "resources/语音材料/练习材料-日语/005_ゆき.wav"},
    {"name": "语音材料/练习材料-日语/006_みち.wav", "path": "resources/语音材料/练习材料-日语/006_みち.wav"},
    {"name": "语音材料/练习材料-日语/007_いし.wav", "path": "resources/语音材料/练习材料-日语/007_いし.wav"},
    {"name": "语音材料/练习材料-日语/008_くすり.wav", "path": "resources/语音材料/练习材料-日语/008_くすり.wav"},
    {"name": "语音材料/练习材料-英语/001_window.wav", "path": "resources/语音材料/练习材料-英语/001_window.wav"},
    {"name": "语音材料/练习材料-英语/002_garden.wav", "path": "resources/语音材料/练习材料-英语/002_garden.wav"},
    {"name": "语音材料/练习材料-英语/003_music.wav", "path": "resources/语音材料/练习材料-英语/003_music.wav"},
    {"name": "语音材料/练习材料-英语/004_yellow.wav", "path": "resources/语音材料/练习材料-英语/004_yellow.wav"},
    {"name": "语音材料/练习材料-英语/005_flarm.wav", "path": "resources/语音材料/练习材料-英语/005_flarm.wav"},
    {"name": "语音材料/练习材料-英语/006_nustel.wav", "path": "resources/语音材料/练习材料-英语/006_nustel.wav"},
    {"name": "语音材料/练习材料-英语/007_brone.wav", "path": "resources/语音材料/练习材料-英语/007_brone.wav"},
    {"name": "语音材料/练习材料-英语/008_smoop.wav", "path": "resources/语音材料/练习材料-英语/008_smoop.wav"},
    {"name": "语音材料/英语材料-假词/001_boolie.wav", "path": "resources/语音材料/英语材料-假词/001_boolie.wav"},
    {"name": "语音材料/英语材料-假词/002_gake.wav", "path": "resources/语音材料/英语材料-假词/002_gake.wav"},
    {"name": "语音材料/英语材料-假词/003_kunchup.wav", "path": "resources/语音材料/英语材料-假词/003_kunchup.wav"},
    {"name": "语音材料/英语材料-假词/004_copo.wav", "path": "resources/语音材料/英语材料-假词/004_copo.wav"},
    {"name": "语音材料/英语材料-假词/005_jeaps.wav", "path": "resources/语音材料/英语材料-假词/005_jeaps.wav"},
    {"name": "语音材料/英语材料-假词/006_jeece.wav", "path": "resources/语音材料/英语材料-假词/006_jeece.wav"},
    {"name": "语音材料/英语材料-假词/007_skime.wav", "path": "resources/语音材料/英语材料-假词/007_skime.wav"},
    {"name": "语音材料/英语材料-假词/008_floon.wav", "path": "resources/语音材料/英语材料-假词/008_floon.wav"},
    {"name": "语音材料/英语材料-假词/009_cheeve.wav", "path": "resources/语音材料/英语材料-假词/009_cheeve.wav"},
    {"name": "语音材料/英语材料-假词/010_tace.wav", "path": "resources/语音材料/英语材料-假词/010_tace.wav"},
    {"name": "语音材料/英语材料-假词/011_tiflet.wav", "path": "resources/语音材料/英语材料-假词/011_tiflet.wav"},
    {"name": "语音材料/英语材料-假词/012_nilltie.wav", "path": "resources/语音材料/英语材料-假词/012_nilltie.wav"},
    {"name": "语音材料/英语材料-假词/013_benter.wav", "path": "resources/语音材料/英语材料-假词/013_benter.wav"},
    {"name": "语音材料/英语材料-假词/014_waveo.wav", "path": "resources/语音材料/英语材料-假词/014_waveo.wav"},
    {"name": "语音材料/英语材料-假词/015_fope.wav", "path": "resources/语音材料/英语材料-假词/015_fope.wav"},
    {"name": "语音材料/英语材料-假词/016_pem.wav", "path": "resources/语音材料/英语材料-假词/016_pem.wav"},
    {"name": "语音材料/英语材料-假词/017_beff.wav", "path": "resources/语音材料/英语材料-假词/017_beff.wav"},
    {"name": "语音材料/英语材料-假词/018_secket.wav", "path": "resources/语音材料/英语材料-假词/018_secket.wav"},
    {"name": "语音材料/英语材料-假词/019_wime.wav", "path": "resources/语音材料/英语材料-假词/019_wime.wav"},
    {"name": "语音材料/英语材料-假词/020_wifter.wav", "path": "resources/语音材料/英语材料-假词/020_wifter.wav"},
    {"name": "语音材料/英语材料-假词/021_envitoer.wav", "path": "resources/语音材料/英语材料-假词/021_envitoer.wav"},
    {"name": "语音材料/英语材料-假词/022_spo.wav", "path": "resources/语音材料/英语材料-假词/022_spo.wav"},
    {"name": "语音材料/英语材料-假词/023_dorder.wav", "path": "resources/语音材料/英语材料-假词/023_dorder.wav"},
    {"name": "语音材料/英语材料-假词/024_deperker.wav", "path": "resources/语音材料/英语材料-假词/024_deperker.wav"},
    {"name": "语音材料/英语材料-假词/025_punder.wav", "path": "resources/语音材料/英语材料-假词/025_punder.wav"},
    {"name": "语音材料/英语材料-假词/026_pitol.wav", "path": "resources/语音材料/英语材料-假词/026_pitol.wav"},
    {"name": "语音材料/英语材料-假词/027_ulper.wav", "path": "resources/语音材料/英语材料-假词/027_ulper.wav"},
    {"name": "语音材料/英语材料-假词/028_coakle.wav", "path": "resources/语音材料/英语材料-假词/028_coakle.wav"},
    {"name": "语音材料/英语材料-假词/029_gulbs.wav", "path": "resources/语音材料/英语材料-假词/029_gulbs.wav"},
    {"name": "语音材料/英语材料-假词/030_mubber.wav", "path": "resources/语音材料/英语材料-假词/030_mubber.wav"},
    {"name": "语音材料/英语材料-假词/031_ponkem.wav", "path": "resources/语音材料/英语材料-假词/031_ponkem.wav"},
    {"name": "语音材料/英语材料-假词/032_iper.wav", "path": "resources/语音材料/英语材料-假词/032_iper.wav"},
    {"name": "语音材料/英语材料-假词/033_doder.wav", "path": "resources/语音材料/英语材料-假词/033_doder.wav"},
    {"name": "语音材料/英语材料-假词/034_haspler.wav", "path": "resources/语音材料/英语材料-假词/034_haspler.wav"},
    {"name": "语音材料/英语材料-假词/035_ribul.wav", "path": "resources/语音材料/英语材料-假词/035_ribul.wav"},
    {"name": "语音材料/英语材料-假词/036_mavener.wav", "path": "resources/语音材料/英语材料-假词/036_mavener.wav"},
    {"name": "语音材料/英语材料-假词/037_hisker.wav", "path": "resources/语音材料/英语材料-假词/037_hisker.wav"},
    {"name": "语音材料/英语材料-假词/038_penader.wav", "path": "resources/语音材料/英语材料-假词/038_penader.wav"},
    {"name": "语音材料/英语材料-假词/039_mobbon.wav", "path": "resources/语音材料/英语材料-假词/039_mobbon.wav"},
    {"name": "语音材料/英语材料-假词/040_masp.wav", "path": "resources/语音材料/英语材料-假词/040_masp.wav"},
    {"name": "语音材料/英语材料-真词/001_cookie.wav", "path": "resources/语音材料/英语材料-真词/001_cookie.wav"},
    {"name": "语音材料/英语材料-真词/002_game.wav", "path": "resources/语音材料/英语材料-真词/002_game.wav"},
    {"name": "语音材料/英语材料-真词/003_ketchup.wav", "path": "resources/语音材料/英语材料-真词/003_ketchup.wav"},
    {"name": "语音材料/英语材料-真词/004_cola.wav", "path": "resources/语音材料/英语材料-真词/004_cola.wav"},
    {"name": "语音材料/英语材料-真词/005_jeans.wav", "path": "resources/语音材料/英语材料-真词/005_jeans.wav"},
    {"name": "语音材料/英语材料-真词/006_juice.wav", "path": "resources/语音材料/英语材料-真词/006_juice.wav"},
    {"name": "语音材料/英语材料-真词/007_skirt.wav", "path": "resources/语音材料/英语材料-真词/007_skirt.wav"},
    {"name": "语音材料/英语材料-真词/008_spoon.wav", "path": "resources/语音材料/英语材料-真词/008_spoon.wav"},
    {"name": "语音材料/英语材料-真词/009_cheese.wav", "path": "resources/语音材料/英语材料-真词/009_cheese.wav"},
    {"name": "语音材料/英语材料-真词/010_tape.wav", "path": "resources/语音材料/英语材料-真词/010_tape.wav"},
    {"name": "语音材料/英语材料-真词/011_toilet.wav", "path": "resources/语音材料/英语材料-真词/011_toilet.wav"},
    {"name": "语音材料/英语材料-真词/012_necktie.wav", "path": "resources/语音材料/英语材料-真词/012_necktie.wav"},
    {"name": "语音材料/英语材料-真词/013_butter.wav", "path": "resources/语音材料/英语材料-真词/013_butter.wav"},
    {"name": "语音材料/英语材料-真词/014_video.wav", "path": "resources/语音材料/英语材料-真词/014_video.wav"},
    {"name": "语音材料/英语材料-真词/015_fork.wav", "path": "resources/语音材料/英语材料-真词/015_fork.wav"},
    {"name": "语音材料/英语材料-真词/016_pet.wav", "path": "resources/语音材料/英语材料-真词/016_pet.wav"},
    {"name": "语音材料/英语材料-真词/017_belt.wav", "path": "resources/语音材料/英语材料-真词/017_belt.wav"},
    {"name": "语音材料/英语材料-真词/018_pocket.wav", "path": "resources/语音材料/英语材料-真词/018_pocket.wav"},
    {"name": "语音材料/英语材料-真词/019_wine.wav", "path": "resources/语音材料/英语材料-真词/019_wine.wav"},
    {"name": "语音材料/英语材料-真词/020_waiter.wav", "path": "resources/语音材料/英语材料-真词/020_waiter.wav"},
    {"name": "语音材料/英语材料-真词/021_engineer.wav", "path": "resources/语音材料/英语材料-真词/021_engineer.wav"},
    {"name": "语音材料/英语材料-真词/022_spy.wav", "path": "resources/语音材料/英语材料-真词/022_spy.wav"},
    {"name": "语音材料/英语材料-真词/023_dancer.wav", "path": "resources/语音材料/英语材料-真词/023_dancer.wav"},
    {"name": "语音材料/英语材料-真词/024_designer.wav", "path": "resources/语音材料/英语材料-真词/024_designer.wav"},
    {"name": "语音材料/英语材料-真词/025_runner.wav", "path": "resources/语音材料/英语材料-真词/025_runner.wav"},
    {"name": "语音材料/英语材料-真词/026_pilot.wav", "path": "resources/语音材料/英语材料-真词/026_pilot.wav"},
    {"name": "语音材料/英语材料-真词/027_owner.wav", "path": "resources/语音材料/英语材料-真词/027_owner.wav"},
    {"name": "语音材料/英语材料-真词/028_couple.wav", "path": "resources/语音材料/英语材料-真词/028_couple.wav"},
    {"name": "语音材料/英语材料-真词/029_guest.wav", "path": "resources/语音材料/英语材料-真词/029_guest.wav"},
    {"name": "语音材料/英语材料-真词/030_member.wav", "path": "resources/语音材料/英语材料-真词/030_member.wav"},
    {"name": "语音材料/英语材料-真词/031_monkey.wav", "path": "resources/语音材料/英语材料-真词/031_monkey.wav"},
    {"name": "语音材料/英语材料-真词/032_user.wav", "path": "resources/语音材料/英语材料-真词/032_user.wav"},
    {"name": "语音材料/英语材料-真词/033_rider.wav", "path": "resources/语音材料/英语材料-真词/033_rider.wav"},
    {"name": "语音材料/英语材料-真词/034_hamster.wav", "path": "resources/语音材料/英语材料-真词/034_hamster.wav"},
    {"name": "语音材料/英语材料-真词/035_rival.wav", "path": "resources/语音材料/英语材料-真词/035_rival.wav"},
    {"name": "语音材料/英语材料-真词/036_partner.wav", "path": "resources/语音材料/英语材料-真词/036_partner.wav"},
    {"name": "语音材料/英语材料-真词/037_helper.wav", "path": "resources/语音材料/英语材料-真词/037_helper.wav"},
    {"name": "语音材料/英语材料-真词/038_manager.wav", "path": "resources/语音材料/英语材料-真词/038_manager.wav"},
    {"name": "语音材料/英语材料-真词/039_ribbon.wav", "path": "resources/语音材料/英语材料-真词/039_ribbon.wav"},
    {"name": "语音材料/英语材料-真词/040_mask.wav", "path": "resources/语音材料/英语材料-真词/040_mask.wav"}
  ],
});
  
psychoJS.experimentLogger.setLevel(core.Logger.ServerLevel.WARNING);


var currentLoop;
var frameDur;
async function updateInfo() {
  currentLoop = psychoJS.experiment;  // right now there are no loops
  expInfo['date'] = util.MonotonicClock.getDateStr();  // add a simple timestamp
  expInfo['expName'] = expName;
  expInfo['psychopyVersion'] = '2026.2.5';
  expInfo['OS'] = window.navigator.platform;


  // store frame rate of monitor if we can measure it successfully
  expInfo['frameRate'] = psychoJS.window.getActualFrameRate();
  if (typeof expInfo['frameRate'] !== 'undefined')
    frameDur = 1.0 / Math.round(expInfo['frameRate']);
  else
    frameDur = 1.0 / 60.0; // couldn't get a reliable measure so guess

  // add info from the URL:
  util.addInfoFromUrl(expInfo);
  

  
  psychoJS.experiment.dataFileName = (("." + "/") + ((((("data/" + expInfo["\u7ec4\u5185\u7f16\u53f7"]) + "_V") + expInfo["\u6750\u6599\u7248\u672c"]) + "_") + expInfo["date"]));
  psychoJS.experiment.field_separator = '\t';


  return Scheduler.Event.NEXT;
}


var IntroConfirmClock;
var feedbackText = '';
var feedbackColor = 'black';
var participantNumber;
var orderSet;
var visualNReps;
var visualOrderCode;
var auditoryOrderCode;
var versionText;
var studyFile;
var visualBlockFile;
var auditoryStudyFile1;
var auditoryStudyFile2;
var auditoryBlockFile;
var startLabel;
var introText;
var IntroConfirmText;
var IntroConfirmFooter;
var IntroConfirmKey;
var StudyInstructionsClock;
var StudyInstructionsText;
var StudyInstructionsFooter;
var StudyInstructionsKey;
var StudyPracticeTrialClock;
var StudyPracticeTrialFix;
var StudyPracticeTrialStim;
var StudyPracticeTrialHint;
var studyPracticeResp;
var StudyPracticeFeedbackClock;
var StudyPracticeFeedbackText;
var ISIClock;
var ISIBlank;
var StudyPracticeEndClock;
var StudyPracticeEndText;
var StudyPracticeEndFooter;
var StudyPracticeEndKey;
var StudyTrialClock;
var StudyTrialFix;
var StudyTrialStim;
var StudyTrialHint;
var studyResp;
var PreTestBreakClock;
var PreTestBreakText;
var PreTestBreakFooter;
var PreTestBreakKey;
var BlockInstructionsClock;
var BlockInstructionsText;
var BlockInstructionsFooter;
var BlockInstructionsKey;
var LexPracticeTrialClock;
var LexPracticeTrialFix;
var LexPracticeTrialStim;
var LexPracticeTrialHint;
var lexPracticeResp;
var LexPracticeFeedbackClock;
var LexPracticeFeedbackText;
var LexPracticeEndClock;
var LexPracticeEndText;
var LexPracticeEndFooter;
var LexPracticeEndKey;
var LexTrialClock;
var LexTrialFix;
var LexTrialStim;
var LexTrialHint;
var lexResp;
var BlockBreakClock;
var BlockBreakText;
var BlockBreakFooter;
var BlockBreakKey;
var BetweenExperimentsClock;
var BetweenExperimentsText;
var BetweenExperimentsFooter;
var BetweenExperimentsKey;
var AuditoryVolumeCheckClock;
var AuditoryVolumeCheckText;
var AuditoryVolumeCheckFooter;
var VolumeCheckTone;
var AuditoryVolumeCheckKey;
var AuditoryStudyInstructionsClock;
var AuditoryStudyInstructionsText;
var AuditoryStudyInstructionsFooter;
var AuditoryStudyInstructionsKey;
var AuditoryStudyPracticeTrialClock;
var AuditoryStudyPracticeTrialFix;
var AuditoryStudyPracticeTrialHint;
var AuditoryStudyPracticeTrialCue;
var AuditoryStudyPracticeTrialTarget;
var audStudyPracticeResp;
var AuditoryStudyPracticeFeedbackClock;
var AuditoryStudyPracticeFeedbackText;
var AuditoryStudyPracticeEndClock;
var AuditoryStudyPracticeEndText;
var AuditoryStudyPracticeEndFooter;
var AuditoryStudyPracticeEndKey;
var AuditoryStudyTrialClock;
var AuditoryStudyTrialFix;
var AuditoryStudyTrialHint;
var AuditoryStudyTrialCue;
var AuditoryStudyTrialTarget;
var audStudyResp;
var AuditoryStudyMidBreakClock;
var AuditoryStudyMidBreakText;
var AuditoryStudyMidBreakFooter;
var AuditoryStudyMidBreakKey;
var AuditoryPreTestBreakClock;
var AuditoryPreTestBreakText;
var AuditoryPreTestBreakFooter;
var AuditoryPreTestBreakKey;
var AuditoryBlockInstructionsClock;
var AuditoryBlockInstructionsText;
var AuditoryBlockInstructionsFooter;
var AuditoryBlockInstructionsKey;
var AuditoryTestPracticeTrialClock;
var AuditoryTestPracticeTrialFix;
var AuditoryTestPracticeTrialHint;
var AuditoryTestPracticeTrialCue;
var AuditoryTestPracticeTrialTarget;
var audTestPracticeResp;
var AuditoryTestPracticeFeedbackClock;
var AuditoryTestPracticeFeedbackText;
var AuditoryTestPracticeEndClock;
var AuditoryTestPracticeEndText;
var AuditoryTestPracticeEndFooter;
var AuditoryTestPracticeEndKey;
var AuditoryTestTrialClock;
var AuditoryTestTrialFix;
var AuditoryTestTrialHint;
var AuditoryTestTrialCue;
var AuditoryTestTrialTarget;
var audTestResp;
var AuditoryTestMidBreakClock;
var AuditoryTestMidBreakText;
var AuditoryTestMidBreakFooter;
var AuditoryTestMidBreakKey;
var AuditoryBlockBreakClock;
var AuditoryBlockBreakText;
var AuditoryBlockBreakFooter;
var AuditoryBlockBreakKey;
var EndPageClock;
var EndPageText;
var EndPageFooter;
var EndPageKey;
var globalClock;
var routineTimer;
async function experimentInit() {
  // Initialize components for Routine "IntroConfirm"
  IntroConfirmClock = new util.Clock();
  // Run 'Begin Experiment' code from SetupCode
  participantNumber = Number.parseInt(expInfo['组内编号']);
  orderSet = ((participantNumber % 2) === 1) ? 1 : 2;
  visualNReps = expInfo['开始位置'].startsWith('调试') ? 0 : 1;
  if (expInfo['测试区块顺序'].startsWith('自动')) {
    visualOrderCode = ((participantNumber % 2) === 1) ? 'CN-EN' : 'EN-CN';
  } else if (expInfo['测试区块顺序'].startsWith('中文')) {
    visualOrderCode = 'CN-EN';
  } else {
    visualOrderCode = 'EN-CN';
  }
  auditoryOrderCode = (visualOrderCode === 'CN-EN') ? 'EN-CN' : 'CN-EN';
  versionText = expInfo['材料版本'].toString();
  studyFile = 'conditions/V' + versionText + '_Study_O' + orderSet.toString() + '.csv';
  visualBlockFile = 'conditions/V' + versionText + '_' + visualOrderCode + '_O' + orderSet.toString() + '.csv';
  auditoryStudyFile1 = 'conditions/V' + versionText + '_AuditoryStudy_P1_O' + orderSet.toString() + '.csv';
  auditoryStudyFile2 = 'conditions/V' + versionText + '_AuditoryStudy_P2_O' + orderSet.toString() + '.csv';
  auditoryBlockFile = 'conditions/V' + versionText + '_Auditory_' + auditoryOrderCode + '_O' + orderSet.toString() + '.csv';
  startLabel = (visualNReps === 0) ? '听觉调试' : '完整实验';
  introText = '实验信息确认\n\n开始位置：' + startLabel + '\n材料版本：' + versionText + '\n组内编号：' + expInfo['组内编号'] + '\n视觉顺序：' + visualOrderCode + '\n听觉顺序：' + auditoryOrderCode + '\n顺序表：O' + orderSet.toString() + '\n\n按键固定为 F=是、J=否。\n请将左手食指放在 F 键、右手食指放在 J 键。\n如信息有误，请按 Esc 退出后重新开始。';
  IntroConfirmText = new visual.TextStim({
    win: psychoJS.window,
    name: 'IntroConfirmText',
    text: '',
    font: 'Arial',
    units: undefined, 
    pos: [0, 0], draggable: false, height: 0.042,  wrapWidth: 1.5, ori: 0.0,
    languageStyle: 'LTR',
    color: new util.Color('black'),  opacity: 1.0,
    depth: -1.0 
  });
  
  IntroConfirmFooter = new visual.TextStim({
    win: psychoJS.window,
    name: 'IntroConfirmFooter',
    text: '按空格键继续',
    font: 'Arial',
    units: undefined, 
    pos: [0, (- 0.42)], draggable: false, height: 0.027,  wrapWidth: 1.2, ori: 0.0,
    languageStyle: 'LTR',
    color: new util.Color('#666666'),  opacity: 1.0,
    depth: -2.0 
  });
  
  IntroConfirmKey = new core.Keyboard({psychoJS: psychoJS, clock: new util.Clock(), waitForStart: true});
  
  // Initialize components for Routine "StudyInstructions"
  StudyInstructionsClock = new util.Clock();
  StudyInstructionsText = new visual.TextStim({
    win: psychoJS.window,
    name: 'StudyInstructionsText',
    text: '第一阶段：日语词判断\n\n屏幕中央会出现一个日语词。请判断它表示的对象是否具有生命性。\n\n人、动物、植物，以及植物的果实、花等，均判断为“生命”；\n其他物体判断为“非生命”。\n\n生命 = 按 F 键\n非生命 = 按 J 键\n\n请尽量又快又准确地作答。\n\n接下来是练习阶段。练习阶段将给出正确与否的反馈，进入正式实验后无反馈。',
    font: 'Arial',
    units: undefined, 
    pos: [0, 0], draggable: false, height: 0.042,  wrapWidth: 1.5, ori: 0.0,
    languageStyle: 'LTR',
    color: new util.Color('black'),  opacity: 1.0,
    depth: 0.0 
  });
  
  StudyInstructionsFooter = new visual.TextStim({
    win: psychoJS.window,
    name: 'StudyInstructionsFooter',
    text: '按空格键继续',
    font: 'Arial',
    units: undefined, 
    pos: [0, (- 0.42)], draggable: false, height: 0.027,  wrapWidth: 1.2, ori: 0.0,
    languageStyle: 'LTR',
    color: new util.Color('#666666'),  opacity: 1.0,
    depth: -1.0 
  });
  
  StudyInstructionsKey = new core.Keyboard({psychoJS: psychoJS, clock: new util.Clock(), waitForStart: true});
  
  // Initialize components for Routine "StudyPracticeTrial"
  StudyPracticeTrialClock = new util.Clock();
  StudyPracticeTrialFix = new visual.TextStim({
    win: psychoJS.window,
    name: 'StudyPracticeTrialFix',
    text: '+',
    font: 'Arial',
    units: undefined, 
    pos: [0, 0], draggable: false, height: 0.075,  wrapWidth: 0.4, ori: 0.0,
    languageStyle: 'LTR',
    color: new util.Color('black'),  opacity: 1.0,
    depth: 0.0 
  });
  
  StudyPracticeTrialStim = new visual.TextStim({
    win: psychoJS.window,
    name: 'StudyPracticeTrialStim',
    text: '',
    font: 'Arial',
    units: undefined, 
    pos: [0, 0], draggable: false, height: 0.085,  wrapWidth: 1.5, ori: 0.0,
    languageStyle: 'LTR',
    color: new util.Color('black'),  opacity: 1.0,
    depth: -1.0 
  });
  
  StudyPracticeTrialHint = new visual.TextStim({
    win: psychoJS.window,
    name: 'StudyPracticeTrialHint',
    text: 'F：生命\u3000\u3000J：非生命',
    font: 'Arial',
    units: undefined, 
    pos: [0.25, (- 0.44)], draggable: false, height: 0.027,  wrapWidth: 1.2, ori: 0.0,
    languageStyle: 'LTR',
    color: new util.Color('#666666'),  opacity: 1.0,
    depth: -2.0 
  });
  
  studyPracticeResp = new core.Keyboard({psychoJS: psychoJS, clock: new util.Clock(), waitForStart: true});
  
  // Initialize components for Routine "StudyPracticeFeedback"
  StudyPracticeFeedbackClock = new util.Clock();
  StudyPracticeFeedbackText = new visual.TextStim({
    win: psychoJS.window,
    name: 'StudyPracticeFeedbackText',
    text: '',
    font: 'Arial',
    units: undefined, 
    pos: [0, 0], draggable: false, height: 0.055,  wrapWidth: 1.0, ori: 0.0,
    languageStyle: 'LTR',
    color: new util.Color('white'),  opacity: 1.0,
    depth: -1.0 
  });
  
  // Initialize components for Routine "ISI"
  ISIClock = new util.Clock();
  ISIBlank = new visual.TextStim({
    win: psychoJS.window,
    name: 'ISIBlank',
    text: '',
    font: 'Arial',
    units: undefined, 
    pos: [0, 0], draggable: false, height: 0.05,  wrapWidth: 1.0, ori: 0.0,
    languageStyle: 'LTR',
    color: new util.Color('black'),  opacity: 1.0,
    depth: 0.0 
  });
  
  // Initialize components for Routine "StudyPracticeEnd"
  StudyPracticeEndClock = new util.Clock();
  StudyPracticeEndText = new visual.TextStim({
    win: psychoJS.window,
    name: 'StudyPracticeEndText',
    text: '练习结束。\n\n下面开始第一阶段正式实验，正式实验不再提供对错反馈。',
    font: 'Arial',
    units: undefined, 
    pos: [0, 0], draggable: false, height: 0.042,  wrapWidth: 1.5, ori: 0.0,
    languageStyle: 'LTR',
    color: new util.Color('black'),  opacity: 1.0,
    depth: 0.0 
  });
  
  StudyPracticeEndFooter = new visual.TextStim({
    win: psychoJS.window,
    name: 'StudyPracticeEndFooter',
    text: '按空格键继续',
    font: 'Arial',
    units: undefined, 
    pos: [0, (- 0.42)], draggable: false, height: 0.027,  wrapWidth: 1.2, ori: 0.0,
    languageStyle: 'LTR',
    color: new util.Color('#666666'),  opacity: 1.0,
    depth: -1.0 
  });
  
  StudyPracticeEndKey = new core.Keyboard({psychoJS: psychoJS, clock: new util.Clock(), waitForStart: true});
  
  // Initialize components for Routine "StudyTrial"
  StudyTrialClock = new util.Clock();
  StudyTrialFix = new visual.TextStim({
    win: psychoJS.window,
    name: 'StudyTrialFix',
    text: '+',
    font: 'Arial',
    units: undefined, 
    pos: [0, 0], draggable: false, height: 0.075,  wrapWidth: 0.4, ori: 0.0,
    languageStyle: 'LTR',
    color: new util.Color('black'),  opacity: 1.0,
    depth: 0.0 
  });
  
  StudyTrialStim = new visual.TextStim({
    win: psychoJS.window,
    name: 'StudyTrialStim',
    text: '',
    font: 'Arial',
    units: undefined, 
    pos: [0, 0], draggable: false, height: 0.085,  wrapWidth: 1.5, ori: 0.0,
    languageStyle: 'LTR',
    color: new util.Color('black'),  opacity: 1.0,
    depth: -1.0 
  });
  
  StudyTrialHint = new visual.TextStim({
    win: psychoJS.window,
    name: 'StudyTrialHint',
    text: 'F：生命\u3000\u3000J：非生命',
    font: 'Arial',
    units: undefined, 
    pos: [0.25, (- 0.44)], draggable: false, height: 0.027,  wrapWidth: 1.2, ori: 0.0,
    languageStyle: 'LTR',
    color: new util.Color('#666666'),  opacity: 1.0,
    depth: -2.0 
  });
  
  studyResp = new core.Keyboard({psychoJS: psychoJS, clock: new util.Clock(), waitForStart: true});
  
  // Initialize components for Routine "PreTestBreak"
  PreTestBreakClock = new util.Clock();
  PreTestBreakText = new visual.TextStim({
    win: psychoJS.window,
    name: 'PreTestBreakText',
    text: '第一阶段结束。\n\n请稍作休息。准备好后进入词汇判断阶段。',
    font: 'Arial',
    units: undefined, 
    pos: [0, 0], draggable: false, height: 0.042,  wrapWidth: 1.5, ori: 0.0,
    languageStyle: 'LTR',
    color: new util.Color('black'),  opacity: 1.0,
    depth: 0.0 
  });
  
  PreTestBreakFooter = new visual.TextStim({
    win: psychoJS.window,
    name: 'PreTestBreakFooter',
    text: '按空格键继续',
    font: 'Arial',
    units: undefined, 
    pos: [0, (- 0.42)], draggable: false, height: 0.027,  wrapWidth: 1.2, ori: 0.0,
    languageStyle: 'LTR',
    color: new util.Color('#666666'),  opacity: 1.0,
    depth: -1.0 
  });
  
  PreTestBreakKey = new core.Keyboard({psychoJS: psychoJS, clock: new util.Clock(), waitForStart: true});
  
  // Initialize components for Routine "BlockInstructions"
  BlockInstructionsClock = new util.Clock();
  BlockInstructionsText = new visual.TextStim({
    win: psychoJS.window,
    name: 'BlockInstructionsText',
    text: '',
    font: 'Arial',
    units: undefined, 
    pos: [0, 0], draggable: false, height: 0.042,  wrapWidth: 1.5, ori: 0.0,
    languageStyle: 'LTR',
    color: new util.Color('black'),  opacity: 1.0,
    depth: 0.0 
  });
  
  BlockInstructionsFooter = new visual.TextStim({
    win: psychoJS.window,
    name: 'BlockInstructionsFooter',
    text: '按空格键继续',
    font: 'Arial',
    units: undefined, 
    pos: [0, (- 0.42)], draggable: false, height: 0.027,  wrapWidth: 1.2, ori: 0.0,
    languageStyle: 'LTR',
    color: new util.Color('#666666'),  opacity: 1.0,
    depth: -1.0 
  });
  
  BlockInstructionsKey = new core.Keyboard({psychoJS: psychoJS, clock: new util.Clock(), waitForStart: true});
  
  // Initialize components for Routine "LexPracticeTrial"
  LexPracticeTrialClock = new util.Clock();
  LexPracticeTrialFix = new visual.TextStim({
    win: psychoJS.window,
    name: 'LexPracticeTrialFix',
    text: '+',
    font: 'Arial',
    units: undefined, 
    pos: [0, 0], draggable: false, height: 0.075,  wrapWidth: 0.4, ori: 0.0,
    languageStyle: 'LTR',
    color: new util.Color('black'),  opacity: 1.0,
    depth: 0.0 
  });
  
  LexPracticeTrialStim = new visual.TextStim({
    win: psychoJS.window,
    name: 'LexPracticeTrialStim',
    text: '',
    font: 'Arial',
    units: undefined, 
    pos: [0, 0], draggable: false, height: 0.085,  wrapWidth: 1.5, ori: 0.0,
    languageStyle: 'LTR',
    color: new util.Color('black'),  opacity: 1.0,
    depth: -1.0 
  });
  
  LexPracticeTrialHint = new visual.TextStim({
    win: psychoJS.window,
    name: 'LexPracticeTrialHint',
    text: '',
    font: 'Arial',
    units: undefined, 
    pos: [0.25, (- 0.44)], draggable: false, height: 0.027,  wrapWidth: 1.2, ori: 0.0,
    languageStyle: 'LTR',
    color: new util.Color('#666666'),  opacity: 1.0,
    depth: -2.0 
  });
  
  lexPracticeResp = new core.Keyboard({psychoJS: psychoJS, clock: new util.Clock(), waitForStart: true});
  
  // Initialize components for Routine "LexPracticeFeedback"
  LexPracticeFeedbackClock = new util.Clock();
  LexPracticeFeedbackText = new visual.TextStim({
    win: psychoJS.window,
    name: 'LexPracticeFeedbackText',
    text: '',
    font: 'Arial',
    units: undefined, 
    pos: [0, 0], draggable: false, height: 0.055,  wrapWidth: 1.0, ori: 0.0,
    languageStyle: 'LTR',
    color: new util.Color('white'),  opacity: 1.0,
    depth: -1.0 
  });
  
  // Initialize components for Routine "LexPracticeEnd"
  LexPracticeEndClock = new util.Clock();
  LexPracticeEndText = new visual.TextStim({
    win: psychoJS.window,
    name: 'LexPracticeEndText',
    text: '',
    font: 'Arial',
    units: undefined, 
    pos: [0, 0], draggable: false, height: 0.042,  wrapWidth: 1.5, ori: 0.0,
    languageStyle: 'LTR',
    color: new util.Color('black'),  opacity: 1.0,
    depth: 0.0 
  });
  
  LexPracticeEndFooter = new visual.TextStim({
    win: psychoJS.window,
    name: 'LexPracticeEndFooter',
    text: '按空格键继续',
    font: 'Arial',
    units: undefined, 
    pos: [0, (- 0.42)], draggable: false, height: 0.027,  wrapWidth: 1.2, ori: 0.0,
    languageStyle: 'LTR',
    color: new util.Color('#666666'),  opacity: 1.0,
    depth: -1.0 
  });
  
  LexPracticeEndKey = new core.Keyboard({psychoJS: psychoJS, clock: new util.Clock(), waitForStart: true});
  
  // Initialize components for Routine "LexTrial"
  LexTrialClock = new util.Clock();
  LexTrialFix = new visual.TextStim({
    win: psychoJS.window,
    name: 'LexTrialFix',
    text: '+',
    font: 'Arial',
    units: undefined, 
    pos: [0, 0], draggable: false, height: 0.075,  wrapWidth: 0.4, ori: 0.0,
    languageStyle: 'LTR',
    color: new util.Color('black'),  opacity: 1.0,
    depth: 0.0 
  });
  
  LexTrialStim = new visual.TextStim({
    win: psychoJS.window,
    name: 'LexTrialStim',
    text: '',
    font: 'Arial',
    units: undefined, 
    pos: [0, 0], draggable: false, height: 0.085,  wrapWidth: 1.5, ori: 0.0,
    languageStyle: 'LTR',
    color: new util.Color('black'),  opacity: 1.0,
    depth: -1.0 
  });
  
  LexTrialHint = new visual.TextStim({
    win: psychoJS.window,
    name: 'LexTrialHint',
    text: '',
    font: 'Arial',
    units: undefined, 
    pos: [0.25, (- 0.44)], draggable: false, height: 0.027,  wrapWidth: 1.2, ori: 0.0,
    languageStyle: 'LTR',
    color: new util.Color('#666666'),  opacity: 1.0,
    depth: -2.0 
  });
  
  lexResp = new core.Keyboard({psychoJS: psychoJS, clock: new util.Clock(), waitForStart: true});
  
  // Initialize components for Routine "BlockBreak"
  BlockBreakClock = new util.Clock();
  BlockBreakText = new visual.TextStim({
    win: psychoJS.window,
    name: 'BlockBreakText',
    text: '',
    font: 'Arial',
    units: undefined, 
    pos: [0, 0], draggable: false, height: 0.042,  wrapWidth: 1.5, ori: 0.0,
    languageStyle: 'LTR',
    color: new util.Color('black'),  opacity: 1.0,
    depth: 0.0 
  });
  
  BlockBreakFooter = new visual.TextStim({
    win: psychoJS.window,
    name: 'BlockBreakFooter',
    text: '按空格键继续',
    font: 'Arial',
    units: undefined, 
    pos: [0, (- 0.42)], draggable: false, height: 0.027,  wrapWidth: 1.2, ori: 0.0,
    languageStyle: 'LTR',
    color: new util.Color('#666666'),  opacity: 1.0,
    depth: -1.0 
  });
  
  BlockBreakKey = new core.Keyboard({psychoJS: psychoJS, clock: new util.Clock(), waitForStart: true});
  
  // Initialize components for Routine "BetweenExperiments"
  BetweenExperimentsClock = new util.Clock();
  BetweenExperimentsText = new visual.TextStim({
    win: psychoJS.window,
    name: 'BetweenExperimentsText',
    text: '实验一（视觉部分）已经结束。\n\n接下来进行实验二（听觉部分）。\n请闭眼或眺望远处，至少休息一分钟。',
    font: 'Arial',
    units: undefined, 
    pos: [0, 0], draggable: false, height: 0.042,  wrapWidth: 1.5, ori: 0.0,
    languageStyle: 'LTR',
    color: new util.Color('black'),  opacity: 1.0,
    depth: 0.0 
  });
  
  BetweenExperimentsFooter = new visual.TextStim({
    win: psychoJS.window,
    name: 'BetweenExperimentsFooter',
    text: '60秒后可按空格键继续',
    font: 'Arial',
    units: undefined, 
    pos: [0, (- 0.42)], draggable: false, height: 0.027,  wrapWidth: 1.2, ori: 0.0,
    languageStyle: 'LTR',
    color: new util.Color('#666666'),  opacity: 1.0,
    depth: -1.0 
  });
  
  BetweenExperimentsKey = new core.Keyboard({psychoJS: psychoJS, clock: new util.Clock(), waitForStart: true});
  
  // Initialize components for Routine "AuditoryVolumeCheck"
  AuditoryVolumeCheckClock = new util.Clock();
  AuditoryVolumeCheckText = new visual.TextStim({
    win: psychoJS.window,
    name: 'AuditoryVolumeCheckText',
    text: '耳机与音量检查\n\n请戴好耳机。页面出现后会播放一次短提示音。\n请把音量调整到清晰、舒适且不过大的程度。\n\n确认可以清楚听见后按空格键继续。',
    font: 'Arial',
    units: undefined, 
    pos: [0, 0], draggable: false, height: 0.042,  wrapWidth: 1.5, ori: 0.0,
    languageStyle: 'LTR',
    color: new util.Color('black'),  opacity: 1.0,
    depth: 0.0 
  });
  
  AuditoryVolumeCheckFooter = new visual.TextStim({
    win: psychoJS.window,
    name: 'AuditoryVolumeCheckFooter',
    text: '按空格键继续',
    font: 'Arial',
    units: undefined, 
    pos: [0, (- 0.42)], draggable: false, height: 0.027,  wrapWidth: 1.2, ori: 0.0,
    languageStyle: 'LTR',
    color: new util.Color('#666666'),  opacity: 1.0,
    depth: -1.0 
  });
  
  VolumeCheckTone = new sound.Sound({
      win: psychoJS.window,
      value: '嘀嘀.wav',
      secs: (- 1),
      });
  VolumeCheckTone.setVolume(0.2);
  VolumeCheckTone.isPlaying = false;
  VolumeCheckTone.isFinished = false;
  AuditoryVolumeCheckKey = new core.Keyboard({psychoJS: psychoJS, clock: new util.Clock(), waitForStart: true});
  
  // Initialize components for Routine "AuditoryStudyInstructions"
  AuditoryStudyInstructionsClock = new util.Clock();
  AuditoryStudyInstructionsText = new visual.TextStim({
    win: psychoJS.window,
    name: 'AuditoryStudyInstructionsText',
    text: '实验二第一阶段：日语听觉判断\n\n每个试次会播放一个日语词，屏幕不会显示这个词。\n请判断它表示的对象是否具有生命性。\n\n人、动物、植物，以及植物的果实、花等，均判断为“生命”；\n其他物体判断为“非生命”。\n\n生命 = 按 F 键\n非生命 = 按 J 键\n\n每个目标词前会先播放短提示音。反应时从目标词开始播放时计算。\n接下来先进行8题练习；练习有反馈，正式实验没有反馈。',
    font: 'Arial',
    units: undefined, 
    pos: [0, 0], draggable: false, height: 0.042,  wrapWidth: 1.5, ori: 0.0,
    languageStyle: 'LTR',
    color: new util.Color('black'),  opacity: 1.0,
    depth: 0.0 
  });
  
  AuditoryStudyInstructionsFooter = new visual.TextStim({
    win: psychoJS.window,
    name: 'AuditoryStudyInstructionsFooter',
    text: '按空格键继续',
    font: 'Arial',
    units: undefined, 
    pos: [0, (- 0.42)], draggable: false, height: 0.027,  wrapWidth: 1.2, ori: 0.0,
    languageStyle: 'LTR',
    color: new util.Color('#666666'),  opacity: 1.0,
    depth: -1.0 
  });
  
  AuditoryStudyInstructionsKey = new core.Keyboard({psychoJS: psychoJS, clock: new util.Clock(), waitForStart: true});
  
  // Initialize components for Routine "AuditoryStudyPracticeTrial"
  AuditoryStudyPracticeTrialClock = new util.Clock();
  AuditoryStudyPracticeTrialFix = new visual.TextStim({
    win: psychoJS.window,
    name: 'AuditoryStudyPracticeTrialFix',
    text: '+',
    font: 'Arial',
    units: undefined, 
    pos: [0, 0], draggable: false, height: 0.075,  wrapWidth: 0.4, ori: 0.0,
    languageStyle: 'LTR',
    color: new util.Color('black'),  opacity: 1.0,
    depth: -1.0 
  });
  
  AuditoryStudyPracticeTrialHint = new visual.TextStim({
    win: psychoJS.window,
    name: 'AuditoryStudyPracticeTrialHint',
    text: 'F：生命\u3000\u3000J：非生命',
    font: 'Arial',
    units: undefined, 
    pos: [0.25, (- 0.44)], draggable: false, height: 0.027,  wrapWidth: 1.2, ori: 0.0,
    languageStyle: 'LTR',
    color: new util.Color('#666666'),  opacity: 1.0,
    depth: -2.0 
  });
  
  AuditoryStudyPracticeTrialCue = new sound.Sound({
      win: psychoJS.window,
      value: '嘀嘀.wav',
      secs: (- 1),
      });
  AuditoryStudyPracticeTrialCue.setVolume(0.2);
  AuditoryStudyPracticeTrialCue.isPlaying = false;
  AuditoryStudyPracticeTrialCue.isFinished = false;
  AuditoryStudyPracticeTrialTarget = new sound.Sound({
      win: psychoJS.window,
      value: 'A',
      secs: (- 1),
      });
  AuditoryStudyPracticeTrialTarget.setVolume(1.0);
  AuditoryStudyPracticeTrialTarget.isPlaying = false;
  AuditoryStudyPracticeTrialTarget.isFinished = false;
  audStudyPracticeResp = new core.Keyboard({psychoJS: psychoJS, clock: new util.Clock(), waitForStart: true});
  
  // Initialize components for Routine "AuditoryStudyPracticeFeedback"
  AuditoryStudyPracticeFeedbackClock = new util.Clock();
  AuditoryStudyPracticeFeedbackText = new visual.TextStim({
    win: psychoJS.window,
    name: 'AuditoryStudyPracticeFeedbackText',
    text: '',
    font: 'Arial',
    units: undefined, 
    pos: [0, 0], draggable: false, height: 0.055,  wrapWidth: 1.0, ori: 0.0,
    languageStyle: 'LTR',
    color: new util.Color('white'),  opacity: 1.0,
    depth: -1.0 
  });
  
  // Initialize components for Routine "AuditoryStudyPracticeEnd"
  AuditoryStudyPracticeEndClock = new util.Clock();
  AuditoryStudyPracticeEndText = new visual.TextStim({
    win: psychoJS.window,
    name: 'AuditoryStudyPracticeEndText',
    text: '日语听觉练习结束。\n\n下面开始正式实验，正式实验不再提供对错反馈。',
    font: 'Arial',
    units: undefined, 
    pos: [0, 0], draggable: false, height: 0.042,  wrapWidth: 1.5, ori: 0.0,
    languageStyle: 'LTR',
    color: new util.Color('black'),  opacity: 1.0,
    depth: 0.0 
  });
  
  AuditoryStudyPracticeEndFooter = new visual.TextStim({
    win: psychoJS.window,
    name: 'AuditoryStudyPracticeEndFooter',
    text: '按空格键继续',
    font: 'Arial',
    units: undefined, 
    pos: [0, (- 0.42)], draggable: false, height: 0.027,  wrapWidth: 1.2, ori: 0.0,
    languageStyle: 'LTR',
    color: new util.Color('#666666'),  opacity: 1.0,
    depth: -1.0 
  });
  
  AuditoryStudyPracticeEndKey = new core.Keyboard({psychoJS: psychoJS, clock: new util.Clock(), waitForStart: true});
  
  // Initialize components for Routine "AuditoryStudyTrial"
  AuditoryStudyTrialClock = new util.Clock();
  AuditoryStudyTrialFix = new visual.TextStim({
    win: psychoJS.window,
    name: 'AuditoryStudyTrialFix',
    text: '+',
    font: 'Arial',
    units: undefined, 
    pos: [0, 0], draggable: false, height: 0.075,  wrapWidth: 0.4, ori: 0.0,
    languageStyle: 'LTR',
    color: new util.Color('black'),  opacity: 1.0,
    depth: -1.0 
  });
  
  AuditoryStudyTrialHint = new visual.TextStim({
    win: psychoJS.window,
    name: 'AuditoryStudyTrialHint',
    text: 'F：生命\u3000\u3000J：非生命',
    font: 'Arial',
    units: undefined, 
    pos: [0.25, (- 0.44)], draggable: false, height: 0.027,  wrapWidth: 1.2, ori: 0.0,
    languageStyle: 'LTR',
    color: new util.Color('#666666'),  opacity: 1.0,
    depth: -2.0 
  });
  
  AuditoryStudyTrialCue = new sound.Sound({
      win: psychoJS.window,
      value: '嘀嘀.wav',
      secs: (- 1),
      });
  AuditoryStudyTrialCue.setVolume(0.2);
  AuditoryStudyTrialCue.isPlaying = false;
  AuditoryStudyTrialCue.isFinished = false;
  AuditoryStudyTrialTarget = new sound.Sound({
      win: psychoJS.window,
      value: 'A',
      secs: (- 1),
      });
  AuditoryStudyTrialTarget.setVolume(1.0);
  AuditoryStudyTrialTarget.isPlaying = false;
  AuditoryStudyTrialTarget.isFinished = false;
  audStudyResp = new core.Keyboard({psychoJS: psychoJS, clock: new util.Clock(), waitForStart: true});
  
  // Initialize components for Routine "AuditoryStudyMidBreak"
  AuditoryStudyMidBreakClock = new util.Clock();
  AuditoryStudyMidBreakText = new visual.TextStim({
    win: psychoJS.window,
    name: 'AuditoryStudyMidBreakText',
    text: '日语听觉判断已完成一半。\n\n请稍作休息，准备好后按空格键继续。',
    font: 'Arial',
    units: undefined, 
    pos: [0, 0], draggable: false, height: 0.042,  wrapWidth: 1.5, ori: 0.0,
    languageStyle: 'LTR',
    color: new util.Color('black'),  opacity: 1.0,
    depth: 0.0 
  });
  
  AuditoryStudyMidBreakFooter = new visual.TextStim({
    win: psychoJS.window,
    name: 'AuditoryStudyMidBreakFooter',
    text: '按空格键继续',
    font: 'Arial',
    units: undefined, 
    pos: [0, (- 0.42)], draggable: false, height: 0.027,  wrapWidth: 1.2, ori: 0.0,
    languageStyle: 'LTR',
    color: new util.Color('#666666'),  opacity: 1.0,
    depth: -1.0 
  });
  
  AuditoryStudyMidBreakKey = new core.Keyboard({psychoJS: psychoJS, clock: new util.Clock(), waitForStart: true});
  
  // Initialize components for Routine "AuditoryPreTestBreak"
  AuditoryPreTestBreakClock = new util.Clock();
  AuditoryPreTestBreakText = new visual.TextStim({
    win: psychoJS.window,
    name: 'AuditoryPreTestBreakText',
    text: '日语听觉判断结束。\n\n请稍作休息，准备好后进入听觉词汇判断。',
    font: 'Arial',
    units: undefined, 
    pos: [0, 0], draggable: false, height: 0.042,  wrapWidth: 1.5, ori: 0.0,
    languageStyle: 'LTR',
    color: new util.Color('black'),  opacity: 1.0,
    depth: 0.0 
  });
  
  AuditoryPreTestBreakFooter = new visual.TextStim({
    win: psychoJS.window,
    name: 'AuditoryPreTestBreakFooter',
    text: '按空格键继续',
    font: 'Arial',
    units: undefined, 
    pos: [0, (- 0.42)], draggable: false, height: 0.027,  wrapWidth: 1.2, ori: 0.0,
    languageStyle: 'LTR',
    color: new util.Color('#666666'),  opacity: 1.0,
    depth: -1.0 
  });
  
  AuditoryPreTestBreakKey = new core.Keyboard({psychoJS: psychoJS, clock: new util.Clock(), waitForStart: true});
  
  // Initialize components for Routine "AuditoryBlockInstructions"
  AuditoryBlockInstructionsClock = new util.Clock();
  AuditoryBlockInstructionsText = new visual.TextStim({
    win: psychoJS.window,
    name: 'AuditoryBlockInstructionsText',
    text: '',
    font: 'Arial',
    units: undefined, 
    pos: [0, 0], draggable: false, height: 0.042,  wrapWidth: 1.5, ori: 0.0,
    languageStyle: 'LTR',
    color: new util.Color('black'),  opacity: 1.0,
    depth: 0.0 
  });
  
  AuditoryBlockInstructionsFooter = new visual.TextStim({
    win: psychoJS.window,
    name: 'AuditoryBlockInstructionsFooter',
    text: '按空格键继续',
    font: 'Arial',
    units: undefined, 
    pos: [0, (- 0.42)], draggable: false, height: 0.027,  wrapWidth: 1.2, ori: 0.0,
    languageStyle: 'LTR',
    color: new util.Color('#666666'),  opacity: 1.0,
    depth: -1.0 
  });
  
  AuditoryBlockInstructionsKey = new core.Keyboard({psychoJS: psychoJS, clock: new util.Clock(), waitForStart: true});
  
  // Initialize components for Routine "AuditoryTestPracticeTrial"
  AuditoryTestPracticeTrialClock = new util.Clock();
  AuditoryTestPracticeTrialFix = new visual.TextStim({
    win: psychoJS.window,
    name: 'AuditoryTestPracticeTrialFix',
    text: '+',
    font: 'Arial',
    units: undefined, 
    pos: [0, 0], draggable: false, height: 0.075,  wrapWidth: 0.4, ori: 0.0,
    languageStyle: 'LTR',
    color: new util.Color('black'),  opacity: 1.0,
    depth: -1.0 
  });
  
  AuditoryTestPracticeTrialHint = new visual.TextStim({
    win: psychoJS.window,
    name: 'AuditoryTestPracticeTrialHint',
    text: '',
    font: 'Arial',
    units: undefined, 
    pos: [0.25, (- 0.44)], draggable: false, height: 0.027,  wrapWidth: 1.2, ori: 0.0,
    languageStyle: 'LTR',
    color: new util.Color('#666666'),  opacity: 1.0,
    depth: -2.0 
  });
  
  AuditoryTestPracticeTrialCue = new sound.Sound({
      win: psychoJS.window,
      value: '嘀嘀.wav',
      secs: (- 1),
      });
  AuditoryTestPracticeTrialCue.setVolume(0.2);
  AuditoryTestPracticeTrialCue.isPlaying = false;
  AuditoryTestPracticeTrialCue.isFinished = false;
  AuditoryTestPracticeTrialTarget = new sound.Sound({
      win: psychoJS.window,
      value: 'A',
      secs: (- 1),
      });
  AuditoryTestPracticeTrialTarget.setVolume(1.0);
  AuditoryTestPracticeTrialTarget.isPlaying = false;
  AuditoryTestPracticeTrialTarget.isFinished = false;
  audTestPracticeResp = new core.Keyboard({psychoJS: psychoJS, clock: new util.Clock(), waitForStart: true});
  
  // Initialize components for Routine "AuditoryTestPracticeFeedback"
  AuditoryTestPracticeFeedbackClock = new util.Clock();
  AuditoryTestPracticeFeedbackText = new visual.TextStim({
    win: psychoJS.window,
    name: 'AuditoryTestPracticeFeedbackText',
    text: '',
    font: 'Arial',
    units: undefined, 
    pos: [0, 0], draggable: false, height: 0.055,  wrapWidth: 1.0, ori: 0.0,
    languageStyle: 'LTR',
    color: new util.Color('white'),  opacity: 1.0,
    depth: -1.0 
  });
  
  // Initialize components for Routine "AuditoryTestPracticeEnd"
  AuditoryTestPracticeEndClock = new util.Clock();
  AuditoryTestPracticeEndText = new visual.TextStim({
    win: psychoJS.window,
    name: 'AuditoryTestPracticeEndText',
    text: '',
    font: 'Arial',
    units: undefined, 
    pos: [0, 0], draggable: false, height: 0.042,  wrapWidth: 1.5, ori: 0.0,
    languageStyle: 'LTR',
    color: new util.Color('black'),  opacity: 1.0,
    depth: 0.0 
  });
  
  AuditoryTestPracticeEndFooter = new visual.TextStim({
    win: psychoJS.window,
    name: 'AuditoryTestPracticeEndFooter',
    text: '按空格键继续',
    font: 'Arial',
    units: undefined, 
    pos: [0, (- 0.42)], draggable: false, height: 0.027,  wrapWidth: 1.2, ori: 0.0,
    languageStyle: 'LTR',
    color: new util.Color('#666666'),  opacity: 1.0,
    depth: -1.0 
  });
  
  AuditoryTestPracticeEndKey = new core.Keyboard({psychoJS: psychoJS, clock: new util.Clock(), waitForStart: true});
  
  // Initialize components for Routine "AuditoryTestTrial"
  AuditoryTestTrialClock = new util.Clock();
  AuditoryTestTrialFix = new visual.TextStim({
    win: psychoJS.window,
    name: 'AuditoryTestTrialFix',
    text: '+',
    font: 'Arial',
    units: undefined, 
    pos: [0, 0], draggable: false, height: 0.075,  wrapWidth: 0.4, ori: 0.0,
    languageStyle: 'LTR',
    color: new util.Color('black'),  opacity: 1.0,
    depth: -1.0 
  });
  
  AuditoryTestTrialHint = new visual.TextStim({
    win: psychoJS.window,
    name: 'AuditoryTestTrialHint',
    text: '',
    font: 'Arial',
    units: undefined, 
    pos: [0.25, (- 0.44)], draggable: false, height: 0.027,  wrapWidth: 1.2, ori: 0.0,
    languageStyle: 'LTR',
    color: new util.Color('#666666'),  opacity: 1.0,
    depth: -2.0 
  });
  
  AuditoryTestTrialCue = new sound.Sound({
      win: psychoJS.window,
      value: '嘀嘀.wav',
      secs: (- 1),
      });
  AuditoryTestTrialCue.setVolume(0.2);
  AuditoryTestTrialCue.isPlaying = false;
  AuditoryTestTrialCue.isFinished = false;
  AuditoryTestTrialTarget = new sound.Sound({
      win: psychoJS.window,
      value: 'A',
      secs: (- 1),
      });
  AuditoryTestTrialTarget.setVolume(1.0);
  AuditoryTestTrialTarget.isPlaying = false;
  AuditoryTestTrialTarget.isFinished = false;
  audTestResp = new core.Keyboard({psychoJS: psychoJS, clock: new util.Clock(), waitForStart: true});
  
  // Initialize components for Routine "AuditoryTestMidBreak"
  AuditoryTestMidBreakClock = new util.Clock();
  AuditoryTestMidBreakText = new visual.TextStim({
    win: psychoJS.window,
    name: 'AuditoryTestMidBreakText',
    text: '本语言听觉判断已完成一半。\n\n请稍作休息，准备好后按空格键继续。',
    font: 'Arial',
    units: undefined, 
    pos: [0, 0], draggable: false, height: 0.042,  wrapWidth: 1.5, ori: 0.0,
    languageStyle: 'LTR',
    color: new util.Color('black'),  opacity: 1.0,
    depth: 0.0 
  });
  
  AuditoryTestMidBreakFooter = new visual.TextStim({
    win: psychoJS.window,
    name: 'AuditoryTestMidBreakFooter',
    text: '按空格键继续',
    font: 'Arial',
    units: undefined, 
    pos: [0, (- 0.42)], draggable: false, height: 0.027,  wrapWidth: 1.2, ori: 0.0,
    languageStyle: 'LTR',
    color: new util.Color('#666666'),  opacity: 1.0,
    depth: -1.0 
  });
  
  AuditoryTestMidBreakKey = new core.Keyboard({psychoJS: psychoJS, clock: new util.Clock(), waitForStart: true});
  
  // Initialize components for Routine "AuditoryBlockBreak"
  AuditoryBlockBreakClock = new util.Clock();
  AuditoryBlockBreakText = new visual.TextStim({
    win: psychoJS.window,
    name: 'AuditoryBlockBreakText',
    text: '',
    font: 'Arial',
    units: undefined, 
    pos: [0, 0], draggable: false, height: 0.042,  wrapWidth: 1.5, ori: 0.0,
    languageStyle: 'LTR',
    color: new util.Color('black'),  opacity: 1.0,
    depth: 0.0 
  });
  
  AuditoryBlockBreakFooter = new visual.TextStim({
    win: psychoJS.window,
    name: 'AuditoryBlockBreakFooter',
    text: '按空格键继续',
    font: 'Arial',
    units: undefined, 
    pos: [0, (- 0.42)], draggable: false, height: 0.027,  wrapWidth: 1.2, ori: 0.0,
    languageStyle: 'LTR',
    color: new util.Color('#666666'),  opacity: 1.0,
    depth: -1.0 
  });
  
  AuditoryBlockBreakKey = new core.Keyboard({psychoJS: psychoJS, clock: new util.Clock(), waitForStart: true});
  
  // Initialize components for Routine "EndPage"
  EndPageClock = new util.Clock();
  EndPageText = new visual.TextStim({
    win: psychoJS.window,
    name: 'EndPageText',
    text: '实验一和实验二均已结束，感谢您的参与！\n\n数据正在保存，请等待页面完成下载。',
    font: 'Arial',
    units: undefined, 
    pos: [0, 0], draggable: false, height: 0.042,  wrapWidth: 1.5, ori: 0.0,
    languageStyle: 'LTR',
    color: new util.Color('black'),  opacity: 1.0,
    depth: 0.0 
  });
  
  EndPageFooter = new visual.TextStim({
    win: psychoJS.window,
    name: 'EndPageFooter',
    text: '按空格键继续',
    font: 'Arial',
    units: undefined, 
    pos: [0, (- 0.42)], draggable: false, height: 0.027,  wrapWidth: 1.2, ori: 0.0,
    languageStyle: 'LTR',
    color: new util.Color('#666666'),  opacity: 1.0,
    depth: -1.0 
  });
  
  EndPageKey = new core.Keyboard({psychoJS: psychoJS, clock: new util.Clock(), waitForStart: true});
  
  // Create some handy timers
  globalClock = new util.Clock();  // to track the time since experiment started
  routineTimer = new util.CountdownTimer();  // to track time remaining of each (non-slip) routine
  
  return Scheduler.Event.NEXT;
}


var t;
var frameN;
var continueRoutine;
var routineForceEnded;
var IntroConfirmMaxDurationReached;
var _IntroConfirmKey_allKeys;
var IntroConfirmMaxDuration;
var IntroConfirmComponents;
function IntroConfirmRoutineBegin(snapshot) {
  return async function () {
    TrialHandler.fromSnapshot(snapshot); // ensure that .thisN vals are up to date
    
    //--- Prepare to start Routine 'IntroConfirm' ---
    t = 0;
    frameN = -1;
    continueRoutine = true; // until we're told otherwise
    // keep track of whether this Routine was forcibly ended
    routineForceEnded = false;
    IntroConfirmClock.reset();
    routineTimer.reset();
    IntroConfirmMaxDurationReached = false;
    // update component parameters for each repeat
    IntroConfirmText.setText(introText);
    IntroConfirmKey.keys = undefined;
    IntroConfirmKey.rt = undefined;
    _IntroConfirmKey_allKeys = [];
    psychoJS.experiment.addData('IntroConfirm.started', globalClock.getTime());
    IntroConfirmMaxDuration = null
    // keep track of which components have finished
    IntroConfirmComponents = [];
    IntroConfirmComponents.push(IntroConfirmText);
    IntroConfirmComponents.push(IntroConfirmFooter);
    IntroConfirmComponents.push(IntroConfirmKey);
    
    for (const thisComponent of IntroConfirmComponents)
      if ('status' in thisComponent)
        thisComponent.status = PsychoJS.Status.NOT_STARTED;
    return Scheduler.Event.NEXT;
  }
}


function IntroConfirmRoutineEachFrame() {
  return async function () {
    //--- Loop for each frame of Routine 'IntroConfirm' ---
    // get current time
    t = IntroConfirmClock.getTime();
    frameN = frameN + 1;// number of completed frames (so 0 is the first frame)
    // update/draw components on each frame
    
    // *IntroConfirmText* updates
    if (t >= 0.0 && IntroConfirmText.status === PsychoJS.Status.NOT_STARTED) {
      // keep track of start time/frame for later
      IntroConfirmText.tStart = t;  // (not accounting for frame time here)
      IntroConfirmText.frameNStart = frameN;  // exact frame index
      
      IntroConfirmText.setAutoDraw(true);
    }
    
    
    // if IntroConfirmText is active this frame...
    if (IntroConfirmText.status === PsychoJS.Status.STARTED) {
    }
    
    
    // *IntroConfirmFooter* updates
    if (t >= 0.0 && IntroConfirmFooter.status === PsychoJS.Status.NOT_STARTED) {
      // keep track of start time/frame for later
      IntroConfirmFooter.tStart = t;  // (not accounting for frame time here)
      IntroConfirmFooter.frameNStart = frameN;  // exact frame index
      
      IntroConfirmFooter.setAutoDraw(true);
    }
    
    
    // if IntroConfirmFooter is active this frame...
    if (IntroConfirmFooter.status === PsychoJS.Status.STARTED) {
    }
    
    
    // *IntroConfirmKey* updates
    if (t >= 0.0 && IntroConfirmKey.status === PsychoJS.Status.NOT_STARTED) {
      // keep track of start time/frame for later
      IntroConfirmKey.tStart = t;  // (not accounting for frame time here)
      IntroConfirmKey.frameNStart = frameN;  // exact frame index
      
      // keyboard checking is just starting
      psychoJS.window.callOnFlip(function() { IntroConfirmKey.clock.reset(); });  // t=0 on next screen flip
      psychoJS.window.callOnFlip(function() { IntroConfirmKey.start(); }); // start on screen flip
      psychoJS.window.callOnFlip(function() { IntroConfirmKey.clearEvents(); });
    }
    
    // if IntroConfirmKey is active this frame...
    if (IntroConfirmKey.status === PsychoJS.Status.STARTED) {
      let theseKeys = IntroConfirmKey.getKeys({
        keyList: typeof 'space' === 'string' ? ['space'] : 'space', 
        waitRelease: false
      });
      _IntroConfirmKey_allKeys = _IntroConfirmKey_allKeys.concat(theseKeys);
      if (_IntroConfirmKey_allKeys.length > 0) {
        IntroConfirmKey.keys = _IntroConfirmKey_allKeys[_IntroConfirmKey_allKeys.length - 1].name;  // just the last key pressed
        IntroConfirmKey.rt = _IntroConfirmKey_allKeys[_IntroConfirmKey_allKeys.length - 1].rt;
        IntroConfirmKey.duration = _IntroConfirmKey_allKeys[_IntroConfirmKey_allKeys.length - 1].duration;
        // a response ends the routine
        continueRoutine = false;
      }
    }
    
    // check for quit (typically the Esc key)
    if (psychoJS.experiment.experimentEnded || psychoJS.eventManager.getKeys({keyList:['escape']}).length > 0) {
      return quitPsychoJS('The [Escape] key was pressed. Goodbye!', false);
    }
    
    // check if the Routine should terminate
    if (!continueRoutine) {  // a component has requested a forced-end of Routine
      routineForceEnded = true;
      return Scheduler.Event.NEXT;
    }
    
    continueRoutine = false;  // reverts to True if at least one component still running
    for (const thisComponent of IntroConfirmComponents)
      if ('status' in thisComponent && thisComponent.status !== PsychoJS.Status.FINISHED) {
        continueRoutine = true;
        break;
      }
    
    // refresh the screen if continuing
    if (continueRoutine) {
      return Scheduler.Event.FLIP_REPEAT;
    } else {
      return Scheduler.Event.NEXT;
    }
  };
}


function IntroConfirmRoutineEnd(snapshot) {
  return async function () {
    //--- Ending Routine 'IntroConfirm' ---
    for (const thisComponent of IntroConfirmComponents) {
      if (typeof thisComponent.setAutoDraw === 'function') {
        thisComponent.setAutoDraw(false);
      }
    }
    psychoJS.experiment.addData('IntroConfirm.stopped', globalClock.getTime());
    // update the trial handler
    if (currentLoop instanceof MultiStairHandler) {
      currentLoop.addResponse(IntroConfirmKey.corr, level);
    }
    psychoJS.experiment.addData('IntroConfirmKey.keys', IntroConfirmKey.keys);
    if (typeof IntroConfirmKey.keys !== 'undefined') {  // we had a response
        psychoJS.experiment.addData('IntroConfirmKey.rt', IntroConfirmKey.rt);
        psychoJS.experiment.addData('IntroConfirmKey.duration', IntroConfirmKey.duration);
        routineTimer.reset();
        }
    
    IntroConfirmKey.stop();
    // the Routine "IntroConfirm" was not non-slip safe, so reset the non-slip timer
    routineTimer.reset();
    
    // Routines running outside a loop should always advance the datafile row
    if (currentLoop === psychoJS.experiment) {
      psychoJS.experiment.nextEntry(snapshot);
    }
    return Scheduler.Event.NEXT;
  }
}


var visualSection;
function visualSectionLoopBegin(visualSectionLoopScheduler, snapshot) {
  return async function() {
    TrialHandler.fromSnapshot(snapshot); // update internal variables (.thisN etc) of the loop
    
    // set up handler to look after randomisation of conditions etc
    visualSection = new TrialHandler({
      psychoJS: psychoJS,
      nReps: visualNReps, method: TrialHandler.Method.SEQUENTIAL,
      extraInfo: expInfo, originPath: undefined,
      trialList: undefined,
      seed: undefined, name: 'visualSection'
    });
    psychoJS.experiment.addLoop(visualSection); // add the loop to the experiment
    currentLoop = visualSection;  // we're now the current loop
    
    // Schedule all the trials in the trialList:
    for (const thisVisualSection of visualSection) {
      snapshot = visualSection.getSnapshot();
      visualSectionLoopScheduler.add(importConditions(snapshot));
      visualSectionLoopScheduler.add(StudyInstructionsRoutineBegin(snapshot));
      visualSectionLoopScheduler.add(StudyInstructionsRoutineEachFrame());
      visualSectionLoopScheduler.add(StudyInstructionsRoutineEnd(snapshot));
      addCriterionPractice(visualSectionLoopScheduler, snapshot, studyPracticeConfig);
      const studyTrialsLoopScheduler = new Scheduler(psychoJS);
      visualSectionLoopScheduler.add(studyTrialsLoopBegin(studyTrialsLoopScheduler, snapshot));
      visualSectionLoopScheduler.add(studyTrialsLoopScheduler);
      visualSectionLoopScheduler.add(studyTrialsLoopEnd);
      visualSectionLoopScheduler.add(PreTestBreakRoutineBegin(snapshot));
      visualSectionLoopScheduler.add(PreTestBreakRoutineEachFrame());
      visualSectionLoopScheduler.add(PreTestBreakRoutineEnd(snapshot));
      const testBlocksLoopScheduler = new Scheduler(psychoJS);
      visualSectionLoopScheduler.add(testBlocksLoopBegin(testBlocksLoopScheduler, snapshot));
      visualSectionLoopScheduler.add(testBlocksLoopScheduler);
      visualSectionLoopScheduler.add(testBlocksLoopEnd);
      visualSectionLoopScheduler.add(BetweenExperimentsRoutineBegin(snapshot));
      visualSectionLoopScheduler.add(BetweenExperimentsRoutineEachFrame());
      visualSectionLoopScheduler.add(BetweenExperimentsRoutineEnd(snapshot));
      visualSectionLoopScheduler.add(visualSectionLoopEndIteration(visualSectionLoopScheduler, snapshot));
    }
    
    return Scheduler.Event.NEXT;
  }
}


var studyPractice;
function studyPracticeLoopBegin(studyPracticeLoopScheduler, snapshot) {
  return async function() {
    TrialHandler.fromSnapshot(snapshot); // update internal variables (.thisN etc) of the loop
    
    // set up handler to look after randomisation of conditions etc
    studyPractice = new TrialHandler({
      psychoJS: psychoJS,
      nReps: 1, method: TrialHandler.Method.RANDOM,
      extraInfo: expInfo, originPath: undefined,
      trialList: 'conditions/StudyPractice.csv',
      seed: undefined, name: 'studyPractice'
    });
    psychoJS.experiment.addLoop(studyPractice); // add the loop to the experiment
    currentLoop = studyPractice;  // we're now the current loop
    
    // Schedule all the trials in the trialList:
    for (const thisStudyPractice of studyPractice) {
      snapshot = studyPractice.getSnapshot();
      studyPracticeLoopScheduler.add(importConditions(snapshot));
      studyPracticeLoopScheduler.add(StudyPracticeTrialRoutineBegin(snapshot));
      studyPracticeLoopScheduler.add(StudyPracticeTrialRoutineEachFrame());
      studyPracticeLoopScheduler.add(StudyPracticeTrialRoutineEnd(snapshot));
      studyPracticeLoopScheduler.add(StudyPracticeFeedbackRoutineBegin(snapshot));
      studyPracticeLoopScheduler.add(StudyPracticeFeedbackRoutineEachFrame());
      studyPracticeLoopScheduler.add(StudyPracticeFeedbackRoutineEnd(snapshot));
      studyPracticeLoopScheduler.add(ISIRoutineBegin(snapshot));
      studyPracticeLoopScheduler.add(ISIRoutineEachFrame());
      studyPracticeLoopScheduler.add(ISIRoutineEnd(snapshot));
      studyPracticeLoopScheduler.add(studyPracticeLoopEndIteration(studyPracticeLoopScheduler, snapshot));
    }
    
    return Scheduler.Event.NEXT;
  }
}


async function studyPracticeLoopEnd() {
  // terminate loop
  psychoJS.experiment.removeLoop(studyPractice);
  // update the current loop from the ExperimentHandler
  if (psychoJS.experiment._unfinishedLoops.length>0)
    currentLoop = psychoJS.experiment._unfinishedLoops.at(-1);
  else
    currentLoop = psychoJS.experiment;  // so we use addData from the experiment
  return Scheduler.Event.NEXT;
}


function studyPracticeLoopEndIteration(scheduler, snapshot) {
  // ------Prepare for next entry------
  return async function () {
    if (typeof snapshot !== 'undefined') {
      // ------Check if user ended loop early------
      if (snapshot.finished) {
        // Check for and save orphaned data
        if (psychoJS.experiment.isEntryEmpty()) {
          psychoJS.experiment.nextEntry(snapshot);
        }
        scheduler.stop();
      } else {
        psychoJS.experiment.nextEntry(snapshot);
      }
    return Scheduler.Event.NEXT;
    }
  };
}


var studyTrials;
function studyTrialsLoopBegin(studyTrialsLoopScheduler, snapshot) {
  return async function() {
    TrialHandler.fromSnapshot(snapshot); // update internal variables (.thisN etc) of the loop
    
    // set up handler to look after randomisation of conditions etc
    studyTrials = new TrialHandler({
      psychoJS: psychoJS,
      nReps: 1, method: TrialHandler.Method.SEQUENTIAL,
      extraInfo: expInfo, originPath: undefined,
      trialList: studyFile,
      seed: undefined, name: 'studyTrials'
    });
    psychoJS.experiment.addLoop(studyTrials); // add the loop to the experiment
    currentLoop = studyTrials;  // we're now the current loop
    
    // Schedule all the trials in the trialList:
    for (const thisStudyTrial of studyTrials) {
      snapshot = studyTrials.getSnapshot();
      studyTrialsLoopScheduler.add(importConditions(snapshot));
      studyTrialsLoopScheduler.add(StudyTrialRoutineBegin(snapshot));
      studyTrialsLoopScheduler.add(StudyTrialRoutineEachFrame());
      studyTrialsLoopScheduler.add(StudyTrialRoutineEnd(snapshot));
      studyTrialsLoopScheduler.add(ISIRoutineBegin(snapshot));
      studyTrialsLoopScheduler.add(ISIRoutineEachFrame());
      studyTrialsLoopScheduler.add(ISIRoutineEnd(snapshot));
      studyTrialsLoopScheduler.add(studyTrialsLoopEndIteration(studyTrialsLoopScheduler, snapshot));
    }
    
    return Scheduler.Event.NEXT;
  }
}


async function studyTrialsLoopEnd() {
  // terminate loop
  psychoJS.experiment.removeLoop(studyTrials);
  // update the current loop from the ExperimentHandler
  if (psychoJS.experiment._unfinishedLoops.length>0)
    currentLoop = psychoJS.experiment._unfinishedLoops.at(-1);
  else
    currentLoop = psychoJS.experiment;  // so we use addData from the experiment
  return Scheduler.Event.NEXT;
}


function studyTrialsLoopEndIteration(scheduler, snapshot) {
  // ------Prepare for next entry------
  return async function () {
    if (typeof snapshot !== 'undefined') {
      // ------Check if user ended loop early------
      if (snapshot.finished) {
        // Check for and save orphaned data
        if (psychoJS.experiment.isEntryEmpty()) {
          psychoJS.experiment.nextEntry(snapshot);
        }
        scheduler.stop();
      } else {
        psychoJS.experiment.nextEntry(snapshot);
      }
    return Scheduler.Event.NEXT;
    }
  };
}


var testBlocks;
function testBlocksLoopBegin(testBlocksLoopScheduler, snapshot) {
  return async function() {
    TrialHandler.fromSnapshot(snapshot); // update internal variables (.thisN etc) of the loop
    
    // set up handler to look after randomisation of conditions etc
    testBlocks = new TrialHandler({
      psychoJS: psychoJS,
      nReps: 1, method: TrialHandler.Method.SEQUENTIAL,
      extraInfo: expInfo, originPath: undefined,
      trialList: visualBlockFile,
      seed: undefined, name: 'testBlocks'
    });
    psychoJS.experiment.addLoop(testBlocks); // add the loop to the experiment
    currentLoop = testBlocks;  // we're now the current loop
    
    // Schedule all the trials in the trialList:
    for (const thisTestBlock of testBlocks) {
      snapshot = testBlocks.getSnapshot();
      testBlocksLoopScheduler.add(importConditions(snapshot));
      testBlocksLoopScheduler.add(BlockInstructionsRoutineBegin(snapshot));
      testBlocksLoopScheduler.add(BlockInstructionsRoutineEachFrame());
      testBlocksLoopScheduler.add(BlockInstructionsRoutineEnd(snapshot));
      addCriterionPractice(testBlocksLoopScheduler, snapshot, lexPracticeConfig);
      const lexTrialsLoopScheduler = new Scheduler(psychoJS);
      testBlocksLoopScheduler.add(lexTrialsLoopBegin(lexTrialsLoopScheduler, snapshot));
      testBlocksLoopScheduler.add(lexTrialsLoopScheduler);
      testBlocksLoopScheduler.add(lexTrialsLoopEnd);
      testBlocksLoopScheduler.add(BlockBreakRoutineBegin(snapshot));
      testBlocksLoopScheduler.add(BlockBreakRoutineEachFrame());
      testBlocksLoopScheduler.add(BlockBreakRoutineEnd(snapshot));
      testBlocksLoopScheduler.add(testBlocksLoopEndIteration(testBlocksLoopScheduler, snapshot));
    }
    
    return Scheduler.Event.NEXT;
  }
}


var lexPractice;
function lexPracticeLoopBegin(lexPracticeLoopScheduler, snapshot) {
  return async function() {
    TrialHandler.fromSnapshot(snapshot); // update internal variables (.thisN etc) of the loop
    
    // set up handler to look after randomisation of conditions etc
    lexPractice = new TrialHandler({
      psychoJS: psychoJS,
      nReps: 1, method: TrialHandler.Method.RANDOM,
      extraInfo: expInfo, originPath: undefined,
      trialList: practiceFile,
      seed: undefined, name: 'lexPractice'
    });
    psychoJS.experiment.addLoop(lexPractice); // add the loop to the experiment
    currentLoop = lexPractice;  // we're now the current loop
    
    // Schedule all the trials in the trialList:
    for (const thisLexPractice of lexPractice) {
      snapshot = lexPractice.getSnapshot();
      lexPracticeLoopScheduler.add(importConditions(snapshot));
      lexPracticeLoopScheduler.add(LexPracticeTrialRoutineBegin(snapshot));
      lexPracticeLoopScheduler.add(LexPracticeTrialRoutineEachFrame());
      lexPracticeLoopScheduler.add(LexPracticeTrialRoutineEnd(snapshot));
      lexPracticeLoopScheduler.add(LexPracticeFeedbackRoutineBegin(snapshot));
      lexPracticeLoopScheduler.add(LexPracticeFeedbackRoutineEachFrame());
      lexPracticeLoopScheduler.add(LexPracticeFeedbackRoutineEnd(snapshot));
      lexPracticeLoopScheduler.add(ISIRoutineBegin(snapshot));
      lexPracticeLoopScheduler.add(ISIRoutineEachFrame());
      lexPracticeLoopScheduler.add(ISIRoutineEnd(snapshot));
      lexPracticeLoopScheduler.add(lexPracticeLoopEndIteration(lexPracticeLoopScheduler, snapshot));
    }
    
    return Scheduler.Event.NEXT;
  }
}


async function lexPracticeLoopEnd() {
  // terminate loop
  psychoJS.experiment.removeLoop(lexPractice);
  // update the current loop from the ExperimentHandler
  if (psychoJS.experiment._unfinishedLoops.length>0)
    currentLoop = psychoJS.experiment._unfinishedLoops.at(-1);
  else
    currentLoop = psychoJS.experiment;  // so we use addData from the experiment
  return Scheduler.Event.NEXT;
}


function lexPracticeLoopEndIteration(scheduler, snapshot) {
  // ------Prepare for next entry------
  return async function () {
    if (typeof snapshot !== 'undefined') {
      // ------Check if user ended loop early------
      if (snapshot.finished) {
        // Check for and save orphaned data
        if (psychoJS.experiment.isEntryEmpty()) {
          psychoJS.experiment.nextEntry(snapshot);
        }
        scheduler.stop();
      } else {
        psychoJS.experiment.nextEntry(snapshot);
      }
    return Scheduler.Event.NEXT;
    }
  };
}


var lexTrials;
function lexTrialsLoopBegin(lexTrialsLoopScheduler, snapshot) {
  return async function() {
    TrialHandler.fromSnapshot(snapshot); // update internal variables (.thisN etc) of the loop
    
    // set up handler to look after randomisation of conditions etc
    lexTrials = new TrialHandler({
      psychoJS: psychoJS,
      nReps: 1, method: TrialHandler.Method.SEQUENTIAL,
      extraInfo: expInfo, originPath: undefined,
      trialList: testFile,
      seed: undefined, name: 'lexTrials'
    });
    psychoJS.experiment.addLoop(lexTrials); // add the loop to the experiment
    currentLoop = lexTrials;  // we're now the current loop
    
    // Schedule all the trials in the trialList:
    for (const thisLexTrial of lexTrials) {
      snapshot = lexTrials.getSnapshot();
      lexTrialsLoopScheduler.add(importConditions(snapshot));
      lexTrialsLoopScheduler.add(LexTrialRoutineBegin(snapshot));
      lexTrialsLoopScheduler.add(LexTrialRoutineEachFrame());
      lexTrialsLoopScheduler.add(LexTrialRoutineEnd(snapshot));
      lexTrialsLoopScheduler.add(ISIRoutineBegin(snapshot));
      lexTrialsLoopScheduler.add(ISIRoutineEachFrame());
      lexTrialsLoopScheduler.add(ISIRoutineEnd(snapshot));
      lexTrialsLoopScheduler.add(lexTrialsLoopEndIteration(lexTrialsLoopScheduler, snapshot));
    }
    
    return Scheduler.Event.NEXT;
  }
}


async function lexTrialsLoopEnd() {
  // terminate loop
  psychoJS.experiment.removeLoop(lexTrials);
  // update the current loop from the ExperimentHandler
  if (psychoJS.experiment._unfinishedLoops.length>0)
    currentLoop = psychoJS.experiment._unfinishedLoops.at(-1);
  else
    currentLoop = psychoJS.experiment;  // so we use addData from the experiment
  return Scheduler.Event.NEXT;
}


function lexTrialsLoopEndIteration(scheduler, snapshot) {
  // ------Prepare for next entry------
  return async function () {
    if (typeof snapshot !== 'undefined') {
      // ------Check if user ended loop early------
      if (snapshot.finished) {
        // Check for and save orphaned data
        if (psychoJS.experiment.isEntryEmpty()) {
          psychoJS.experiment.nextEntry(snapshot);
        }
        scheduler.stop();
      } else {
        psychoJS.experiment.nextEntry(snapshot);
      }
    return Scheduler.Event.NEXT;
    }
  };
}


async function testBlocksLoopEnd() {
  // terminate loop
  psychoJS.experiment.removeLoop(testBlocks);
  // update the current loop from the ExperimentHandler
  if (psychoJS.experiment._unfinishedLoops.length>0)
    currentLoop = psychoJS.experiment._unfinishedLoops.at(-1);
  else
    currentLoop = psychoJS.experiment;  // so we use addData from the experiment
  return Scheduler.Event.NEXT;
}


function testBlocksLoopEndIteration(scheduler, snapshot) {
  // ------Prepare for next entry------
  return async function () {
    if (typeof snapshot !== 'undefined') {
      // ------Check if user ended loop early------
      if (snapshot.finished) {
        // Check for and save orphaned data
        if (psychoJS.experiment.isEntryEmpty()) {
          psychoJS.experiment.nextEntry(snapshot);
        }
        scheduler.stop();
      } else {
        psychoJS.experiment.nextEntry(snapshot);
      }
    return Scheduler.Event.NEXT;
    }
  };
}


async function visualSectionLoopEnd() {
  // terminate loop
  psychoJS.experiment.removeLoop(visualSection);
  // update the current loop from the ExperimentHandler
  if (psychoJS.experiment._unfinishedLoops.length>0)
    currentLoop = psychoJS.experiment._unfinishedLoops.at(-1);
  else
    currentLoop = psychoJS.experiment;  // so we use addData from the experiment
  return Scheduler.Event.NEXT;
}


function visualSectionLoopEndIteration(scheduler, snapshot) {
  // ------Prepare for next entry------
  return async function () {
    if (typeof snapshot !== 'undefined') {
      // ------Check if user ended loop early------
      if (snapshot.finished) {
        // Check for and save orphaned data
        if (psychoJS.experiment.isEntryEmpty()) {
          psychoJS.experiment.nextEntry(snapshot);
        }
        scheduler.stop();
      } else {
        psychoJS.experiment.nextEntry(snapshot);
      }
    return Scheduler.Event.NEXT;
    }
  };
}


var audStudyPractice;
function audStudyPracticeLoopBegin(audStudyPracticeLoopScheduler, snapshot) {
  return async function() {
    TrialHandler.fromSnapshot(snapshot); // update internal variables (.thisN etc) of the loop
    
    // set up handler to look after randomisation of conditions etc
    audStudyPractice = new TrialHandler({
      psychoJS: psychoJS,
      nReps: 1, method: TrialHandler.Method.RANDOM,
      extraInfo: expInfo, originPath: undefined,
      trialList: 'conditions/AuditoryJPPractice.csv',
      seed: undefined, name: 'audStudyPractice'
    });
    psychoJS.experiment.addLoop(audStudyPractice); // add the loop to the experiment
    currentLoop = audStudyPractice;  // we're now the current loop
    
    // Schedule all the trials in the trialList:
    for (const thisAudStudyPractice of audStudyPractice) {
      snapshot = audStudyPractice.getSnapshot();
      audStudyPracticeLoopScheduler.add(importConditions(snapshot));
      audStudyPracticeLoopScheduler.add(AuditoryStudyPracticeTrialRoutineBegin(snapshot));
      audStudyPracticeLoopScheduler.add(AuditoryStudyPracticeTrialRoutineEachFrame());
      audStudyPracticeLoopScheduler.add(AuditoryStudyPracticeTrialRoutineEnd(snapshot));
      audStudyPracticeLoopScheduler.add(AuditoryStudyPracticeFeedbackRoutineBegin(snapshot));
      audStudyPracticeLoopScheduler.add(AuditoryStudyPracticeFeedbackRoutineEachFrame());
      audStudyPracticeLoopScheduler.add(AuditoryStudyPracticeFeedbackRoutineEnd(snapshot));
      audStudyPracticeLoopScheduler.add(ISIRoutineBegin(snapshot));
      audStudyPracticeLoopScheduler.add(ISIRoutineEachFrame());
      audStudyPracticeLoopScheduler.add(ISIRoutineEnd(snapshot));
      audStudyPracticeLoopScheduler.add(audStudyPracticeLoopEndIteration(audStudyPracticeLoopScheduler, snapshot));
    }
    
    return Scheduler.Event.NEXT;
  }
}


async function audStudyPracticeLoopEnd() {
  // terminate loop
  psychoJS.experiment.removeLoop(audStudyPractice);
  // update the current loop from the ExperimentHandler
  if (psychoJS.experiment._unfinishedLoops.length>0)
    currentLoop = psychoJS.experiment._unfinishedLoops.at(-1);
  else
    currentLoop = psychoJS.experiment;  // so we use addData from the experiment
  return Scheduler.Event.NEXT;
}


function audStudyPracticeLoopEndIteration(scheduler, snapshot) {
  // ------Prepare for next entry------
  return async function () {
    if (typeof snapshot !== 'undefined') {
      // ------Check if user ended loop early------
      if (snapshot.finished) {
        // Check for and save orphaned data
        if (psychoJS.experiment.isEntryEmpty()) {
          psychoJS.experiment.nextEntry(snapshot);
        }
        scheduler.stop();
      } else {
        psychoJS.experiment.nextEntry(snapshot);
      }
    return Scheduler.Event.NEXT;
    }
  };
}


var audStudyPart1;
function audStudyPart1LoopBegin(audStudyPart1LoopScheduler, snapshot) {
  return async function() {
    TrialHandler.fromSnapshot(snapshot); // update internal variables (.thisN etc) of the loop
    
    // set up handler to look after randomisation of conditions etc
    audStudyPart1 = new TrialHandler({
      psychoJS: psychoJS,
      nReps: 1, method: TrialHandler.Method.SEQUENTIAL,
      extraInfo: expInfo, originPath: undefined,
      trialList: auditoryStudyFile1,
      seed: undefined, name: 'audStudyPart1'
    });
    psychoJS.experiment.addLoop(audStudyPart1); // add the loop to the experiment
    currentLoop = audStudyPart1;  // we're now the current loop
    
    // Schedule all the trials in the trialList:
    for (const thisAudStudyPart1 of audStudyPart1) {
      snapshot = audStudyPart1.getSnapshot();
      audStudyPart1LoopScheduler.add(importConditions(snapshot));
      audStudyPart1LoopScheduler.add(AuditoryStudyTrialRoutineBegin(snapshot));
      audStudyPart1LoopScheduler.add(AuditoryStudyTrialRoutineEachFrame());
      audStudyPart1LoopScheduler.add(AuditoryStudyTrialRoutineEnd(snapshot));
      audStudyPart1LoopScheduler.add(ISIRoutineBegin(snapshot));
      audStudyPart1LoopScheduler.add(ISIRoutineEachFrame());
      audStudyPart1LoopScheduler.add(ISIRoutineEnd(snapshot));
      audStudyPart1LoopScheduler.add(audStudyPart1LoopEndIteration(audStudyPart1LoopScheduler, snapshot));
    }
    
    return Scheduler.Event.NEXT;
  }
}


async function audStudyPart1LoopEnd() {
  // terminate loop
  psychoJS.experiment.removeLoop(audStudyPart1);
  // update the current loop from the ExperimentHandler
  if (psychoJS.experiment._unfinishedLoops.length>0)
    currentLoop = psychoJS.experiment._unfinishedLoops.at(-1);
  else
    currentLoop = psychoJS.experiment;  // so we use addData from the experiment
  return Scheduler.Event.NEXT;
}


function audStudyPart1LoopEndIteration(scheduler, snapshot) {
  // ------Prepare for next entry------
  return async function () {
    if (typeof snapshot !== 'undefined') {
      // ------Check if user ended loop early------
      if (snapshot.finished) {
        // Check for and save orphaned data
        if (psychoJS.experiment.isEntryEmpty()) {
          psychoJS.experiment.nextEntry(snapshot);
        }
        scheduler.stop();
      } else {
        psychoJS.experiment.nextEntry(snapshot);
      }
    return Scheduler.Event.NEXT;
    }
  };
}


var audStudyPart2;
function audStudyPart2LoopBegin(audStudyPart2LoopScheduler, snapshot) {
  return async function() {
    TrialHandler.fromSnapshot(snapshot); // update internal variables (.thisN etc) of the loop
    
    // set up handler to look after randomisation of conditions etc
    audStudyPart2 = new TrialHandler({
      psychoJS: psychoJS,
      nReps: 1, method: TrialHandler.Method.SEQUENTIAL,
      extraInfo: expInfo, originPath: undefined,
      trialList: auditoryStudyFile2,
      seed: undefined, name: 'audStudyPart2'
    });
    psychoJS.experiment.addLoop(audStudyPart2); // add the loop to the experiment
    currentLoop = audStudyPart2;  // we're now the current loop
    
    // Schedule all the trials in the trialList:
    for (const thisAudStudyPart2 of audStudyPart2) {
      snapshot = audStudyPart2.getSnapshot();
      audStudyPart2LoopScheduler.add(importConditions(snapshot));
      audStudyPart2LoopScheduler.add(AuditoryStudyTrialRoutineBegin(snapshot));
      audStudyPart2LoopScheduler.add(AuditoryStudyTrialRoutineEachFrame());
      audStudyPart2LoopScheduler.add(AuditoryStudyTrialRoutineEnd(snapshot));
      audStudyPart2LoopScheduler.add(ISIRoutineBegin(snapshot));
      audStudyPart2LoopScheduler.add(ISIRoutineEachFrame());
      audStudyPart2LoopScheduler.add(ISIRoutineEnd(snapshot));
      audStudyPart2LoopScheduler.add(audStudyPart2LoopEndIteration(audStudyPart2LoopScheduler, snapshot));
    }
    
    return Scheduler.Event.NEXT;
  }
}


async function audStudyPart2LoopEnd() {
  // terminate loop
  psychoJS.experiment.removeLoop(audStudyPart2);
  // update the current loop from the ExperimentHandler
  if (psychoJS.experiment._unfinishedLoops.length>0)
    currentLoop = psychoJS.experiment._unfinishedLoops.at(-1);
  else
    currentLoop = psychoJS.experiment;  // so we use addData from the experiment
  return Scheduler.Event.NEXT;
}


function audStudyPart2LoopEndIteration(scheduler, snapshot) {
  // ------Prepare for next entry------
  return async function () {
    if (typeof snapshot !== 'undefined') {
      // ------Check if user ended loop early------
      if (snapshot.finished) {
        // Check for and save orphaned data
        if (psychoJS.experiment.isEntryEmpty()) {
          psychoJS.experiment.nextEntry(snapshot);
        }
        scheduler.stop();
      } else {
        psychoJS.experiment.nextEntry(snapshot);
      }
    return Scheduler.Event.NEXT;
    }
  };
}


var audTestBlocks;
function audTestBlocksLoopBegin(audTestBlocksLoopScheduler, snapshot) {
  return async function() {
    TrialHandler.fromSnapshot(snapshot); // update internal variables (.thisN etc) of the loop
    
    // set up handler to look after randomisation of conditions etc
    audTestBlocks = new TrialHandler({
      psychoJS: psychoJS,
      nReps: 1, method: TrialHandler.Method.SEQUENTIAL,
      extraInfo: expInfo, originPath: undefined,
      trialList: auditoryBlockFile,
      seed: undefined, name: 'audTestBlocks'
    });
    psychoJS.experiment.addLoop(audTestBlocks); // add the loop to the experiment
    currentLoop = audTestBlocks;  // we're now the current loop
    
    // Schedule all the trials in the trialList:
    for (const thisAudTestBlock of audTestBlocks) {
      snapshot = audTestBlocks.getSnapshot();
      audTestBlocksLoopScheduler.add(importConditions(snapshot));
      audTestBlocksLoopScheduler.add(AuditoryBlockInstructionsRoutineBegin(snapshot));
      audTestBlocksLoopScheduler.add(AuditoryBlockInstructionsRoutineEachFrame());
      audTestBlocksLoopScheduler.add(AuditoryBlockInstructionsRoutineEnd(snapshot));
      addCriterionPractice(audTestBlocksLoopScheduler, snapshot, auditoryTestPracticeConfig);
      const audTestPart1LoopScheduler = new Scheduler(psychoJS);
      audTestBlocksLoopScheduler.add(audTestPart1LoopBegin(audTestPart1LoopScheduler, snapshot));
      audTestBlocksLoopScheduler.add(audTestPart1LoopScheduler);
      audTestBlocksLoopScheduler.add(audTestPart1LoopEnd);
      audTestBlocksLoopScheduler.add(AuditoryTestMidBreakRoutineBegin(snapshot));
      audTestBlocksLoopScheduler.add(AuditoryTestMidBreakRoutineEachFrame());
      audTestBlocksLoopScheduler.add(AuditoryTestMidBreakRoutineEnd(snapshot));
      const audTestPart2LoopScheduler = new Scheduler(psychoJS);
      audTestBlocksLoopScheduler.add(audTestPart2LoopBegin(audTestPart2LoopScheduler, snapshot));
      audTestBlocksLoopScheduler.add(audTestPart2LoopScheduler);
      audTestBlocksLoopScheduler.add(audTestPart2LoopEnd);
      audTestBlocksLoopScheduler.add(AuditoryBlockBreakRoutineBegin(snapshot));
      audTestBlocksLoopScheduler.add(AuditoryBlockBreakRoutineEachFrame());
      audTestBlocksLoopScheduler.add(AuditoryBlockBreakRoutineEnd(snapshot));
      audTestBlocksLoopScheduler.add(audTestBlocksLoopEndIteration(audTestBlocksLoopScheduler, snapshot));
    }
    
    return Scheduler.Event.NEXT;
  }
}


var audTestPractice;
function audTestPracticeLoopBegin(audTestPracticeLoopScheduler, snapshot) {
  return async function() {
    TrialHandler.fromSnapshot(snapshot); // update internal variables (.thisN etc) of the loop
    
    // set up handler to look after randomisation of conditions etc
    audTestPractice = new TrialHandler({
      psychoJS: psychoJS,
      nReps: 1, method: TrialHandler.Method.RANDOM,
      extraInfo: expInfo, originPath: undefined,
      trialList: practiceFile,
      seed: undefined, name: 'audTestPractice'
    });
    psychoJS.experiment.addLoop(audTestPractice); // add the loop to the experiment
    currentLoop = audTestPractice;  // we're now the current loop
    
    // Schedule all the trials in the trialList:
    for (const thisAudTestPractice of audTestPractice) {
      snapshot = audTestPractice.getSnapshot();
      audTestPracticeLoopScheduler.add(importConditions(snapshot));
      audTestPracticeLoopScheduler.add(AuditoryTestPracticeTrialRoutineBegin(snapshot));
      audTestPracticeLoopScheduler.add(AuditoryTestPracticeTrialRoutineEachFrame());
      audTestPracticeLoopScheduler.add(AuditoryTestPracticeTrialRoutineEnd(snapshot));
      audTestPracticeLoopScheduler.add(AuditoryTestPracticeFeedbackRoutineBegin(snapshot));
      audTestPracticeLoopScheduler.add(AuditoryTestPracticeFeedbackRoutineEachFrame());
      audTestPracticeLoopScheduler.add(AuditoryTestPracticeFeedbackRoutineEnd(snapshot));
      audTestPracticeLoopScheduler.add(ISIRoutineBegin(snapshot));
      audTestPracticeLoopScheduler.add(ISIRoutineEachFrame());
      audTestPracticeLoopScheduler.add(ISIRoutineEnd(snapshot));
      audTestPracticeLoopScheduler.add(audTestPracticeLoopEndIteration(audTestPracticeLoopScheduler, snapshot));
    }
    
    return Scheduler.Event.NEXT;
  }
}


async function audTestPracticeLoopEnd() {
  // terminate loop
  psychoJS.experiment.removeLoop(audTestPractice);
  // update the current loop from the ExperimentHandler
  if (psychoJS.experiment._unfinishedLoops.length>0)
    currentLoop = psychoJS.experiment._unfinishedLoops.at(-1);
  else
    currentLoop = psychoJS.experiment;  // so we use addData from the experiment
  return Scheduler.Event.NEXT;
}


function audTestPracticeLoopEndIteration(scheduler, snapshot) {
  // ------Prepare for next entry------
  return async function () {
    if (typeof snapshot !== 'undefined') {
      // ------Check if user ended loop early------
      if (snapshot.finished) {
        // Check for and save orphaned data
        if (psychoJS.experiment.isEntryEmpty()) {
          psychoJS.experiment.nextEntry(snapshot);
        }
        scheduler.stop();
      } else {
        psychoJS.experiment.nextEntry(snapshot);
      }
    return Scheduler.Event.NEXT;
    }
  };
}


var audTestPart1;
function audTestPart1LoopBegin(audTestPart1LoopScheduler, snapshot) {
  return async function() {
    TrialHandler.fromSnapshot(snapshot); // update internal variables (.thisN etc) of the loop
    
    // set up handler to look after randomisation of conditions etc
    audTestPart1 = new TrialHandler({
      psychoJS: psychoJS,
      nReps: 1, method: TrialHandler.Method.SEQUENTIAL,
      extraInfo: expInfo, originPath: undefined,
      trialList: testFile1,
      seed: undefined, name: 'audTestPart1'
    });
    psychoJS.experiment.addLoop(audTestPart1); // add the loop to the experiment
    currentLoop = audTestPart1;  // we're now the current loop
    
    // Schedule all the trials in the trialList:
    for (const thisAudTestPart1 of audTestPart1) {
      snapshot = audTestPart1.getSnapshot();
      audTestPart1LoopScheduler.add(importConditions(snapshot));
      audTestPart1LoopScheduler.add(AuditoryTestTrialRoutineBegin(snapshot));
      audTestPart1LoopScheduler.add(AuditoryTestTrialRoutineEachFrame());
      audTestPart1LoopScheduler.add(AuditoryTestTrialRoutineEnd(snapshot));
      audTestPart1LoopScheduler.add(ISIRoutineBegin(snapshot));
      audTestPart1LoopScheduler.add(ISIRoutineEachFrame());
      audTestPart1LoopScheduler.add(ISIRoutineEnd(snapshot));
      audTestPart1LoopScheduler.add(audTestPart1LoopEndIteration(audTestPart1LoopScheduler, snapshot));
    }
    
    return Scheduler.Event.NEXT;
  }
}


async function audTestPart1LoopEnd() {
  // terminate loop
  psychoJS.experiment.removeLoop(audTestPart1);
  // update the current loop from the ExperimentHandler
  if (psychoJS.experiment._unfinishedLoops.length>0)
    currentLoop = psychoJS.experiment._unfinishedLoops.at(-1);
  else
    currentLoop = psychoJS.experiment;  // so we use addData from the experiment
  return Scheduler.Event.NEXT;
}


function audTestPart1LoopEndIteration(scheduler, snapshot) {
  // ------Prepare for next entry------
  return async function () {
    if (typeof snapshot !== 'undefined') {
      // ------Check if user ended loop early------
      if (snapshot.finished) {
        // Check for and save orphaned data
        if (psychoJS.experiment.isEntryEmpty()) {
          psychoJS.experiment.nextEntry(snapshot);
        }
        scheduler.stop();
      } else {
        psychoJS.experiment.nextEntry(snapshot);
      }
    return Scheduler.Event.NEXT;
    }
  };
}


var audTestPart2;
function audTestPart2LoopBegin(audTestPart2LoopScheduler, snapshot) {
  return async function() {
    TrialHandler.fromSnapshot(snapshot); // update internal variables (.thisN etc) of the loop
    
    // set up handler to look after randomisation of conditions etc
    audTestPart2 = new TrialHandler({
      psychoJS: psychoJS,
      nReps: 1, method: TrialHandler.Method.SEQUENTIAL,
      extraInfo: expInfo, originPath: undefined,
      trialList: testFile2,
      seed: undefined, name: 'audTestPart2'
    });
    psychoJS.experiment.addLoop(audTestPart2); // add the loop to the experiment
    currentLoop = audTestPart2;  // we're now the current loop
    
    // Schedule all the trials in the trialList:
    for (const thisAudTestPart2 of audTestPart2) {
      snapshot = audTestPart2.getSnapshot();
      audTestPart2LoopScheduler.add(importConditions(snapshot));
      audTestPart2LoopScheduler.add(AuditoryTestTrialRoutineBegin(snapshot));
      audTestPart2LoopScheduler.add(AuditoryTestTrialRoutineEachFrame());
      audTestPart2LoopScheduler.add(AuditoryTestTrialRoutineEnd(snapshot));
      audTestPart2LoopScheduler.add(ISIRoutineBegin(snapshot));
      audTestPart2LoopScheduler.add(ISIRoutineEachFrame());
      audTestPart2LoopScheduler.add(ISIRoutineEnd(snapshot));
      audTestPart2LoopScheduler.add(audTestPart2LoopEndIteration(audTestPart2LoopScheduler, snapshot));
    }
    
    return Scheduler.Event.NEXT;
  }
}


async function audTestPart2LoopEnd() {
  // terminate loop
  psychoJS.experiment.removeLoop(audTestPart2);
  // update the current loop from the ExperimentHandler
  if (psychoJS.experiment._unfinishedLoops.length>0)
    currentLoop = psychoJS.experiment._unfinishedLoops.at(-1);
  else
    currentLoop = psychoJS.experiment;  // so we use addData from the experiment
  return Scheduler.Event.NEXT;
}


function audTestPart2LoopEndIteration(scheduler, snapshot) {
  // ------Prepare for next entry------
  return async function () {
    if (typeof snapshot !== 'undefined') {
      // ------Check if user ended loop early------
      if (snapshot.finished) {
        // Check for and save orphaned data
        if (psychoJS.experiment.isEntryEmpty()) {
          psychoJS.experiment.nextEntry(snapshot);
        }
        scheduler.stop();
      } else {
        psychoJS.experiment.nextEntry(snapshot);
      }
    return Scheduler.Event.NEXT;
    }
  };
}


async function audTestBlocksLoopEnd() {
  // terminate loop
  psychoJS.experiment.removeLoop(audTestBlocks);
  // update the current loop from the ExperimentHandler
  if (psychoJS.experiment._unfinishedLoops.length>0)
    currentLoop = psychoJS.experiment._unfinishedLoops.at(-1);
  else
    currentLoop = psychoJS.experiment;  // so we use addData from the experiment
  return Scheduler.Event.NEXT;
}


function audTestBlocksLoopEndIteration(scheduler, snapshot) {
  // ------Prepare for next entry------
  return async function () {
    if (typeof snapshot !== 'undefined') {
      // ------Check if user ended loop early------
      if (snapshot.finished) {
        // Check for and save orphaned data
        if (psychoJS.experiment.isEntryEmpty()) {
          psychoJS.experiment.nextEntry(snapshot);
        }
        scheduler.stop();
      } else {
        psychoJS.experiment.nextEntry(snapshot);
      }
    return Scheduler.Event.NEXT;
    }
  };
}


var StudyInstructionsMaxDurationReached;
var _StudyInstructionsKey_allKeys;
var StudyInstructionsMaxDuration;
var StudyInstructionsComponents;
function StudyInstructionsRoutineBegin(snapshot) {
  return async function () {
    TrialHandler.fromSnapshot(snapshot); // ensure that .thisN vals are up to date
    
    //--- Prepare to start Routine 'StudyInstructions' ---
    t = 0;
    frameN = -1;
    continueRoutine = true; // until we're told otherwise
    // keep track of whether this Routine was forcibly ended
    routineForceEnded = false;
    StudyInstructionsClock.reset();
    routineTimer.reset();
    StudyInstructionsMaxDurationReached = false;
    // update component parameters for each repeat
    StudyInstructionsKey.keys = undefined;
    StudyInstructionsKey.rt = undefined;
    _StudyInstructionsKey_allKeys = [];
    psychoJS.experiment.addData('StudyInstructions.started', globalClock.getTime());
    StudyInstructionsMaxDuration = null
    // keep track of which components have finished
    StudyInstructionsComponents = [];
    StudyInstructionsComponents.push(StudyInstructionsText);
    StudyInstructionsComponents.push(StudyInstructionsFooter);
    StudyInstructionsComponents.push(StudyInstructionsKey);
    
    for (const thisComponent of StudyInstructionsComponents)
      if ('status' in thisComponent)
        thisComponent.status = PsychoJS.Status.NOT_STARTED;
    return Scheduler.Event.NEXT;
  }
}


function StudyInstructionsRoutineEachFrame() {
  return async function () {
    //--- Loop for each frame of Routine 'StudyInstructions' ---
    // get current time
    t = StudyInstructionsClock.getTime();
    frameN = frameN + 1;// number of completed frames (so 0 is the first frame)
    // update/draw components on each frame
    
    // *StudyInstructionsText* updates
    if (t >= 0.0 && StudyInstructionsText.status === PsychoJS.Status.NOT_STARTED) {
      // keep track of start time/frame for later
      StudyInstructionsText.tStart = t;  // (not accounting for frame time here)
      StudyInstructionsText.frameNStart = frameN;  // exact frame index
      
      StudyInstructionsText.setAutoDraw(true);
    }
    
    
    // if StudyInstructionsText is active this frame...
    if (StudyInstructionsText.status === PsychoJS.Status.STARTED) {
    }
    
    
    // *StudyInstructionsFooter* updates
    if (t >= 0.0 && StudyInstructionsFooter.status === PsychoJS.Status.NOT_STARTED) {
      // keep track of start time/frame for later
      StudyInstructionsFooter.tStart = t;  // (not accounting for frame time here)
      StudyInstructionsFooter.frameNStart = frameN;  // exact frame index
      
      StudyInstructionsFooter.setAutoDraw(true);
    }
    
    
    // if StudyInstructionsFooter is active this frame...
    if (StudyInstructionsFooter.status === PsychoJS.Status.STARTED) {
    }
    
    
    // *StudyInstructionsKey* updates
    if (t >= 0.0 && StudyInstructionsKey.status === PsychoJS.Status.NOT_STARTED) {
      // keep track of start time/frame for later
      StudyInstructionsKey.tStart = t;  // (not accounting for frame time here)
      StudyInstructionsKey.frameNStart = frameN;  // exact frame index
      
      // keyboard checking is just starting
      psychoJS.window.callOnFlip(function() { StudyInstructionsKey.clock.reset(); });  // t=0 on next screen flip
      psychoJS.window.callOnFlip(function() { StudyInstructionsKey.start(); }); // start on screen flip
      psychoJS.window.callOnFlip(function() { StudyInstructionsKey.clearEvents(); });
    }
    
    // if StudyInstructionsKey is active this frame...
    if (StudyInstructionsKey.status === PsychoJS.Status.STARTED) {
      let theseKeys = StudyInstructionsKey.getKeys({
        keyList: typeof 'space' === 'string' ? ['space'] : 'space', 
        waitRelease: false
      });
      _StudyInstructionsKey_allKeys = _StudyInstructionsKey_allKeys.concat(theseKeys);
      if (_StudyInstructionsKey_allKeys.length > 0) {
        StudyInstructionsKey.keys = _StudyInstructionsKey_allKeys[_StudyInstructionsKey_allKeys.length - 1].name;  // just the last key pressed
        StudyInstructionsKey.rt = _StudyInstructionsKey_allKeys[_StudyInstructionsKey_allKeys.length - 1].rt;
        StudyInstructionsKey.duration = _StudyInstructionsKey_allKeys[_StudyInstructionsKey_allKeys.length - 1].duration;
        // a response ends the routine
        continueRoutine = false;
      }
    }
    
    // check for quit (typically the Esc key)
    if (psychoJS.experiment.experimentEnded || psychoJS.eventManager.getKeys({keyList:['escape']}).length > 0) {
      return quitPsychoJS('The [Escape] key was pressed. Goodbye!', false);
    }
    
    // check if the Routine should terminate
    if (!continueRoutine) {  // a component has requested a forced-end of Routine
      routineForceEnded = true;
      return Scheduler.Event.NEXT;
    }
    
    continueRoutine = false;  // reverts to True if at least one component still running
    for (const thisComponent of StudyInstructionsComponents)
      if ('status' in thisComponent && thisComponent.status !== PsychoJS.Status.FINISHED) {
        continueRoutine = true;
        break;
      }
    
    // refresh the screen if continuing
    if (continueRoutine) {
      return Scheduler.Event.FLIP_REPEAT;
    } else {
      return Scheduler.Event.NEXT;
    }
  };
}


function StudyInstructionsRoutineEnd(snapshot) {
  return async function () {
    //--- Ending Routine 'StudyInstructions' ---
    for (const thisComponent of StudyInstructionsComponents) {
      if (typeof thisComponent.setAutoDraw === 'function') {
        thisComponent.setAutoDraw(false);
      }
    }
    psychoJS.experiment.addData('StudyInstructions.stopped', globalClock.getTime());
    // update the trial handler
    if (currentLoop instanceof MultiStairHandler) {
      currentLoop.addResponse(StudyInstructionsKey.corr, level);
    }
    psychoJS.experiment.addData('StudyInstructionsKey.keys', StudyInstructionsKey.keys);
    if (typeof StudyInstructionsKey.keys !== 'undefined') {  // we had a response
        psychoJS.experiment.addData('StudyInstructionsKey.rt', StudyInstructionsKey.rt);
        psychoJS.experiment.addData('StudyInstructionsKey.duration', StudyInstructionsKey.duration);
        routineTimer.reset();
        }
    
    StudyInstructionsKey.stop();
    // the Routine "StudyInstructions" was not non-slip safe, so reset the non-slip timer
    routineTimer.reset();
    
    // Routines running outside a loop should always advance the datafile row
    if (currentLoop === psychoJS.experiment) {
      psychoJS.experiment.nextEntry(snapshot);
    }
    return Scheduler.Event.NEXT;
  }
}


var StudyPracticeTrialMaxDurationReached;
var _studyPracticeResp_allKeys;
var StudyPracticeTrialMaxDuration;
var StudyPracticeTrialComponents;
function StudyPracticeTrialRoutineBegin(snapshot) {
  return async function () {
    TrialHandler.fromSnapshot(snapshot); // ensure that .thisN vals are up to date
    
    //--- Prepare to start Routine 'StudyPracticeTrial' ---
    t = 0;
    frameN = -1;
    continueRoutine = true; // until we're told otherwise
    // keep track of whether this Routine was forcibly ended
    routineForceEnded = false;
    StudyPracticeTrialClock.reset(routineTimer.getTime());
    routineTimer.add(5.500000);
    StudyPracticeTrialMaxDurationReached = false;
    // update component parameters for each repeat
    StudyPracticeTrialStim.setText(Stimulus);
    studyPracticeResp.keys = undefined;
    studyPracticeResp.rt = undefined;
    _studyPracticeResp_allKeys = [];
    psychoJS.experiment.addData('StudyPracticeTrial.started', globalClock.getTime());
    StudyPracticeTrialMaxDuration = null
    // keep track of which components have finished
    StudyPracticeTrialComponents = [];
    StudyPracticeTrialComponents.push(StudyPracticeTrialFix);
    StudyPracticeTrialComponents.push(StudyPracticeTrialStim);
    StudyPracticeTrialComponents.push(StudyPracticeTrialHint);
    StudyPracticeTrialComponents.push(studyPracticeResp);
    
    for (const thisComponent of StudyPracticeTrialComponents)
      if ('status' in thisComponent)
        thisComponent.status = PsychoJS.Status.NOT_STARTED;
    return Scheduler.Event.NEXT;
  }
}


var frameRemains;
function StudyPracticeTrialRoutineEachFrame() {
  return async function () {
    //--- Loop for each frame of Routine 'StudyPracticeTrial' ---
    // get current time
    t = StudyPracticeTrialClock.getTime();
    frameN = frameN + 1;// number of completed frames (so 0 is the first frame)
    // update/draw components on each frame
    
    // *StudyPracticeTrialFix* updates
    if (t >= 0 && StudyPracticeTrialFix.status === PsychoJS.Status.NOT_STARTED) {
      // keep track of start time/frame for later
      StudyPracticeTrialFix.tStart = t;  // (not accounting for frame time here)
      StudyPracticeTrialFix.frameNStart = frameN;  // exact frame index
      
      StudyPracticeTrialFix.setAutoDraw(true);
    }
    
    
    // if StudyPracticeTrialFix is active this frame...
    if (StudyPracticeTrialFix.status === PsychoJS.Status.STARTED) {
    }
    
    frameRemains = 0 + 0.5 - psychoJS.window.monitorFramePeriod * 0.75;// most of one frame period left
    if (StudyPracticeTrialFix.status === PsychoJS.Status.STARTED && t >= frameRemains) {
      // keep track of stop time/frame for later
      StudyPracticeTrialFix.tStop = t;  // not accounting for scr refresh
      StudyPracticeTrialFix.frameNStop = frameN;  // exact frame index
      // update status
      StudyPracticeTrialFix.status = PsychoJS.Status.FINISHED;
      StudyPracticeTrialFix.setAutoDraw(false);
    }
    
    
    // *StudyPracticeTrialStim* updates
    if (t >= 0.5 && StudyPracticeTrialStim.status === PsychoJS.Status.NOT_STARTED) {
      // keep track of start time/frame for later
      StudyPracticeTrialStim.tStart = t;  // (not accounting for frame time here)
      StudyPracticeTrialStim.frameNStart = frameN;  // exact frame index
      
      StudyPracticeTrialStim.setAutoDraw(true);
    }
    
    
    // if StudyPracticeTrialStim is active this frame...
    if (StudyPracticeTrialStim.status === PsychoJS.Status.STARTED) {
    }
    
    frameRemains = 0.5 + 5 - psychoJS.window.monitorFramePeriod * 0.75;// most of one frame period left
    if (StudyPracticeTrialStim.status === PsychoJS.Status.STARTED && t >= frameRemains) {
      // keep track of stop time/frame for later
      StudyPracticeTrialStim.tStop = t;  // not accounting for scr refresh
      StudyPracticeTrialStim.frameNStop = frameN;  // exact frame index
      // update status
      StudyPracticeTrialStim.status = PsychoJS.Status.FINISHED;
      StudyPracticeTrialStim.setAutoDraw(false);
    }
    
    
    // *StudyPracticeTrialHint* updates
    if (t >= 0 && StudyPracticeTrialHint.status === PsychoJS.Status.NOT_STARTED) {
      // keep track of start time/frame for later
      StudyPracticeTrialHint.tStart = t;  // (not accounting for frame time here)
      StudyPracticeTrialHint.frameNStart = frameN;  // exact frame index
      
      StudyPracticeTrialHint.setAutoDraw(true);
    }
    
    
    // if StudyPracticeTrialHint is active this frame...
    if (StudyPracticeTrialHint.status === PsychoJS.Status.STARTED) {
    }
    
    frameRemains = 0 + 5.5 - psychoJS.window.monitorFramePeriod * 0.75;// most of one frame period left
    if (StudyPracticeTrialHint.status === PsychoJS.Status.STARTED && t >= frameRemains) {
      // keep track of stop time/frame for later
      StudyPracticeTrialHint.tStop = t;  // not accounting for scr refresh
      StudyPracticeTrialHint.frameNStop = frameN;  // exact frame index
      // update status
      StudyPracticeTrialHint.status = PsychoJS.Status.FINISHED;
      StudyPracticeTrialHint.setAutoDraw(false);
    }
    
    
    // *studyPracticeResp* updates
    if (t >= 0.5 && studyPracticeResp.status === PsychoJS.Status.NOT_STARTED) {
      // keep track of start time/frame for later
      studyPracticeResp.tStart = t;  // (not accounting for frame time here)
      studyPracticeResp.frameNStart = frameN;  // exact frame index
      
      // keyboard checking is just starting
      psychoJS.window.callOnFlip(function() { studyPracticeResp.clock.reset(); });  // t=0 on next screen flip
      psychoJS.window.callOnFlip(function() { studyPracticeResp.start(); }); // start on screen flip
      psychoJS.window.callOnFlip(function() { studyPracticeResp.clearEvents(); });
    }
    frameRemains = 0.5 + 5 - psychoJS.window.monitorFramePeriod * 0.75;// most of one frame period left
    if (studyPracticeResp.status === PsychoJS.Status.STARTED && t >= frameRemains) {
      // keep track of stop time/frame for later
      studyPracticeResp.tStop = t;  // not accounting for scr refresh
      studyPracticeResp.frameNStop = frameN;  // exact frame index
      // update status
      studyPracticeResp.status = PsychoJS.Status.FINISHED;
      frameRemains = 0.5 + 5 - psychoJS.window.monitorFramePeriod * 0.75;// most of one frame period left
      if (studyPracticeResp.status === PsychoJS.Status.STARTED && t >= frameRemains) {
        // keep track of stop time/frame for later
        studyPracticeResp.tStop = t;  // not accounting for scr refresh
        studyPracticeResp.frameNStop = frameN;  // exact frame index
        // update status
        studyPracticeResp.status = PsychoJS.Status.FINISHED;
        studyPracticeResp.status = PsychoJS.Status.FINISHED;
          }
        
      }
      
      // if studyPracticeResp is active this frame...
      if (studyPracticeResp.status === PsychoJS.Status.STARTED) {
        let theseKeys = studyPracticeResp.getKeys({
          keyList: typeof ['f','j'] === 'string' ? [['f','j']] : ['f','j'], 
          waitRelease: false
        });
        _studyPracticeResp_allKeys = _studyPracticeResp_allKeys.concat(theseKeys);
        if (_studyPracticeResp_allKeys.length > 0) {
          studyPracticeResp.keys = _studyPracticeResp_allKeys[_studyPracticeResp_allKeys.length - 1].name;  // just the last key pressed
          studyPracticeResp.rt = _studyPracticeResp_allKeys[_studyPracticeResp_allKeys.length - 1].rt;
          studyPracticeResp.duration = _studyPracticeResp_allKeys[_studyPracticeResp_allKeys.length - 1].duration;
          // was this correct?
          if (studyPracticeResp.keys == CorrectAns) {
              studyPracticeResp.corr = 1;
          } else {
              studyPracticeResp.corr = 0;
          }
          // a response ends the routine
          continueRoutine = false;
        }
      }
      
      // check for quit (typically the Esc key)
      if (psychoJS.experiment.experimentEnded || psychoJS.eventManager.getKeys({keyList:['escape']}).length > 0) {
        return quitPsychoJS('The [Escape] key was pressed. Goodbye!', false);
      }
      
      // check if the Routine should terminate
      if (!continueRoutine) {  // a component has requested a forced-end of Routine
        routineForceEnded = true;
        return Scheduler.Event.NEXT;
      }
      
      continueRoutine = false;  // reverts to True if at least one component still running
      for (const thisComponent of StudyPracticeTrialComponents)
        if ('status' in thisComponent && thisComponent.status !== PsychoJS.Status.FINISHED) {
          continueRoutine = true;
          break;
        }
      
      // refresh the screen if continuing
      if (continueRoutine && routineTimer.getTime() > 0) {
        return Scheduler.Event.FLIP_REPEAT;
      } else {
        return Scheduler.Event.NEXT;
      }
    };
  }
  
  
function StudyPracticeTrialRoutineEnd(snapshot) {
    return async function () {
      //--- Ending Routine 'StudyPracticeTrial' ---
      for (const thisComponent of StudyPracticeTrialComponents) {
        if (typeof thisComponent.setAutoDraw === 'function') {
          thisComponent.setAutoDraw(false);
        }
      }
      psychoJS.experiment.addData('StudyPracticeTrial.stopped', globalClock.getTime());
      // was no response the correct answer?!
      if (studyPracticeResp.keys === undefined) {
        if (['None','none',undefined].includes(CorrectAns)) {
           studyPracticeResp.corr = 1;  // correct non-response
        } else {
           studyPracticeResp.corr = 0;  // failed to respond (incorrectly)
        }
      }
      // store data for current loop
      // update the trial handler
      if (currentLoop instanceof MultiStairHandler) {
        currentLoop.addResponse(studyPracticeResp.corr, level);
      }
      psychoJS.experiment.addData('studyPracticeResp.keys', studyPracticeResp.keys);
      psychoJS.experiment.addData('studyPracticeResp.corr', studyPracticeResp.corr);
      if (typeof studyPracticeResp.keys !== 'undefined') {  // we had a response
          psychoJS.experiment.addData('studyPracticeResp.rt', studyPracticeResp.rt);
          psychoJS.experiment.addData('studyPracticeResp.duration', studyPracticeResp.duration);
          routineTimer.reset();
          }
      
      studyPracticeResp.stop();
      if (routineForceEnded) {
          routineTimer.reset();} else if (StudyPracticeTrialMaxDurationReached) {
          StudyPracticeTrialClock.add(StudyPracticeTrialMaxDuration);
      } else {
          StudyPracticeTrialClock.add(5.500000);
      }
      // Routines running outside a loop should always advance the datafile row
      if (currentLoop === psychoJS.experiment) {
        psychoJS.experiment.nextEntry(snapshot);
      }
      return Scheduler.Event.NEXT;
    }
  }
  
  
var StudyPracticeFeedbackMaxDurationReached;
var StudyPracticeFeedbackMaxDuration;
var StudyPracticeFeedbackComponents;
function StudyPracticeFeedbackRoutineBegin(snapshot) {
    return async function () {
      TrialHandler.fromSnapshot(snapshot); // ensure that .thisN vals are up to date
      
      //--- Prepare to start Routine 'StudyPracticeFeedback' ---
      t = 0;
      frameN = -1;
      continueRoutine = true; // until we're told otherwise
      // keep track of whether this Routine was forcibly ended
      routineForceEnded = false;
      StudyPracticeFeedbackClock.reset(routineTimer.getTime());
      routineTimer.add(0.800000);
      StudyPracticeFeedbackMaxDurationReached = false;
      // update component parameters for each repeat
      if (studyPracticeResp.corr) {
        practiceScore += 1;
      }
      if (studyPracticeResp.keys === undefined) {
        feedbackText = '未作答';
        feedbackColor = 'red';
      } else if (studyPracticeResp.corr) {
        feedbackText = '正确';
        feedbackColor = 'green';
      } else {
        feedbackText = '错误';
        feedbackColor = 'red';
      }
      StudyPracticeFeedbackText.setColor(new util.Color(feedbackColor));
      StudyPracticeFeedbackText.setText(feedbackText);
      psychoJS.experiment.addData('StudyPracticeFeedback.started', globalClock.getTime());
      StudyPracticeFeedbackMaxDuration = null
      // keep track of which components have finished
      StudyPracticeFeedbackComponents = [];
      StudyPracticeFeedbackComponents.push(StudyPracticeFeedbackText);
      
      for (const thisComponent of StudyPracticeFeedbackComponents)
        if ('status' in thisComponent)
          thisComponent.status = PsychoJS.Status.NOT_STARTED;
      return Scheduler.Event.NEXT;
    }
  }
  
  
function StudyPracticeFeedbackRoutineEachFrame() {
    return async function () {
      //--- Loop for each frame of Routine 'StudyPracticeFeedback' ---
      // get current time
      t = StudyPracticeFeedbackClock.getTime();
      frameN = frameN + 1;// number of completed frames (so 0 is the first frame)
      // update/draw components on each frame
      
      // *StudyPracticeFeedbackText* updates
      if (t >= 0.0 && StudyPracticeFeedbackText.status === PsychoJS.Status.NOT_STARTED) {
        // keep track of start time/frame for later
        StudyPracticeFeedbackText.tStart = t;  // (not accounting for frame time here)
        StudyPracticeFeedbackText.frameNStart = frameN;  // exact frame index
        
        StudyPracticeFeedbackText.setAutoDraw(true);
      }
      
      
      // if StudyPracticeFeedbackText is active this frame...
      if (StudyPracticeFeedbackText.status === PsychoJS.Status.STARTED) {
      }
      
      frameRemains = 0.0 + 0.8 - psychoJS.window.monitorFramePeriod * 0.75;// most of one frame period left
      if (StudyPracticeFeedbackText.status === PsychoJS.Status.STARTED && t >= frameRemains) {
        // keep track of stop time/frame for later
        StudyPracticeFeedbackText.tStop = t;  // not accounting for scr refresh
        StudyPracticeFeedbackText.frameNStop = frameN;  // exact frame index
        // update status
        StudyPracticeFeedbackText.status = PsychoJS.Status.FINISHED;
        StudyPracticeFeedbackText.setAutoDraw(false);
      }
      
      // check for quit (typically the Esc key)
      if (psychoJS.experiment.experimentEnded || psychoJS.eventManager.getKeys({keyList:['escape']}).length > 0) {
        return quitPsychoJS('The [Escape] key was pressed. Goodbye!', false);
      }
      
      // check if the Routine should terminate
      if (!continueRoutine) {  // a component has requested a forced-end of Routine
        routineForceEnded = true;
        return Scheduler.Event.NEXT;
      }
      
      continueRoutine = false;  // reverts to True if at least one component still running
      for (const thisComponent of StudyPracticeFeedbackComponents)
        if ('status' in thisComponent && thisComponent.status !== PsychoJS.Status.FINISHED) {
          continueRoutine = true;
          break;
        }
      
      // refresh the screen if continuing
      if (continueRoutine && routineTimer.getTime() > 0) {
        return Scheduler.Event.FLIP_REPEAT;
      } else {
        return Scheduler.Event.NEXT;
      }
    };
  }
  
  
function StudyPracticeFeedbackRoutineEnd(snapshot) {
    return async function () {
      //--- Ending Routine 'StudyPracticeFeedback' ---
      for (const thisComponent of StudyPracticeFeedbackComponents) {
        if (typeof thisComponent.setAutoDraw === 'function') {
          thisComponent.setAutoDraw(false);
        }
      }
      psychoJS.experiment.addData('StudyPracticeFeedback.stopped', globalClock.getTime());
      if (routineForceEnded) {
          routineTimer.reset();} else if (StudyPracticeFeedbackMaxDurationReached) {
          StudyPracticeFeedbackClock.add(StudyPracticeFeedbackMaxDuration);
      } else {
          StudyPracticeFeedbackClock.add(0.800000);
      }
      // Routines running outside a loop should always advance the datafile row
      if (currentLoop === psychoJS.experiment) {
        psychoJS.experiment.nextEntry(snapshot);
      }
      return Scheduler.Event.NEXT;
    }
  }
  
  
var ISIMaxDurationReached;
var ISIMaxDuration;
var ISIComponents;
function ISIRoutineBegin(snapshot) {
    return async function () {
      TrialHandler.fromSnapshot(snapshot); // ensure that .thisN vals are up to date
      
      //--- Prepare to start Routine 'ISI' ---
      t = 0;
      frameN = -1;
      continueRoutine = true; // until we're told otherwise
      // keep track of whether this Routine was forcibly ended
      routineForceEnded = false;
      ISIClock.reset(routineTimer.getTime());
      routineTimer.add(0.500000);
      ISIMaxDurationReached = false;
      // update component parameters for each repeat
      psychoJS.experiment.addData('ISI.started', globalClock.getTime());
      ISIMaxDuration = null
      // keep track of which components have finished
      ISIComponents = [];
      ISIComponents.push(ISIBlank);
      
      for (const thisComponent of ISIComponents)
        if ('status' in thisComponent)
          thisComponent.status = PsychoJS.Status.NOT_STARTED;
      return Scheduler.Event.NEXT;
    }
  }
  
  
function ISIRoutineEachFrame() {
    return async function () {
      //--- Loop for each frame of Routine 'ISI' ---
      // get current time
      t = ISIClock.getTime();
      frameN = frameN + 1;// number of completed frames (so 0 is the first frame)
      // update/draw components on each frame
      
      // *ISIBlank* updates
      if (t >= 0 && ISIBlank.status === PsychoJS.Status.NOT_STARTED) {
        // keep track of start time/frame for later
        ISIBlank.tStart = t;  // (not accounting for frame time here)
        ISIBlank.frameNStart = frameN;  // exact frame index
        
        ISIBlank.setAutoDraw(true);
      }
      
      
      // if ISIBlank is active this frame...
      if (ISIBlank.status === PsychoJS.Status.STARTED) {
      }
      
      frameRemains = 0 + 0.5 - psychoJS.window.monitorFramePeriod * 0.75;// most of one frame period left
      if (ISIBlank.status === PsychoJS.Status.STARTED && t >= frameRemains) {
        // keep track of stop time/frame for later
        ISIBlank.tStop = t;  // not accounting for scr refresh
        ISIBlank.frameNStop = frameN;  // exact frame index
        // update status
        ISIBlank.status = PsychoJS.Status.FINISHED;
        ISIBlank.setAutoDraw(false);
      }
      
      // check for quit (typically the Esc key)
      if (psychoJS.experiment.experimentEnded || psychoJS.eventManager.getKeys({keyList:['escape']}).length > 0) {
        return quitPsychoJS('The [Escape] key was pressed. Goodbye!', false);
      }
      
      // check if the Routine should terminate
      if (!continueRoutine) {  // a component has requested a forced-end of Routine
        routineForceEnded = true;
        return Scheduler.Event.NEXT;
      }
      
      continueRoutine = false;  // reverts to True if at least one component still running
      for (const thisComponent of ISIComponents)
        if ('status' in thisComponent && thisComponent.status !== PsychoJS.Status.FINISHED) {
          continueRoutine = true;
          break;
        }
      
      // refresh the screen if continuing
      if (continueRoutine && routineTimer.getTime() > 0) {
        return Scheduler.Event.FLIP_REPEAT;
      } else {
        return Scheduler.Event.NEXT;
      }
    };
  }
  
  
function ISIRoutineEnd(snapshot) {
    return async function () {
      //--- Ending Routine 'ISI' ---
      for (const thisComponent of ISIComponents) {
        if (typeof thisComponent.setAutoDraw === 'function') {
          thisComponent.setAutoDraw(false);
        }
      }
      psychoJS.experiment.addData('ISI.stopped', globalClock.getTime());
      if (routineForceEnded) {
          routineTimer.reset();} else if (ISIMaxDurationReached) {
          ISIClock.add(ISIMaxDuration);
      } else {
          ISIClock.add(0.500000);
      }
      // Routines running outside a loop should always advance the datafile row
      if (currentLoop === psychoJS.experiment) {
        psychoJS.experiment.nextEntry(snapshot);
      }
      return Scheduler.Event.NEXT;
    }
  }
  
  
var StudyPracticeEndMaxDurationReached;
var _StudyPracticeEndKey_allKeys;
var StudyPracticeEndMaxDuration;
var StudyPracticeEndComponents;
function StudyPracticeEndRoutineBegin(snapshot) {
    return async function () {
      TrialHandler.fromSnapshot(snapshot); // ensure that .thisN vals are up to date
      
      //--- Prepare to start Routine 'StudyPracticeEnd' ---
      t = 0;
      frameN = -1;
      continueRoutine = true; // until we're told otherwise
      // keep track of whether this Routine was forcibly ended
      routineForceEnded = false;
      StudyPracticeEndClock.reset();
      routineTimer.reset();
      StudyPracticeEndMaxDurationReached = false;
      // update component parameters for each repeat
      prepareCriterionPracticeResult();
      StudyPracticeEndText.setText(practiceEndText);
      StudyPracticeEndFooter.setText(practiceEndFooter);
      StudyPracticeEndKey.keys = undefined;
      StudyPracticeEndKey.rt = undefined;
      _StudyPracticeEndKey_allKeys = [];
      psychoJS.experiment.addData('StudyPracticeEnd.started', globalClock.getTime());
      StudyPracticeEndMaxDuration = null
      // keep track of which components have finished
      StudyPracticeEndComponents = [];
      StudyPracticeEndComponents.push(StudyPracticeEndText);
      StudyPracticeEndComponents.push(StudyPracticeEndFooter);
      StudyPracticeEndComponents.push(StudyPracticeEndKey);
      
      for (const thisComponent of StudyPracticeEndComponents)
        if ('status' in thisComponent)
          thisComponent.status = PsychoJS.Status.NOT_STARTED;
      return Scheduler.Event.NEXT;
    }
  }
  
  
function StudyPracticeEndRoutineEachFrame() {
    return async function () {
      //--- Loop for each frame of Routine 'StudyPracticeEnd' ---
      // get current time
      t = StudyPracticeEndClock.getTime();
      frameN = frameN + 1;// number of completed frames (so 0 is the first frame)
      // update/draw components on each frame
      
      // *StudyPracticeEndText* updates
      if (t >= 0.0 && StudyPracticeEndText.status === PsychoJS.Status.NOT_STARTED) {
        // keep track of start time/frame for later
        StudyPracticeEndText.tStart = t;  // (not accounting for frame time here)
        StudyPracticeEndText.frameNStart = frameN;  // exact frame index
        
        StudyPracticeEndText.setAutoDraw(true);
      }
      
      
      // if StudyPracticeEndText is active this frame...
      if (StudyPracticeEndText.status === PsychoJS.Status.STARTED) {
      }
      
      
      // *StudyPracticeEndFooter* updates
      if (t >= 0.0 && StudyPracticeEndFooter.status === PsychoJS.Status.NOT_STARTED) {
        // keep track of start time/frame for later
        StudyPracticeEndFooter.tStart = t;  // (not accounting for frame time here)
        StudyPracticeEndFooter.frameNStart = frameN;  // exact frame index
        
        StudyPracticeEndFooter.setAutoDraw(true);
      }
      
      
      // if StudyPracticeEndFooter is active this frame...
      if (StudyPracticeEndFooter.status === PsychoJS.Status.STARTED) {
      }
      
      
      // *StudyPracticeEndKey* updates
      if (t >= 0.0 && StudyPracticeEndKey.status === PsychoJS.Status.NOT_STARTED) {
        // keep track of start time/frame for later
        StudyPracticeEndKey.tStart = t;  // (not accounting for frame time here)
        StudyPracticeEndKey.frameNStart = frameN;  // exact frame index
        
        // keyboard checking is just starting
        psychoJS.window.callOnFlip(function() { StudyPracticeEndKey.clock.reset(); });  // t=0 on next screen flip
        psychoJS.window.callOnFlip(function() { StudyPracticeEndKey.start(); }); // start on screen flip
        psychoJS.window.callOnFlip(function() { StudyPracticeEndKey.clearEvents(); });
      }
      
      // if StudyPracticeEndKey is active this frame...
      if (StudyPracticeEndKey.status === PsychoJS.Status.STARTED) {
        let theseKeys = StudyPracticeEndKey.getKeys({
          keyList: typeof 'space' === 'string' ? ['space'] : 'space', 
          waitRelease: false
        });
        _StudyPracticeEndKey_allKeys = _StudyPracticeEndKey_allKeys.concat(theseKeys);
        if (_StudyPracticeEndKey_allKeys.length > 0) {
          StudyPracticeEndKey.keys = _StudyPracticeEndKey_allKeys[_StudyPracticeEndKey_allKeys.length - 1].name;  // just the last key pressed
          StudyPracticeEndKey.rt = _StudyPracticeEndKey_allKeys[_StudyPracticeEndKey_allKeys.length - 1].rt;
          StudyPracticeEndKey.duration = _StudyPracticeEndKey_allKeys[_StudyPracticeEndKey_allKeys.length - 1].duration;
          // a response ends the routine
          continueRoutine = false;
        }
      }
      
      // check for quit (typically the Esc key)
      if (psychoJS.experiment.experimentEnded || psychoJS.eventManager.getKeys({keyList:['escape']}).length > 0) {
        return quitPsychoJS('The [Escape] key was pressed. Goodbye!', false);
      }
      
      // check if the Routine should terminate
      if (!continueRoutine) {  // a component has requested a forced-end of Routine
        routineForceEnded = true;
        return Scheduler.Event.NEXT;
      }
      
      continueRoutine = false;  // reverts to True if at least one component still running
      for (const thisComponent of StudyPracticeEndComponents)
        if ('status' in thisComponent && thisComponent.status !== PsychoJS.Status.FINISHED) {
          continueRoutine = true;
          break;
        }
      
      // refresh the screen if continuing
      if (continueRoutine) {
        return Scheduler.Event.FLIP_REPEAT;
      } else {
        return Scheduler.Event.NEXT;
      }
    };
  }
  
  
function StudyPracticeEndRoutineEnd(snapshot) {
    return async function () {
      //--- Ending Routine 'StudyPracticeEnd' ---
      for (const thisComponent of StudyPracticeEndComponents) {
        if (typeof thisComponent.setAutoDraw === 'function') {
          thisComponent.setAutoDraw(false);
        }
      }
      psychoJS.experiment.addData('StudyPracticeEnd.stopped', globalClock.getTime());
      // update the trial handler
      if (currentLoop instanceof MultiStairHandler) {
        currentLoop.addResponse(StudyPracticeEndKey.corr, level);
      }
      psychoJS.experiment.addData('StudyPracticeEndKey.keys', StudyPracticeEndKey.keys);
      if (typeof StudyPracticeEndKey.keys !== 'undefined') {  // we had a response
          psychoJS.experiment.addData('StudyPracticeEndKey.rt', StudyPracticeEndKey.rt);
          psychoJS.experiment.addData('StudyPracticeEndKey.duration', StudyPracticeEndKey.duration);
          routineTimer.reset();
          }
      
      StudyPracticeEndKey.stop();
      // the Routine "StudyPracticeEnd" was not non-slip safe, so reset the non-slip timer
      routineTimer.reset();
      
      // Routines running outside a loop should always advance the datafile row
      if (currentLoop === psychoJS.experiment) {
        psychoJS.experiment.nextEntry(snapshot);
      }
      return Scheduler.Event.NEXT;
    }
  }
  
  
var StudyTrialMaxDurationReached;
var _studyResp_allKeys;
var StudyTrialMaxDuration;
var StudyTrialComponents;
function StudyTrialRoutineBegin(snapshot) {
    return async function () {
      TrialHandler.fromSnapshot(snapshot); // ensure that .thisN vals are up to date
      
      //--- Prepare to start Routine 'StudyTrial' ---
      t = 0;
      frameN = -1;
      continueRoutine = true; // until we're told otherwise
      // keep track of whether this Routine was forcibly ended
      routineForceEnded = false;
      StudyTrialClock.reset(routineTimer.getTime());
      routineTimer.add(5.500000);
      StudyTrialMaxDurationReached = false;
      // update component parameters for each repeat
      StudyTrialStim.setText(Stimulus);
      studyResp.keys = undefined;
      studyResp.rt = undefined;
      _studyResp_allKeys = [];
      psychoJS.experiment.addData('StudyTrial.started', globalClock.getTime());
      StudyTrialMaxDuration = null
      // keep track of which components have finished
      StudyTrialComponents = [];
      StudyTrialComponents.push(StudyTrialFix);
      StudyTrialComponents.push(StudyTrialStim);
      StudyTrialComponents.push(StudyTrialHint);
      StudyTrialComponents.push(studyResp);
      
      for (const thisComponent of StudyTrialComponents)
        if ('status' in thisComponent)
          thisComponent.status = PsychoJS.Status.NOT_STARTED;
      return Scheduler.Event.NEXT;
    }
  }
  
  
function StudyTrialRoutineEachFrame() {
    return async function () {
      //--- Loop for each frame of Routine 'StudyTrial' ---
      // get current time
      t = StudyTrialClock.getTime();
      frameN = frameN + 1;// number of completed frames (so 0 is the first frame)
      // update/draw components on each frame
      
      // *StudyTrialFix* updates
      if (t >= 0 && StudyTrialFix.status === PsychoJS.Status.NOT_STARTED) {
        // keep track of start time/frame for later
        StudyTrialFix.tStart = t;  // (not accounting for frame time here)
        StudyTrialFix.frameNStart = frameN;  // exact frame index
        
        StudyTrialFix.setAutoDraw(true);
      }
      
      
      // if StudyTrialFix is active this frame...
      if (StudyTrialFix.status === PsychoJS.Status.STARTED) {
      }
      
      frameRemains = 0 + 0.5 - psychoJS.window.monitorFramePeriod * 0.75;// most of one frame period left
      if (StudyTrialFix.status === PsychoJS.Status.STARTED && t >= frameRemains) {
        // keep track of stop time/frame for later
        StudyTrialFix.tStop = t;  // not accounting for scr refresh
        StudyTrialFix.frameNStop = frameN;  // exact frame index
        // update status
        StudyTrialFix.status = PsychoJS.Status.FINISHED;
        StudyTrialFix.setAutoDraw(false);
      }
      
      
      // *StudyTrialStim* updates
      if (t >= 0.5 && StudyTrialStim.status === PsychoJS.Status.NOT_STARTED) {
        // keep track of start time/frame for later
        StudyTrialStim.tStart = t;  // (not accounting for frame time here)
        StudyTrialStim.frameNStart = frameN;  // exact frame index
        
        StudyTrialStim.setAutoDraw(true);
      }
      
      
      // if StudyTrialStim is active this frame...
      if (StudyTrialStim.status === PsychoJS.Status.STARTED) {
      }
      
      frameRemains = 0.5 + 5 - psychoJS.window.monitorFramePeriod * 0.75;// most of one frame period left
      if (StudyTrialStim.status === PsychoJS.Status.STARTED && t >= frameRemains) {
        // keep track of stop time/frame for later
        StudyTrialStim.tStop = t;  // not accounting for scr refresh
        StudyTrialStim.frameNStop = frameN;  // exact frame index
        // update status
        StudyTrialStim.status = PsychoJS.Status.FINISHED;
        StudyTrialStim.setAutoDraw(false);
      }
      
      
      // *StudyTrialHint* updates
      if (t >= 0 && StudyTrialHint.status === PsychoJS.Status.NOT_STARTED) {
        // keep track of start time/frame for later
        StudyTrialHint.tStart = t;  // (not accounting for frame time here)
        StudyTrialHint.frameNStart = frameN;  // exact frame index
        
        StudyTrialHint.setAutoDraw(true);
      }
      
      
      // if StudyTrialHint is active this frame...
      if (StudyTrialHint.status === PsychoJS.Status.STARTED) {
      }
      
      frameRemains = 0 + 5.5 - psychoJS.window.monitorFramePeriod * 0.75;// most of one frame period left
      if (StudyTrialHint.status === PsychoJS.Status.STARTED && t >= frameRemains) {
        // keep track of stop time/frame for later
        StudyTrialHint.tStop = t;  // not accounting for scr refresh
        StudyTrialHint.frameNStop = frameN;  // exact frame index
        // update status
        StudyTrialHint.status = PsychoJS.Status.FINISHED;
        StudyTrialHint.setAutoDraw(false);
      }
      
      
      // *studyResp* updates
      if (t >= 0.5 && studyResp.status === PsychoJS.Status.NOT_STARTED) {
        // keep track of start time/frame for later
        studyResp.tStart = t;  // (not accounting for frame time here)
        studyResp.frameNStart = frameN;  // exact frame index
        
        // keyboard checking is just starting
        psychoJS.window.callOnFlip(function() { studyResp.clock.reset(); });  // t=0 on next screen flip
        psychoJS.window.callOnFlip(function() { studyResp.start(); }); // start on screen flip
        psychoJS.window.callOnFlip(function() { studyResp.clearEvents(); });
      }
      frameRemains = 0.5 + 5 - psychoJS.window.monitorFramePeriod * 0.75;// most of one frame period left
      if (studyResp.status === PsychoJS.Status.STARTED && t >= frameRemains) {
        // keep track of stop time/frame for later
        studyResp.tStop = t;  // not accounting for scr refresh
        studyResp.frameNStop = frameN;  // exact frame index
        // update status
        studyResp.status = PsychoJS.Status.FINISHED;
        frameRemains = 0.5 + 5 - psychoJS.window.monitorFramePeriod * 0.75;// most of one frame period left
        if (studyResp.status === PsychoJS.Status.STARTED && t >= frameRemains) {
          // keep track of stop time/frame for later
          studyResp.tStop = t;  // not accounting for scr refresh
          studyResp.frameNStop = frameN;  // exact frame index
          // update status
          studyResp.status = PsychoJS.Status.FINISHED;
          studyResp.status = PsychoJS.Status.FINISHED;
            }
          
        }
        
        // if studyResp is active this frame...
        if (studyResp.status === PsychoJS.Status.STARTED) {
          let theseKeys = studyResp.getKeys({
            keyList: typeof ['f','j'] === 'string' ? [['f','j']] : ['f','j'], 
            waitRelease: false
          });
          _studyResp_allKeys = _studyResp_allKeys.concat(theseKeys);
          if (_studyResp_allKeys.length > 0) {
            studyResp.keys = _studyResp_allKeys[_studyResp_allKeys.length - 1].name;  // just the last key pressed
            studyResp.rt = _studyResp_allKeys[_studyResp_allKeys.length - 1].rt;
            studyResp.duration = _studyResp_allKeys[_studyResp_allKeys.length - 1].duration;
            // was this correct?
            if (studyResp.keys == CorrectAns) {
                studyResp.corr = 1;
            } else {
                studyResp.corr = 0;
            }
            // a response ends the routine
            continueRoutine = false;
          }
        }
        
        // check for quit (typically the Esc key)
        if (psychoJS.experiment.experimentEnded || psychoJS.eventManager.getKeys({keyList:['escape']}).length > 0) {
          return quitPsychoJS('The [Escape] key was pressed. Goodbye!', false);
        }
        
        // check if the Routine should terminate
        if (!continueRoutine) {  // a component has requested a forced-end of Routine
          routineForceEnded = true;
          return Scheduler.Event.NEXT;
        }
        
        continueRoutine = false;  // reverts to True if at least one component still running
        for (const thisComponent of StudyTrialComponents)
          if ('status' in thisComponent && thisComponent.status !== PsychoJS.Status.FINISHED) {
            continueRoutine = true;
            break;
          }
        
        // refresh the screen if continuing
        if (continueRoutine && routineTimer.getTime() > 0) {
          return Scheduler.Event.FLIP_REPEAT;
        } else {
          return Scheduler.Event.NEXT;
        }
      };
    }
    
    
function StudyTrialRoutineEnd(snapshot) {
      return async function () {
        //--- Ending Routine 'StudyTrial' ---
        for (const thisComponent of StudyTrialComponents) {
          if (typeof thisComponent.setAutoDraw === 'function') {
            thisComponent.setAutoDraw(false);
          }
        }
        psychoJS.experiment.addData('StudyTrial.stopped', globalClock.getTime());
        // was no response the correct answer?!
        if (studyResp.keys === undefined) {
          if (['None','none',undefined].includes(CorrectAns)) {
             studyResp.corr = 1;  // correct non-response
          } else {
             studyResp.corr = 0;  // failed to respond (incorrectly)
          }
        }
        // store data for current loop
        // update the trial handler
        if (currentLoop instanceof MultiStairHandler) {
          currentLoop.addResponse(studyResp.corr, level);
        }
        psychoJS.experiment.addData('studyResp.keys', studyResp.keys);
        psychoJS.experiment.addData('studyResp.corr', studyResp.corr);
        if (typeof studyResp.keys !== 'undefined') {  // we had a response
            psychoJS.experiment.addData('studyResp.rt', studyResp.rt);
            psychoJS.experiment.addData('studyResp.duration', studyResp.duration);
            routineTimer.reset();
            }
        
        studyResp.stop();
        if (routineForceEnded) {
            routineTimer.reset();} else if (StudyTrialMaxDurationReached) {
            StudyTrialClock.add(StudyTrialMaxDuration);
        } else {
            StudyTrialClock.add(5.500000);
        }
        // Routines running outside a loop should always advance the datafile row
        if (currentLoop === psychoJS.experiment) {
          psychoJS.experiment.nextEntry(snapshot);
        }
        return Scheduler.Event.NEXT;
      }
    }
    
    
var PreTestBreakMaxDurationReached;
var _PreTestBreakKey_allKeys;
var PreTestBreakMaxDuration;
var PreTestBreakComponents;
function PreTestBreakRoutineBegin(snapshot) {
      return async function () {
        TrialHandler.fromSnapshot(snapshot); // ensure that .thisN vals are up to date
        
        //--- Prepare to start Routine 'PreTestBreak' ---
        t = 0;
        frameN = -1;
        continueRoutine = true; // until we're told otherwise
        // keep track of whether this Routine was forcibly ended
        routineForceEnded = false;
        PreTestBreakClock.reset();
        routineTimer.reset();
        PreTestBreakMaxDurationReached = false;
        // update component parameters for each repeat
        PreTestBreakKey.keys = undefined;
        PreTestBreakKey.rt = undefined;
        _PreTestBreakKey_allKeys = [];
        psychoJS.experiment.addData('PreTestBreak.started', globalClock.getTime());
        PreTestBreakMaxDuration = null
        // keep track of which components have finished
        PreTestBreakComponents = [];
        PreTestBreakComponents.push(PreTestBreakText);
        PreTestBreakComponents.push(PreTestBreakFooter);
        PreTestBreakComponents.push(PreTestBreakKey);
        
        for (const thisComponent of PreTestBreakComponents)
          if ('status' in thisComponent)
            thisComponent.status = PsychoJS.Status.NOT_STARTED;
        return Scheduler.Event.NEXT;
      }
    }
    
    
function PreTestBreakRoutineEachFrame() {
      return async function () {
        //--- Loop for each frame of Routine 'PreTestBreak' ---
        // get current time
        t = PreTestBreakClock.getTime();
        frameN = frameN + 1;// number of completed frames (so 0 is the first frame)
        // update/draw components on each frame
        
        // *PreTestBreakText* updates
        if (t >= 0.0 && PreTestBreakText.status === PsychoJS.Status.NOT_STARTED) {
          // keep track of start time/frame for later
          PreTestBreakText.tStart = t;  // (not accounting for frame time here)
          PreTestBreakText.frameNStart = frameN;  // exact frame index
          
          PreTestBreakText.setAutoDraw(true);
        }
        
        
        // if PreTestBreakText is active this frame...
        if (PreTestBreakText.status === PsychoJS.Status.STARTED) {
        }
        
        
        // *PreTestBreakFooter* updates
        if (t >= 0.0 && PreTestBreakFooter.status === PsychoJS.Status.NOT_STARTED) {
          // keep track of start time/frame for later
          PreTestBreakFooter.tStart = t;  // (not accounting for frame time here)
          PreTestBreakFooter.frameNStart = frameN;  // exact frame index
          
          PreTestBreakFooter.setAutoDraw(true);
        }
        
        
        // if PreTestBreakFooter is active this frame...
        if (PreTestBreakFooter.status === PsychoJS.Status.STARTED) {
        }
        
        
        // *PreTestBreakKey* updates
        if (t >= 0.0 && PreTestBreakKey.status === PsychoJS.Status.NOT_STARTED) {
          // keep track of start time/frame for later
          PreTestBreakKey.tStart = t;  // (not accounting for frame time here)
          PreTestBreakKey.frameNStart = frameN;  // exact frame index
          
          // keyboard checking is just starting
          psychoJS.window.callOnFlip(function() { PreTestBreakKey.clock.reset(); });  // t=0 on next screen flip
          psychoJS.window.callOnFlip(function() { PreTestBreakKey.start(); }); // start on screen flip
          psychoJS.window.callOnFlip(function() { PreTestBreakKey.clearEvents(); });
        }
        
        // if PreTestBreakKey is active this frame...
        if (PreTestBreakKey.status === PsychoJS.Status.STARTED) {
          let theseKeys = PreTestBreakKey.getKeys({
            keyList: typeof 'space' === 'string' ? ['space'] : 'space', 
            waitRelease: false
          });
          _PreTestBreakKey_allKeys = _PreTestBreakKey_allKeys.concat(theseKeys);
          if (_PreTestBreakKey_allKeys.length > 0) {
            PreTestBreakKey.keys = _PreTestBreakKey_allKeys[_PreTestBreakKey_allKeys.length - 1].name;  // just the last key pressed
            PreTestBreakKey.rt = _PreTestBreakKey_allKeys[_PreTestBreakKey_allKeys.length - 1].rt;
            PreTestBreakKey.duration = _PreTestBreakKey_allKeys[_PreTestBreakKey_allKeys.length - 1].duration;
            // a response ends the routine
            continueRoutine = false;
          }
        }
        
        // check for quit (typically the Esc key)
        if (psychoJS.experiment.experimentEnded || psychoJS.eventManager.getKeys({keyList:['escape']}).length > 0) {
          return quitPsychoJS('The [Escape] key was pressed. Goodbye!', false);
        }
        
        // check if the Routine should terminate
        if (!continueRoutine) {  // a component has requested a forced-end of Routine
          routineForceEnded = true;
          return Scheduler.Event.NEXT;
        }
        
        continueRoutine = false;  // reverts to True if at least one component still running
        for (const thisComponent of PreTestBreakComponents)
          if ('status' in thisComponent && thisComponent.status !== PsychoJS.Status.FINISHED) {
            continueRoutine = true;
            break;
          }
        
        // refresh the screen if continuing
        if (continueRoutine) {
          return Scheduler.Event.FLIP_REPEAT;
        } else {
          return Scheduler.Event.NEXT;
        }
      };
    }
    
    
function PreTestBreakRoutineEnd(snapshot) {
      return async function () {
        //--- Ending Routine 'PreTestBreak' ---
        for (const thisComponent of PreTestBreakComponents) {
          if (typeof thisComponent.setAutoDraw === 'function') {
            thisComponent.setAutoDraw(false);
          }
        }
        psychoJS.experiment.addData('PreTestBreak.stopped', globalClock.getTime());
        // update the trial handler
        if (currentLoop instanceof MultiStairHandler) {
          currentLoop.addResponse(PreTestBreakKey.corr, level);
        }
        psychoJS.experiment.addData('PreTestBreakKey.keys', PreTestBreakKey.keys);
        if (typeof PreTestBreakKey.keys !== 'undefined') {  // we had a response
            psychoJS.experiment.addData('PreTestBreakKey.rt', PreTestBreakKey.rt);
            psychoJS.experiment.addData('PreTestBreakKey.duration', PreTestBreakKey.duration);
            routineTimer.reset();
            }
        
        PreTestBreakKey.stop();
        // the Routine "PreTestBreak" was not non-slip safe, so reset the non-slip timer
        routineTimer.reset();
        
        // Routines running outside a loop should always advance the datafile row
        if (currentLoop === psychoJS.experiment) {
          psychoJS.experiment.nextEntry(snapshot);
        }
        return Scheduler.Event.NEXT;
      }
    }
    
    
var BlockInstructionsMaxDurationReached;
var _BlockInstructionsKey_allKeys;
var BlockInstructionsMaxDuration;
var BlockInstructionsComponents;
function BlockInstructionsRoutineBegin(snapshot) {
      return async function () {
        TrialHandler.fromSnapshot(snapshot); // ensure that .thisN vals are up to date
        
        //--- Prepare to start Routine 'BlockInstructions' ---
        t = 0;
        frameN = -1;
        continueRoutine = true; // until we're told otherwise
        // keep track of whether this Routine was forcibly ended
        routineForceEnded = false;
        BlockInstructionsClock.reset();
        routineTimer.reset();
        BlockInstructionsMaxDurationReached = false;
        // update component parameters for each repeat
        BlockInstructionsText.setText(blockInstruction);
        BlockInstructionsKey.keys = undefined;
        BlockInstructionsKey.rt = undefined;
        _BlockInstructionsKey_allKeys = [];
        psychoJS.experiment.addData('BlockInstructions.started', globalClock.getTime());
        BlockInstructionsMaxDuration = null
        // keep track of which components have finished
        BlockInstructionsComponents = [];
        BlockInstructionsComponents.push(BlockInstructionsText);
        BlockInstructionsComponents.push(BlockInstructionsFooter);
        BlockInstructionsComponents.push(BlockInstructionsKey);
        
        for (const thisComponent of BlockInstructionsComponents)
          if ('status' in thisComponent)
            thisComponent.status = PsychoJS.Status.NOT_STARTED;
        return Scheduler.Event.NEXT;
      }
    }
    
    
function BlockInstructionsRoutineEachFrame() {
      return async function () {
        //--- Loop for each frame of Routine 'BlockInstructions' ---
        // get current time
        t = BlockInstructionsClock.getTime();
        frameN = frameN + 1;// number of completed frames (so 0 is the first frame)
        // update/draw components on each frame
        
        // *BlockInstructionsText* updates
        if (t >= 0.0 && BlockInstructionsText.status === PsychoJS.Status.NOT_STARTED) {
          // keep track of start time/frame for later
          BlockInstructionsText.tStart = t;  // (not accounting for frame time here)
          BlockInstructionsText.frameNStart = frameN;  // exact frame index
          
          BlockInstructionsText.setAutoDraw(true);
        }
        
        
        // if BlockInstructionsText is active this frame...
        if (BlockInstructionsText.status === PsychoJS.Status.STARTED) {
        }
        
        
        // *BlockInstructionsFooter* updates
        if (t >= 0.0 && BlockInstructionsFooter.status === PsychoJS.Status.NOT_STARTED) {
          // keep track of start time/frame for later
          BlockInstructionsFooter.tStart = t;  // (not accounting for frame time here)
          BlockInstructionsFooter.frameNStart = frameN;  // exact frame index
          
          BlockInstructionsFooter.setAutoDraw(true);
        }
        
        
        // if BlockInstructionsFooter is active this frame...
        if (BlockInstructionsFooter.status === PsychoJS.Status.STARTED) {
        }
        
        
        // *BlockInstructionsKey* updates
        if (t >= 0.0 && BlockInstructionsKey.status === PsychoJS.Status.NOT_STARTED) {
          // keep track of start time/frame for later
          BlockInstructionsKey.tStart = t;  // (not accounting for frame time here)
          BlockInstructionsKey.frameNStart = frameN;  // exact frame index
          
          // keyboard checking is just starting
          psychoJS.window.callOnFlip(function() { BlockInstructionsKey.clock.reset(); });  // t=0 on next screen flip
          psychoJS.window.callOnFlip(function() { BlockInstructionsKey.start(); }); // start on screen flip
          psychoJS.window.callOnFlip(function() { BlockInstructionsKey.clearEvents(); });
        }
        
        // if BlockInstructionsKey is active this frame...
        if (BlockInstructionsKey.status === PsychoJS.Status.STARTED) {
          let theseKeys = BlockInstructionsKey.getKeys({
            keyList: typeof 'space' === 'string' ? ['space'] : 'space', 
            waitRelease: false
          });
          _BlockInstructionsKey_allKeys = _BlockInstructionsKey_allKeys.concat(theseKeys);
          if (_BlockInstructionsKey_allKeys.length > 0) {
            BlockInstructionsKey.keys = _BlockInstructionsKey_allKeys[_BlockInstructionsKey_allKeys.length - 1].name;  // just the last key pressed
            BlockInstructionsKey.rt = _BlockInstructionsKey_allKeys[_BlockInstructionsKey_allKeys.length - 1].rt;
            BlockInstructionsKey.duration = _BlockInstructionsKey_allKeys[_BlockInstructionsKey_allKeys.length - 1].duration;
            // a response ends the routine
            continueRoutine = false;
          }
        }
        
        // check for quit (typically the Esc key)
        if (psychoJS.experiment.experimentEnded || psychoJS.eventManager.getKeys({keyList:['escape']}).length > 0) {
          return quitPsychoJS('The [Escape] key was pressed. Goodbye!', false);
        }
        
        // check if the Routine should terminate
        if (!continueRoutine) {  // a component has requested a forced-end of Routine
          routineForceEnded = true;
          return Scheduler.Event.NEXT;
        }
        
        continueRoutine = false;  // reverts to True if at least one component still running
        for (const thisComponent of BlockInstructionsComponents)
          if ('status' in thisComponent && thisComponent.status !== PsychoJS.Status.FINISHED) {
            continueRoutine = true;
            break;
          }
        
        // refresh the screen if continuing
        if (continueRoutine) {
          return Scheduler.Event.FLIP_REPEAT;
        } else {
          return Scheduler.Event.NEXT;
        }
      };
    }
    
    
function BlockInstructionsRoutineEnd(snapshot) {
      return async function () {
        //--- Ending Routine 'BlockInstructions' ---
        for (const thisComponent of BlockInstructionsComponents) {
          if (typeof thisComponent.setAutoDraw === 'function') {
            thisComponent.setAutoDraw(false);
          }
        }
        psychoJS.experiment.addData('BlockInstructions.stopped', globalClock.getTime());
        // update the trial handler
        if (currentLoop instanceof MultiStairHandler) {
          currentLoop.addResponse(BlockInstructionsKey.corr, level);
        }
        psychoJS.experiment.addData('BlockInstructionsKey.keys', BlockInstructionsKey.keys);
        if (typeof BlockInstructionsKey.keys !== 'undefined') {  // we had a response
            psychoJS.experiment.addData('BlockInstructionsKey.rt', BlockInstructionsKey.rt);
            psychoJS.experiment.addData('BlockInstructionsKey.duration', BlockInstructionsKey.duration);
            routineTimer.reset();
            }
        
        BlockInstructionsKey.stop();
        // the Routine "BlockInstructions" was not non-slip safe, so reset the non-slip timer
        routineTimer.reset();
        
        // Routines running outside a loop should always advance the datafile row
        if (currentLoop === psychoJS.experiment) {
          psychoJS.experiment.nextEntry(snapshot);
        }
        return Scheduler.Event.NEXT;
      }
    }
    
    
var LexPracticeTrialMaxDurationReached;
var _lexPracticeResp_allKeys;
var LexPracticeTrialMaxDuration;
var LexPracticeTrialComponents;
function LexPracticeTrialRoutineBegin(snapshot) {
      return async function () {
        TrialHandler.fromSnapshot(snapshot); // ensure that .thisN vals are up to date
        
        //--- Prepare to start Routine 'LexPracticeTrial' ---
        t = 0;
        frameN = -1;
        continueRoutine = true; // until we're told otherwise
        // keep track of whether this Routine was forcibly ended
        routineForceEnded = false;
        LexPracticeTrialClock.reset(routineTimer.getTime());
        routineTimer.add(5.500000);
        LexPracticeTrialMaxDurationReached = false;
        // update component parameters for each repeat
        LexPracticeTrialStim.setText(Stimulus);
        LexPracticeTrialHint.setText(hintText);
        lexPracticeResp.keys = undefined;
        lexPracticeResp.rt = undefined;
        _lexPracticeResp_allKeys = [];
        psychoJS.experiment.addData('LexPracticeTrial.started', globalClock.getTime());
        LexPracticeTrialMaxDuration = null
        // keep track of which components have finished
        LexPracticeTrialComponents = [];
        LexPracticeTrialComponents.push(LexPracticeTrialFix);
        LexPracticeTrialComponents.push(LexPracticeTrialStim);
        LexPracticeTrialComponents.push(LexPracticeTrialHint);
        LexPracticeTrialComponents.push(lexPracticeResp);
        
        for (const thisComponent of LexPracticeTrialComponents)
          if ('status' in thisComponent)
            thisComponent.status = PsychoJS.Status.NOT_STARTED;
        return Scheduler.Event.NEXT;
      }
    }
    
    
function LexPracticeTrialRoutineEachFrame() {
      return async function () {
        //--- Loop for each frame of Routine 'LexPracticeTrial' ---
        // get current time
        t = LexPracticeTrialClock.getTime();
        frameN = frameN + 1;// number of completed frames (so 0 is the first frame)
        // update/draw components on each frame
        
        // *LexPracticeTrialFix* updates
        if (t >= 0 && LexPracticeTrialFix.status === PsychoJS.Status.NOT_STARTED) {
          // keep track of start time/frame for later
          LexPracticeTrialFix.tStart = t;  // (not accounting for frame time here)
          LexPracticeTrialFix.frameNStart = frameN;  // exact frame index
          
          LexPracticeTrialFix.setAutoDraw(true);
        }
        
        
        // if LexPracticeTrialFix is active this frame...
        if (LexPracticeTrialFix.status === PsychoJS.Status.STARTED) {
        }
        
        frameRemains = 0 + 0.5 - psychoJS.window.monitorFramePeriod * 0.75;// most of one frame period left
        if (LexPracticeTrialFix.status === PsychoJS.Status.STARTED && t >= frameRemains) {
          // keep track of stop time/frame for later
          LexPracticeTrialFix.tStop = t;  // not accounting for scr refresh
          LexPracticeTrialFix.frameNStop = frameN;  // exact frame index
          // update status
          LexPracticeTrialFix.status = PsychoJS.Status.FINISHED;
          LexPracticeTrialFix.setAutoDraw(false);
        }
        
        
        // *LexPracticeTrialStim* updates
        if (t >= 0.5 && LexPracticeTrialStim.status === PsychoJS.Status.NOT_STARTED) {
          // keep track of start time/frame for later
          LexPracticeTrialStim.tStart = t;  // (not accounting for frame time here)
          LexPracticeTrialStim.frameNStart = frameN;  // exact frame index
          
          LexPracticeTrialStim.setAutoDraw(true);
        }
        
        
        // if LexPracticeTrialStim is active this frame...
        if (LexPracticeTrialStim.status === PsychoJS.Status.STARTED) {
        }
        
        frameRemains = 0.5 + 5 - psychoJS.window.monitorFramePeriod * 0.75;// most of one frame period left
        if (LexPracticeTrialStim.status === PsychoJS.Status.STARTED && t >= frameRemains) {
          // keep track of stop time/frame for later
          LexPracticeTrialStim.tStop = t;  // not accounting for scr refresh
          LexPracticeTrialStim.frameNStop = frameN;  // exact frame index
          // update status
          LexPracticeTrialStim.status = PsychoJS.Status.FINISHED;
          LexPracticeTrialStim.setAutoDraw(false);
        }
        
        
        // *LexPracticeTrialHint* updates
        if (t >= 0 && LexPracticeTrialHint.status === PsychoJS.Status.NOT_STARTED) {
          // keep track of start time/frame for later
          LexPracticeTrialHint.tStart = t;  // (not accounting for frame time here)
          LexPracticeTrialHint.frameNStart = frameN;  // exact frame index
          
          LexPracticeTrialHint.setAutoDraw(true);
        }
        
        
        // if LexPracticeTrialHint is active this frame...
        if (LexPracticeTrialHint.status === PsychoJS.Status.STARTED) {
        }
        
        frameRemains = 0 + 5.5 - psychoJS.window.monitorFramePeriod * 0.75;// most of one frame period left
        if (LexPracticeTrialHint.status === PsychoJS.Status.STARTED && t >= frameRemains) {
          // keep track of stop time/frame for later
          LexPracticeTrialHint.tStop = t;  // not accounting for scr refresh
          LexPracticeTrialHint.frameNStop = frameN;  // exact frame index
          // update status
          LexPracticeTrialHint.status = PsychoJS.Status.FINISHED;
          LexPracticeTrialHint.setAutoDraw(false);
        }
        
        
        // *lexPracticeResp* updates
        if (t >= 0.5 && lexPracticeResp.status === PsychoJS.Status.NOT_STARTED) {
          // keep track of start time/frame for later
          lexPracticeResp.tStart = t;  // (not accounting for frame time here)
          lexPracticeResp.frameNStart = frameN;  // exact frame index
          
          // keyboard checking is just starting
          psychoJS.window.callOnFlip(function() { lexPracticeResp.clock.reset(); });  // t=0 on next screen flip
          psychoJS.window.callOnFlip(function() { lexPracticeResp.start(); }); // start on screen flip
          psychoJS.window.callOnFlip(function() { lexPracticeResp.clearEvents(); });
        }
        frameRemains = 0.5 + 5 - psychoJS.window.monitorFramePeriod * 0.75;// most of one frame period left
        if (lexPracticeResp.status === PsychoJS.Status.STARTED && t >= frameRemains) {
          // keep track of stop time/frame for later
          lexPracticeResp.tStop = t;  // not accounting for scr refresh
          lexPracticeResp.frameNStop = frameN;  // exact frame index
          // update status
          lexPracticeResp.status = PsychoJS.Status.FINISHED;
          frameRemains = 0.5 + 5 - psychoJS.window.monitorFramePeriod * 0.75;// most of one frame period left
          if (lexPracticeResp.status === PsychoJS.Status.STARTED && t >= frameRemains) {
            // keep track of stop time/frame for later
            lexPracticeResp.tStop = t;  // not accounting for scr refresh
            lexPracticeResp.frameNStop = frameN;  // exact frame index
            // update status
            lexPracticeResp.status = PsychoJS.Status.FINISHED;
            lexPracticeResp.status = PsychoJS.Status.FINISHED;
              }
            
          }
          
          // if lexPracticeResp is active this frame...
          if (lexPracticeResp.status === PsychoJS.Status.STARTED) {
            let theseKeys = lexPracticeResp.getKeys({
              keyList: typeof ['f','j'] === 'string' ? [['f','j']] : ['f','j'], 
              waitRelease: false
            });
            _lexPracticeResp_allKeys = _lexPracticeResp_allKeys.concat(theseKeys);
            if (_lexPracticeResp_allKeys.length > 0) {
              lexPracticeResp.keys = _lexPracticeResp_allKeys[_lexPracticeResp_allKeys.length - 1].name;  // just the last key pressed
              lexPracticeResp.rt = _lexPracticeResp_allKeys[_lexPracticeResp_allKeys.length - 1].rt;
              lexPracticeResp.duration = _lexPracticeResp_allKeys[_lexPracticeResp_allKeys.length - 1].duration;
              // was this correct?
              if (lexPracticeResp.keys == CorrectAns) {
                  lexPracticeResp.corr = 1;
              } else {
                  lexPracticeResp.corr = 0;
              }
              // a response ends the routine
              continueRoutine = false;
            }
          }
          
          // check for quit (typically the Esc key)
          if (psychoJS.experiment.experimentEnded || psychoJS.eventManager.getKeys({keyList:['escape']}).length > 0) {
            return quitPsychoJS('The [Escape] key was pressed. Goodbye!', false);
          }
          
          // check if the Routine should terminate
          if (!continueRoutine) {  // a component has requested a forced-end of Routine
            routineForceEnded = true;
            return Scheduler.Event.NEXT;
          }
          
          continueRoutine = false;  // reverts to True if at least one component still running
          for (const thisComponent of LexPracticeTrialComponents)
            if ('status' in thisComponent && thisComponent.status !== PsychoJS.Status.FINISHED) {
              continueRoutine = true;
              break;
            }
          
          // refresh the screen if continuing
          if (continueRoutine && routineTimer.getTime() > 0) {
            return Scheduler.Event.FLIP_REPEAT;
          } else {
            return Scheduler.Event.NEXT;
          }
        };
      }
      
      
function LexPracticeTrialRoutineEnd(snapshot) {
        return async function () {
          //--- Ending Routine 'LexPracticeTrial' ---
          for (const thisComponent of LexPracticeTrialComponents) {
            if (typeof thisComponent.setAutoDraw === 'function') {
              thisComponent.setAutoDraw(false);
            }
          }
          psychoJS.experiment.addData('LexPracticeTrial.stopped', globalClock.getTime());
          // was no response the correct answer?!
          if (lexPracticeResp.keys === undefined) {
            if (['None','none',undefined].includes(CorrectAns)) {
               lexPracticeResp.corr = 1;  // correct non-response
            } else {
               lexPracticeResp.corr = 0;  // failed to respond (incorrectly)
            }
          }
          // store data for current loop
          // update the trial handler
          if (currentLoop instanceof MultiStairHandler) {
            currentLoop.addResponse(lexPracticeResp.corr, level);
          }
          psychoJS.experiment.addData('lexPracticeResp.keys', lexPracticeResp.keys);
          psychoJS.experiment.addData('lexPracticeResp.corr', lexPracticeResp.corr);
          if (typeof lexPracticeResp.keys !== 'undefined') {  // we had a response
              psychoJS.experiment.addData('lexPracticeResp.rt', lexPracticeResp.rt);
              psychoJS.experiment.addData('lexPracticeResp.duration', lexPracticeResp.duration);
              routineTimer.reset();
              }
          
          lexPracticeResp.stop();
          if (routineForceEnded) {
              routineTimer.reset();} else if (LexPracticeTrialMaxDurationReached) {
              LexPracticeTrialClock.add(LexPracticeTrialMaxDuration);
          } else {
              LexPracticeTrialClock.add(5.500000);
          }
          // Routines running outside a loop should always advance the datafile row
          if (currentLoop === psychoJS.experiment) {
            psychoJS.experiment.nextEntry(snapshot);
          }
          return Scheduler.Event.NEXT;
        }
      }
      
      
var LexPracticeFeedbackMaxDurationReached;
var LexPracticeFeedbackMaxDuration;
var LexPracticeFeedbackComponents;
function LexPracticeFeedbackRoutineBegin(snapshot) {
        return async function () {
          TrialHandler.fromSnapshot(snapshot); // ensure that .thisN vals are up to date
          
          //--- Prepare to start Routine 'LexPracticeFeedback' ---
          t = 0;
          frameN = -1;
          continueRoutine = true; // until we're told otherwise
          // keep track of whether this Routine was forcibly ended
          routineForceEnded = false;
          LexPracticeFeedbackClock.reset(routineTimer.getTime());
          routineTimer.add(0.800000);
          LexPracticeFeedbackMaxDurationReached = false;
          // update component parameters for each repeat
          if (lexPracticeResp.corr) {
        practiceScore += 1;
      }
      if (lexPracticeResp.keys === undefined) {
            feedbackText = '未作答';
            feedbackColor = 'red';
          } else if (lexPracticeResp.corr) {
            feedbackText = '正确';
            feedbackColor = 'green';
          } else {
            feedbackText = '错误';
            feedbackColor = 'red';
          }
          LexPracticeFeedbackText.setColor(new util.Color(feedbackColor));
          LexPracticeFeedbackText.setText(feedbackText);
          psychoJS.experiment.addData('LexPracticeFeedback.started', globalClock.getTime());
          LexPracticeFeedbackMaxDuration = null
          // keep track of which components have finished
          LexPracticeFeedbackComponents = [];
          LexPracticeFeedbackComponents.push(LexPracticeFeedbackText);
          
          for (const thisComponent of LexPracticeFeedbackComponents)
            if ('status' in thisComponent)
              thisComponent.status = PsychoJS.Status.NOT_STARTED;
          return Scheduler.Event.NEXT;
        }
      }
      
      
function LexPracticeFeedbackRoutineEachFrame() {
        return async function () {
          //--- Loop for each frame of Routine 'LexPracticeFeedback' ---
          // get current time
          t = LexPracticeFeedbackClock.getTime();
          frameN = frameN + 1;// number of completed frames (so 0 is the first frame)
          // update/draw components on each frame
          
          // *LexPracticeFeedbackText* updates
          if (t >= 0.0 && LexPracticeFeedbackText.status === PsychoJS.Status.NOT_STARTED) {
            // keep track of start time/frame for later
            LexPracticeFeedbackText.tStart = t;  // (not accounting for frame time here)
            LexPracticeFeedbackText.frameNStart = frameN;  // exact frame index
            
            LexPracticeFeedbackText.setAutoDraw(true);
          }
          
          
          // if LexPracticeFeedbackText is active this frame...
          if (LexPracticeFeedbackText.status === PsychoJS.Status.STARTED) {
          }
          
          frameRemains = 0.0 + 0.8 - psychoJS.window.monitorFramePeriod * 0.75;// most of one frame period left
          if (LexPracticeFeedbackText.status === PsychoJS.Status.STARTED && t >= frameRemains) {
            // keep track of stop time/frame for later
            LexPracticeFeedbackText.tStop = t;  // not accounting for scr refresh
            LexPracticeFeedbackText.frameNStop = frameN;  // exact frame index
            // update status
            LexPracticeFeedbackText.status = PsychoJS.Status.FINISHED;
            LexPracticeFeedbackText.setAutoDraw(false);
          }
          
          // check for quit (typically the Esc key)
          if (psychoJS.experiment.experimentEnded || psychoJS.eventManager.getKeys({keyList:['escape']}).length > 0) {
            return quitPsychoJS('The [Escape] key was pressed. Goodbye!', false);
          }
          
          // check if the Routine should terminate
          if (!continueRoutine) {  // a component has requested a forced-end of Routine
            routineForceEnded = true;
            return Scheduler.Event.NEXT;
          }
          
          continueRoutine = false;  // reverts to True if at least one component still running
          for (const thisComponent of LexPracticeFeedbackComponents)
            if ('status' in thisComponent && thisComponent.status !== PsychoJS.Status.FINISHED) {
              continueRoutine = true;
              break;
            }
          
          // refresh the screen if continuing
          if (continueRoutine && routineTimer.getTime() > 0) {
            return Scheduler.Event.FLIP_REPEAT;
          } else {
            return Scheduler.Event.NEXT;
          }
        };
      }
      
      
function LexPracticeFeedbackRoutineEnd(snapshot) {
        return async function () {
          //--- Ending Routine 'LexPracticeFeedback' ---
          for (const thisComponent of LexPracticeFeedbackComponents) {
            if (typeof thisComponent.setAutoDraw === 'function') {
              thisComponent.setAutoDraw(false);
            }
          }
          psychoJS.experiment.addData('LexPracticeFeedback.stopped', globalClock.getTime());
          if (routineForceEnded) {
              routineTimer.reset();} else if (LexPracticeFeedbackMaxDurationReached) {
              LexPracticeFeedbackClock.add(LexPracticeFeedbackMaxDuration);
          } else {
              LexPracticeFeedbackClock.add(0.800000);
          }
          // Routines running outside a loop should always advance the datafile row
          if (currentLoop === psychoJS.experiment) {
            psychoJS.experiment.nextEntry(snapshot);
          }
          return Scheduler.Event.NEXT;
        }
      }
      
      
var LexPracticeEndMaxDurationReached;
var _LexPracticeEndKey_allKeys;
var LexPracticeEndMaxDuration;
var LexPracticeEndComponents;
function LexPracticeEndRoutineBegin(snapshot) {
        return async function () {
          TrialHandler.fromSnapshot(snapshot); // ensure that .thisN vals are up to date
          
          //--- Prepare to start Routine 'LexPracticeEnd' ---
          t = 0;
          frameN = -1;
          continueRoutine = true; // until we're told otherwise
          // keep track of whether this Routine was forcibly ended
          routineForceEnded = false;
          LexPracticeEndClock.reset();
          routineTimer.reset();
          LexPracticeEndMaxDurationReached = false;
          // update component parameters for each repeat
      prepareCriterionPracticeResult();
          LexPracticeEndText.setText(languageName + '词汇判断练习结束。\n\n下面开始正式判断，正式实验不再提供对错反馈。');
          LexPracticeEndText.setText(practiceEndText);
      LexPracticeEndFooter.setText(practiceEndFooter);
      LexPracticeEndKey.keys = undefined;
          LexPracticeEndKey.rt = undefined;
          _LexPracticeEndKey_allKeys = [];
          psychoJS.experiment.addData('LexPracticeEnd.started', globalClock.getTime());
          LexPracticeEndMaxDuration = null
          // keep track of which components have finished
          LexPracticeEndComponents = [];
          LexPracticeEndComponents.push(LexPracticeEndText);
          LexPracticeEndComponents.push(LexPracticeEndFooter);
          LexPracticeEndComponents.push(LexPracticeEndKey);
          
          for (const thisComponent of LexPracticeEndComponents)
            if ('status' in thisComponent)
              thisComponent.status = PsychoJS.Status.NOT_STARTED;
          return Scheduler.Event.NEXT;
        }
      }
      
      
function LexPracticeEndRoutineEachFrame() {
        return async function () {
          //--- Loop for each frame of Routine 'LexPracticeEnd' ---
          // get current time
          t = LexPracticeEndClock.getTime();
          frameN = frameN + 1;// number of completed frames (so 0 is the first frame)
          // update/draw components on each frame
          
          // *LexPracticeEndText* updates
          if (t >= 0.0 && LexPracticeEndText.status === PsychoJS.Status.NOT_STARTED) {
            // keep track of start time/frame for later
            LexPracticeEndText.tStart = t;  // (not accounting for frame time here)
            LexPracticeEndText.frameNStart = frameN;  // exact frame index
            
            LexPracticeEndText.setAutoDraw(true);
          }
          
          
          // if LexPracticeEndText is active this frame...
          if (LexPracticeEndText.status === PsychoJS.Status.STARTED) {
          }
          
          
          // *LexPracticeEndFooter* updates
          if (t >= 0.0 && LexPracticeEndFooter.status === PsychoJS.Status.NOT_STARTED) {
            // keep track of start time/frame for later
            LexPracticeEndFooter.tStart = t;  // (not accounting for frame time here)
            LexPracticeEndFooter.frameNStart = frameN;  // exact frame index
            
            LexPracticeEndFooter.setAutoDraw(true);
          }
          
          
          // if LexPracticeEndFooter is active this frame...
          if (LexPracticeEndFooter.status === PsychoJS.Status.STARTED) {
          }
          
          
          // *LexPracticeEndKey* updates
          if (t >= 0.0 && LexPracticeEndKey.status === PsychoJS.Status.NOT_STARTED) {
            // keep track of start time/frame for later
            LexPracticeEndKey.tStart = t;  // (not accounting for frame time here)
            LexPracticeEndKey.frameNStart = frameN;  // exact frame index
            
            // keyboard checking is just starting
            psychoJS.window.callOnFlip(function() { LexPracticeEndKey.clock.reset(); });  // t=0 on next screen flip
            psychoJS.window.callOnFlip(function() { LexPracticeEndKey.start(); }); // start on screen flip
            psychoJS.window.callOnFlip(function() { LexPracticeEndKey.clearEvents(); });
          }
          
          // if LexPracticeEndKey is active this frame...
          if (LexPracticeEndKey.status === PsychoJS.Status.STARTED) {
            let theseKeys = LexPracticeEndKey.getKeys({
              keyList: typeof 'space' === 'string' ? ['space'] : 'space', 
              waitRelease: false
            });
            _LexPracticeEndKey_allKeys = _LexPracticeEndKey_allKeys.concat(theseKeys);
            if (_LexPracticeEndKey_allKeys.length > 0) {
              LexPracticeEndKey.keys = _LexPracticeEndKey_allKeys[_LexPracticeEndKey_allKeys.length - 1].name;  // just the last key pressed
              LexPracticeEndKey.rt = _LexPracticeEndKey_allKeys[_LexPracticeEndKey_allKeys.length - 1].rt;
              LexPracticeEndKey.duration = _LexPracticeEndKey_allKeys[_LexPracticeEndKey_allKeys.length - 1].duration;
              // a response ends the routine
              continueRoutine = false;
            }
          }
          
          // check for quit (typically the Esc key)
          if (psychoJS.experiment.experimentEnded || psychoJS.eventManager.getKeys({keyList:['escape']}).length > 0) {
            return quitPsychoJS('The [Escape] key was pressed. Goodbye!', false);
          }
          
          // check if the Routine should terminate
          if (!continueRoutine) {  // a component has requested a forced-end of Routine
            routineForceEnded = true;
            return Scheduler.Event.NEXT;
          }
          
          continueRoutine = false;  // reverts to True if at least one component still running
          for (const thisComponent of LexPracticeEndComponents)
            if ('status' in thisComponent && thisComponent.status !== PsychoJS.Status.FINISHED) {
              continueRoutine = true;
              break;
            }
          
          // refresh the screen if continuing
          if (continueRoutine) {
            return Scheduler.Event.FLIP_REPEAT;
          } else {
            return Scheduler.Event.NEXT;
          }
        };
      }
      
      
function LexPracticeEndRoutineEnd(snapshot) {
        return async function () {
          //--- Ending Routine 'LexPracticeEnd' ---
          for (const thisComponent of LexPracticeEndComponents) {
            if (typeof thisComponent.setAutoDraw === 'function') {
              thisComponent.setAutoDraw(false);
            }
          }
          psychoJS.experiment.addData('LexPracticeEnd.stopped', globalClock.getTime());
          // update the trial handler
          if (currentLoop instanceof MultiStairHandler) {
            currentLoop.addResponse(LexPracticeEndKey.corr, level);
          }
          psychoJS.experiment.addData('LexPracticeEndKey.keys', LexPracticeEndKey.keys);
          if (typeof LexPracticeEndKey.keys !== 'undefined') {  // we had a response
              psychoJS.experiment.addData('LexPracticeEndKey.rt', LexPracticeEndKey.rt);
              psychoJS.experiment.addData('LexPracticeEndKey.duration', LexPracticeEndKey.duration);
              routineTimer.reset();
              }
          
          LexPracticeEndKey.stop();
          // the Routine "LexPracticeEnd" was not non-slip safe, so reset the non-slip timer
          routineTimer.reset();
          
          // Routines running outside a loop should always advance the datafile row
          if (currentLoop === psychoJS.experiment) {
            psychoJS.experiment.nextEntry(snapshot);
          }
          return Scheduler.Event.NEXT;
        }
      }
      
      
var LexTrialMaxDurationReached;
var _lexResp_allKeys;
var LexTrialMaxDuration;
var LexTrialComponents;
function LexTrialRoutineBegin(snapshot) {
        return async function () {
          TrialHandler.fromSnapshot(snapshot); // ensure that .thisN vals are up to date
          
          //--- Prepare to start Routine 'LexTrial' ---
          t = 0;
          frameN = -1;
          continueRoutine = true; // until we're told otherwise
          // keep track of whether this Routine was forcibly ended
          routineForceEnded = false;
          LexTrialClock.reset(routineTimer.getTime());
          routineTimer.add(5.500000);
          LexTrialMaxDurationReached = false;
          // update component parameters for each repeat
          LexTrialStim.setText(Stimulus);
          LexTrialHint.setText(hintText);
          lexResp.keys = undefined;
          lexResp.rt = undefined;
          _lexResp_allKeys = [];
          psychoJS.experiment.addData('LexTrial.started', globalClock.getTime());
          LexTrialMaxDuration = null
          // keep track of which components have finished
          LexTrialComponents = [];
          LexTrialComponents.push(LexTrialFix);
          LexTrialComponents.push(LexTrialStim);
          LexTrialComponents.push(LexTrialHint);
          LexTrialComponents.push(lexResp);
          
          for (const thisComponent of LexTrialComponents)
            if ('status' in thisComponent)
              thisComponent.status = PsychoJS.Status.NOT_STARTED;
          return Scheduler.Event.NEXT;
        }
      }
      
      
function LexTrialRoutineEachFrame() {
        return async function () {
          //--- Loop for each frame of Routine 'LexTrial' ---
          // get current time
          t = LexTrialClock.getTime();
          frameN = frameN + 1;// number of completed frames (so 0 is the first frame)
          // update/draw components on each frame
          
          // *LexTrialFix* updates
          if (t >= 0 && LexTrialFix.status === PsychoJS.Status.NOT_STARTED) {
            // keep track of start time/frame for later
            LexTrialFix.tStart = t;  // (not accounting for frame time here)
            LexTrialFix.frameNStart = frameN;  // exact frame index
            
            LexTrialFix.setAutoDraw(true);
          }
          
          
          // if LexTrialFix is active this frame...
          if (LexTrialFix.status === PsychoJS.Status.STARTED) {
          }
          
          frameRemains = 0 + 0.5 - psychoJS.window.monitorFramePeriod * 0.75;// most of one frame period left
          if (LexTrialFix.status === PsychoJS.Status.STARTED && t >= frameRemains) {
            // keep track of stop time/frame for later
            LexTrialFix.tStop = t;  // not accounting for scr refresh
            LexTrialFix.frameNStop = frameN;  // exact frame index
            // update status
            LexTrialFix.status = PsychoJS.Status.FINISHED;
            LexTrialFix.setAutoDraw(false);
          }
          
          
          // *LexTrialStim* updates
          if (t >= 0.5 && LexTrialStim.status === PsychoJS.Status.NOT_STARTED) {
            // keep track of start time/frame for later
            LexTrialStim.tStart = t;  // (not accounting for frame time here)
            LexTrialStim.frameNStart = frameN;  // exact frame index
            
            LexTrialStim.setAutoDraw(true);
          }
          
          
          // if LexTrialStim is active this frame...
          if (LexTrialStim.status === PsychoJS.Status.STARTED) {
          }
          
          frameRemains = 0.5 + 5 - psychoJS.window.monitorFramePeriod * 0.75;// most of one frame period left
          if (LexTrialStim.status === PsychoJS.Status.STARTED && t >= frameRemains) {
            // keep track of stop time/frame for later
            LexTrialStim.tStop = t;  // not accounting for scr refresh
            LexTrialStim.frameNStop = frameN;  // exact frame index
            // update status
            LexTrialStim.status = PsychoJS.Status.FINISHED;
            LexTrialStim.setAutoDraw(false);
          }
          
          
          // *LexTrialHint* updates
          if (t >= 0 && LexTrialHint.status === PsychoJS.Status.NOT_STARTED) {
            // keep track of start time/frame for later
            LexTrialHint.tStart = t;  // (not accounting for frame time here)
            LexTrialHint.frameNStart = frameN;  // exact frame index
            
            LexTrialHint.setAutoDraw(true);
          }
          
          
          // if LexTrialHint is active this frame...
          if (LexTrialHint.status === PsychoJS.Status.STARTED) {
          }
          
          frameRemains = 0 + 5.5 - psychoJS.window.monitorFramePeriod * 0.75;// most of one frame period left
          if (LexTrialHint.status === PsychoJS.Status.STARTED && t >= frameRemains) {
            // keep track of stop time/frame for later
            LexTrialHint.tStop = t;  // not accounting for scr refresh
            LexTrialHint.frameNStop = frameN;  // exact frame index
            // update status
            LexTrialHint.status = PsychoJS.Status.FINISHED;
            LexTrialHint.setAutoDraw(false);
          }
          
          
          // *lexResp* updates
          if (t >= 0.5 && lexResp.status === PsychoJS.Status.NOT_STARTED) {
            // keep track of start time/frame for later
            lexResp.tStart = t;  // (not accounting for frame time here)
            lexResp.frameNStart = frameN;  // exact frame index
            
            // keyboard checking is just starting
            psychoJS.window.callOnFlip(function() { lexResp.clock.reset(); });  // t=0 on next screen flip
            psychoJS.window.callOnFlip(function() { lexResp.start(); }); // start on screen flip
            psychoJS.window.callOnFlip(function() { lexResp.clearEvents(); });
          }
          frameRemains = 0.5 + 5 - psychoJS.window.monitorFramePeriod * 0.75;// most of one frame period left
          if (lexResp.status === PsychoJS.Status.STARTED && t >= frameRemains) {
            // keep track of stop time/frame for later
            lexResp.tStop = t;  // not accounting for scr refresh
            lexResp.frameNStop = frameN;  // exact frame index
            // update status
            lexResp.status = PsychoJS.Status.FINISHED;
            frameRemains = 0.5 + 5 - psychoJS.window.monitorFramePeriod * 0.75;// most of one frame period left
            if (lexResp.status === PsychoJS.Status.STARTED && t >= frameRemains) {
              // keep track of stop time/frame for later
              lexResp.tStop = t;  // not accounting for scr refresh
              lexResp.frameNStop = frameN;  // exact frame index
              // update status
              lexResp.status = PsychoJS.Status.FINISHED;
              lexResp.status = PsychoJS.Status.FINISHED;
                }
              
            }
            
            // if lexResp is active this frame...
            if (lexResp.status === PsychoJS.Status.STARTED) {
              let theseKeys = lexResp.getKeys({
                keyList: typeof ['f','j'] === 'string' ? [['f','j']] : ['f','j'], 
                waitRelease: false
              });
              _lexResp_allKeys = _lexResp_allKeys.concat(theseKeys);
              if (_lexResp_allKeys.length > 0) {
                lexResp.keys = _lexResp_allKeys[_lexResp_allKeys.length - 1].name;  // just the last key pressed
                lexResp.rt = _lexResp_allKeys[_lexResp_allKeys.length - 1].rt;
                lexResp.duration = _lexResp_allKeys[_lexResp_allKeys.length - 1].duration;
                // was this correct?
                if (lexResp.keys == CorrectAns) {
                    lexResp.corr = 1;
                } else {
                    lexResp.corr = 0;
                }
                // a response ends the routine
                continueRoutine = false;
              }
            }
            
            // check for quit (typically the Esc key)
            if (psychoJS.experiment.experimentEnded || psychoJS.eventManager.getKeys({keyList:['escape']}).length > 0) {
              return quitPsychoJS('The [Escape] key was pressed. Goodbye!', false);
            }
            
            // check if the Routine should terminate
            if (!continueRoutine) {  // a component has requested a forced-end of Routine
              routineForceEnded = true;
              return Scheduler.Event.NEXT;
            }
            
            continueRoutine = false;  // reverts to True if at least one component still running
            for (const thisComponent of LexTrialComponents)
              if ('status' in thisComponent && thisComponent.status !== PsychoJS.Status.FINISHED) {
                continueRoutine = true;
                break;
              }
            
            // refresh the screen if continuing
            if (continueRoutine && routineTimer.getTime() > 0) {
              return Scheduler.Event.FLIP_REPEAT;
            } else {
              return Scheduler.Event.NEXT;
            }
          };
        }
        
        
function LexTrialRoutineEnd(snapshot) {
          return async function () {
            //--- Ending Routine 'LexTrial' ---
            for (const thisComponent of LexTrialComponents) {
              if (typeof thisComponent.setAutoDraw === 'function') {
                thisComponent.setAutoDraw(false);
              }
            }
            psychoJS.experiment.addData('LexTrial.stopped', globalClock.getTime());
            // was no response the correct answer?!
            if (lexResp.keys === undefined) {
              if (['None','none',undefined].includes(CorrectAns)) {
                 lexResp.corr = 1;  // correct non-response
              } else {
                 lexResp.corr = 0;  // failed to respond (incorrectly)
              }
            }
            // store data for current loop
            // update the trial handler
            if (currentLoop instanceof MultiStairHandler) {
              currentLoop.addResponse(lexResp.corr, level);
            }
            psychoJS.experiment.addData('lexResp.keys', lexResp.keys);
            psychoJS.experiment.addData('lexResp.corr', lexResp.corr);
            if (typeof lexResp.keys !== 'undefined') {  // we had a response
                psychoJS.experiment.addData('lexResp.rt', lexResp.rt);
                psychoJS.experiment.addData('lexResp.duration', lexResp.duration);
                routineTimer.reset();
                }
            
            lexResp.stop();
            if (routineForceEnded) {
                routineTimer.reset();} else if (LexTrialMaxDurationReached) {
                LexTrialClock.add(LexTrialMaxDuration);
            } else {
                LexTrialClock.add(5.500000);
            }
            // Routines running outside a loop should always advance the datafile row
            if (currentLoop === psychoJS.experiment) {
              psychoJS.experiment.nextEntry(snapshot);
            }
            return Scheduler.Event.NEXT;
          }
        }
        
        
var BlockBreakMaxDurationReached;
var _BlockBreakKey_allKeys;
var BlockBreakMaxDuration;
var BlockBreakComponents;
function BlockBreakRoutineBegin(snapshot) {
          return async function () {
            TrialHandler.fromSnapshot(snapshot); // ensure that .thisN vals are up to date
            
            //--- Prepare to start Routine 'BlockBreak' ---
            t = 0;
            frameN = -1;
            continueRoutine = true; // until we're told otherwise
            // keep track of whether this Routine was forcibly ended
            routineForceEnded = false;
            BlockBreakClock.reset();
            routineTimer.reset();
            BlockBreakMaxDurationReached = false;
            // update component parameters for each repeat
            BlockBreakText.setText(breakText);
            BlockBreakKey.keys = undefined;
            BlockBreakKey.rt = undefined;
            _BlockBreakKey_allKeys = [];
            psychoJS.experiment.addData('BlockBreak.started', globalClock.getTime());
            BlockBreakMaxDuration = null
            // keep track of which components have finished
            BlockBreakComponents = [];
            BlockBreakComponents.push(BlockBreakText);
            BlockBreakComponents.push(BlockBreakFooter);
            BlockBreakComponents.push(BlockBreakKey);
            
            for (const thisComponent of BlockBreakComponents)
              if ('status' in thisComponent)
                thisComponent.status = PsychoJS.Status.NOT_STARTED;
            return Scheduler.Event.NEXT;
          }
        }
        
        
function BlockBreakRoutineEachFrame() {
          return async function () {
            //--- Loop for each frame of Routine 'BlockBreak' ---
            // get current time
            t = BlockBreakClock.getTime();
            frameN = frameN + 1;// number of completed frames (so 0 is the first frame)
            // update/draw components on each frame
            
            // *BlockBreakText* updates
            if (t >= 0.0 && BlockBreakText.status === PsychoJS.Status.NOT_STARTED) {
              // keep track of start time/frame for later
              BlockBreakText.tStart = t;  // (not accounting for frame time here)
              BlockBreakText.frameNStart = frameN;  // exact frame index
              
              BlockBreakText.setAutoDraw(true);
            }
            
            
            // if BlockBreakText is active this frame...
            if (BlockBreakText.status === PsychoJS.Status.STARTED) {
            }
            
            
            // *BlockBreakFooter* updates
            if (t >= 0.0 && BlockBreakFooter.status === PsychoJS.Status.NOT_STARTED) {
              // keep track of start time/frame for later
              BlockBreakFooter.tStart = t;  // (not accounting for frame time here)
              BlockBreakFooter.frameNStart = frameN;  // exact frame index
              
              BlockBreakFooter.setAutoDraw(true);
            }
            
            
            // if BlockBreakFooter is active this frame...
            if (BlockBreakFooter.status === PsychoJS.Status.STARTED) {
            }
            
            
            // *BlockBreakKey* updates
            if (t >= 0.0 && BlockBreakKey.status === PsychoJS.Status.NOT_STARTED) {
              // keep track of start time/frame for later
              BlockBreakKey.tStart = t;  // (not accounting for frame time here)
              BlockBreakKey.frameNStart = frameN;  // exact frame index
              
              // keyboard checking is just starting
              psychoJS.window.callOnFlip(function() { BlockBreakKey.clock.reset(); });  // t=0 on next screen flip
              psychoJS.window.callOnFlip(function() { BlockBreakKey.start(); }); // start on screen flip
              psychoJS.window.callOnFlip(function() { BlockBreakKey.clearEvents(); });
            }
            
            // if BlockBreakKey is active this frame...
            if (BlockBreakKey.status === PsychoJS.Status.STARTED) {
              let theseKeys = BlockBreakKey.getKeys({
                keyList: typeof 'space' === 'string' ? ['space'] : 'space', 
                waitRelease: false
              });
              _BlockBreakKey_allKeys = _BlockBreakKey_allKeys.concat(theseKeys);
              if (_BlockBreakKey_allKeys.length > 0) {
                BlockBreakKey.keys = _BlockBreakKey_allKeys[_BlockBreakKey_allKeys.length - 1].name;  // just the last key pressed
                BlockBreakKey.rt = _BlockBreakKey_allKeys[_BlockBreakKey_allKeys.length - 1].rt;
                BlockBreakKey.duration = _BlockBreakKey_allKeys[_BlockBreakKey_allKeys.length - 1].duration;
                // a response ends the routine
                continueRoutine = false;
              }
            }
            
            // check for quit (typically the Esc key)
            if (psychoJS.experiment.experimentEnded || psychoJS.eventManager.getKeys({keyList:['escape']}).length > 0) {
              return quitPsychoJS('The [Escape] key was pressed. Goodbye!', false);
            }
            
            // check if the Routine should terminate
            if (!continueRoutine) {  // a component has requested a forced-end of Routine
              routineForceEnded = true;
              return Scheduler.Event.NEXT;
            }
            
            continueRoutine = false;  // reverts to True if at least one component still running
            for (const thisComponent of BlockBreakComponents)
              if ('status' in thisComponent && thisComponent.status !== PsychoJS.Status.FINISHED) {
                continueRoutine = true;
                break;
              }
            
            // refresh the screen if continuing
            if (continueRoutine) {
              return Scheduler.Event.FLIP_REPEAT;
            } else {
              return Scheduler.Event.NEXT;
            }
          };
        }
        
        
function BlockBreakRoutineEnd(snapshot) {
          return async function () {
            //--- Ending Routine 'BlockBreak' ---
            for (const thisComponent of BlockBreakComponents) {
              if (typeof thisComponent.setAutoDraw === 'function') {
                thisComponent.setAutoDraw(false);
              }
            }
            psychoJS.experiment.addData('BlockBreak.stopped', globalClock.getTime());
            // update the trial handler
            if (currentLoop instanceof MultiStairHandler) {
              currentLoop.addResponse(BlockBreakKey.corr, level);
            }
            psychoJS.experiment.addData('BlockBreakKey.keys', BlockBreakKey.keys);
            if (typeof BlockBreakKey.keys !== 'undefined') {  // we had a response
                psychoJS.experiment.addData('BlockBreakKey.rt', BlockBreakKey.rt);
                psychoJS.experiment.addData('BlockBreakKey.duration', BlockBreakKey.duration);
                routineTimer.reset();
                }
            
            BlockBreakKey.stop();
            // the Routine "BlockBreak" was not non-slip safe, so reset the non-slip timer
            routineTimer.reset();
            
            // Routines running outside a loop should always advance the datafile row
            if (currentLoop === psychoJS.experiment) {
              psychoJS.experiment.nextEntry(snapshot);
            }
            return Scheduler.Event.NEXT;
          }
        }
        
        
var BetweenExperimentsMaxDurationReached;
var _BetweenExperimentsKey_allKeys;
var BetweenExperimentsMaxDuration;
var BetweenExperimentsComponents;
function BetweenExperimentsRoutineBegin(snapshot) {
          return async function () {
            TrialHandler.fromSnapshot(snapshot); // ensure that .thisN vals are up to date
            
            //--- Prepare to start Routine 'BetweenExperiments' ---
            t = 0;
            frameN = -1;
            continueRoutine = true; // until we're told otherwise
            // keep track of whether this Routine was forcibly ended
            routineForceEnded = false;
            BetweenExperimentsClock.reset();
            routineTimer.reset();
            BetweenExperimentsMaxDurationReached = false;
            // update component parameters for each repeat
            BetweenExperimentsKey.keys = undefined;
            BetweenExperimentsKey.rt = undefined;
            _BetweenExperimentsKey_allKeys = [];
            psychoJS.experiment.addData('BetweenExperiments.started', globalClock.getTime());
            BetweenExperimentsMaxDuration = null
            // keep track of which components have finished
            BetweenExperimentsComponents = [];
            BetweenExperimentsComponents.push(BetweenExperimentsText);
            BetweenExperimentsComponents.push(BetweenExperimentsFooter);
            BetweenExperimentsComponents.push(BetweenExperimentsKey);
            
            for (const thisComponent of BetweenExperimentsComponents)
              if ('status' in thisComponent)
                thisComponent.status = PsychoJS.Status.NOT_STARTED;
            return Scheduler.Event.NEXT;
          }
        }
        
        
function BetweenExperimentsRoutineEachFrame() {
          return async function () {
            //--- Loop for each frame of Routine 'BetweenExperiments' ---
            // get current time
            t = BetweenExperimentsClock.getTime();
            frameN = frameN + 1;// number of completed frames (so 0 is the first frame)
            // update/draw components on each frame
            
            // *BetweenExperimentsText* updates
            if (t >= 0.0 && BetweenExperimentsText.status === PsychoJS.Status.NOT_STARTED) {
              // keep track of start time/frame for later
              BetweenExperimentsText.tStart = t;  // (not accounting for frame time here)
              BetweenExperimentsText.frameNStart = frameN;  // exact frame index
              
              BetweenExperimentsText.setAutoDraw(true);
            }
            
            
            // if BetweenExperimentsText is active this frame...
            if (BetweenExperimentsText.status === PsychoJS.Status.STARTED) {
            }
            
            
            // *BetweenExperimentsFooter* updates
            if (t >= 60 && BetweenExperimentsFooter.status === PsychoJS.Status.NOT_STARTED) {
              // keep track of start time/frame for later
              BetweenExperimentsFooter.tStart = t;  // (not accounting for frame time here)
              BetweenExperimentsFooter.frameNStart = frameN;  // exact frame index
              
              BetweenExperimentsFooter.setAutoDraw(true);
            }
            
            
            // if BetweenExperimentsFooter is active this frame...
            if (BetweenExperimentsFooter.status === PsychoJS.Status.STARTED) {
            }
            
            
            // *BetweenExperimentsKey* updates
            if (t >= 60 && BetweenExperimentsKey.status === PsychoJS.Status.NOT_STARTED) {
              // keep track of start time/frame for later
              BetweenExperimentsKey.tStart = t;  // (not accounting for frame time here)
              BetweenExperimentsKey.frameNStart = frameN;  // exact frame index
              
              // keyboard checking is just starting
              psychoJS.window.callOnFlip(function() { BetweenExperimentsKey.clock.reset(); });  // t=0 on next screen flip
              psychoJS.window.callOnFlip(function() { BetweenExperimentsKey.start(); }); // start on screen flip
              psychoJS.window.callOnFlip(function() { BetweenExperimentsKey.clearEvents(); });
            }
            
            // if BetweenExperimentsKey is active this frame...
            if (BetweenExperimentsKey.status === PsychoJS.Status.STARTED) {
              let theseKeys = BetweenExperimentsKey.getKeys({
                keyList: typeof 'space' === 'string' ? ['space'] : 'space', 
                waitRelease: false
              });
              _BetweenExperimentsKey_allKeys = _BetweenExperimentsKey_allKeys.concat(theseKeys);
              if (_BetweenExperimentsKey_allKeys.length > 0) {
                BetweenExperimentsKey.keys = _BetweenExperimentsKey_allKeys[_BetweenExperimentsKey_allKeys.length - 1].name;  // just the last key pressed
                BetweenExperimentsKey.rt = _BetweenExperimentsKey_allKeys[_BetweenExperimentsKey_allKeys.length - 1].rt;
                BetweenExperimentsKey.duration = _BetweenExperimentsKey_allKeys[_BetweenExperimentsKey_allKeys.length - 1].duration;
                // a response ends the routine
                continueRoutine = false;
              }
            }
            
            // check for quit (typically the Esc key)
            if (psychoJS.experiment.experimentEnded || psychoJS.eventManager.getKeys({keyList:['escape']}).length > 0) {
              return quitPsychoJS('The [Escape] key was pressed. Goodbye!', false);
            }
            
            // check if the Routine should terminate
            if (!continueRoutine) {  // a component has requested a forced-end of Routine
              routineForceEnded = true;
              return Scheduler.Event.NEXT;
            }
            
            continueRoutine = false;  // reverts to True if at least one component still running
            for (const thisComponent of BetweenExperimentsComponents)
              if ('status' in thisComponent && thisComponent.status !== PsychoJS.Status.FINISHED) {
                continueRoutine = true;
                break;
              }
            
            // refresh the screen if continuing
            if (continueRoutine) {
              return Scheduler.Event.FLIP_REPEAT;
            } else {
              return Scheduler.Event.NEXT;
            }
          };
        }
        
        
function BetweenExperimentsRoutineEnd(snapshot) {
          return async function () {
            //--- Ending Routine 'BetweenExperiments' ---
            for (const thisComponent of BetweenExperimentsComponents) {
              if (typeof thisComponent.setAutoDraw === 'function') {
                thisComponent.setAutoDraw(false);
              }
            }
            psychoJS.experiment.addData('BetweenExperiments.stopped', globalClock.getTime());
            // update the trial handler
            if (currentLoop instanceof MultiStairHandler) {
              currentLoop.addResponse(BetweenExperimentsKey.corr, level);
            }
            psychoJS.experiment.addData('BetweenExperimentsKey.keys', BetweenExperimentsKey.keys);
            if (typeof BetweenExperimentsKey.keys !== 'undefined') {  // we had a response
                psychoJS.experiment.addData('BetweenExperimentsKey.rt', BetweenExperimentsKey.rt);
                psychoJS.experiment.addData('BetweenExperimentsKey.duration', BetweenExperimentsKey.duration);
                routineTimer.reset();
                }
            
            BetweenExperimentsKey.stop();
            // the Routine "BetweenExperiments" was not non-slip safe, so reset the non-slip timer
            routineTimer.reset();
            
            // Routines running outside a loop should always advance the datafile row
            if (currentLoop === psychoJS.experiment) {
              psychoJS.experiment.nextEntry(snapshot);
            }
            return Scheduler.Event.NEXT;
          }
        }
        
        
var AuditoryVolumeCheckMaxDurationReached;
var _AuditoryVolumeCheckKey_allKeys;
var AuditoryVolumeCheckMaxDuration;
var AuditoryVolumeCheckComponents;
function AuditoryVolumeCheckRoutineBegin(snapshot) {
          return async function () {
            TrialHandler.fromSnapshot(snapshot); // ensure that .thisN vals are up to date
            
            //--- Prepare to start Routine 'AuditoryVolumeCheck' ---
            t = 0;
            frameN = -1;
            continueRoutine = true; // until we're told otherwise
            // keep track of whether this Routine was forcibly ended
            routineForceEnded = false;
            AuditoryVolumeCheckClock.reset();
            routineTimer.reset();
            AuditoryVolumeCheckMaxDurationReached = false;
            // update component parameters for each repeat
            VolumeCheckTone.isFinished = false;
            VolumeCheckTone.setVolume(0.2);
            AuditoryVolumeCheckKey.keys = undefined;
            AuditoryVolumeCheckKey.rt = undefined;
            _AuditoryVolumeCheckKey_allKeys = [];
            psychoJS.experiment.addData('AuditoryVolumeCheck.started', globalClock.getTime());
            AuditoryVolumeCheckMaxDuration = null
            // keep track of which components have finished
            AuditoryVolumeCheckComponents = [];
            AuditoryVolumeCheckComponents.push(AuditoryVolumeCheckText);
            AuditoryVolumeCheckComponents.push(AuditoryVolumeCheckFooter);
            AuditoryVolumeCheckComponents.push(VolumeCheckTone);
            AuditoryVolumeCheckComponents.push(AuditoryVolumeCheckKey);
            
            for (const thisComponent of AuditoryVolumeCheckComponents)
              if ('status' in thisComponent)
                thisComponent.status = PsychoJS.Status.NOT_STARTED;
            return Scheduler.Event.NEXT;
          }
        }
        
        
function AuditoryVolumeCheckRoutineEachFrame() {
          return async function () {
            //--- Loop for each frame of Routine 'AuditoryVolumeCheck' ---
            // get current time
            t = AuditoryVolumeCheckClock.getTime();
            frameN = frameN + 1;// number of completed frames (so 0 is the first frame)
            // update/draw components on each frame
            
            // *AuditoryVolumeCheckText* updates
            if (t >= 0.0 && AuditoryVolumeCheckText.status === PsychoJS.Status.NOT_STARTED) {
              // keep track of start time/frame for later
              AuditoryVolumeCheckText.tStart = t;  // (not accounting for frame time here)
              AuditoryVolumeCheckText.frameNStart = frameN;  // exact frame index
              
              AuditoryVolumeCheckText.setAutoDraw(true);
            }
            
            
            // if AuditoryVolumeCheckText is active this frame...
            if (AuditoryVolumeCheckText.status === PsychoJS.Status.STARTED) {
            }
            
            
            // *AuditoryVolumeCheckFooter* updates
            if (t >= 0.0 && AuditoryVolumeCheckFooter.status === PsychoJS.Status.NOT_STARTED) {
              // keep track of start time/frame for later
              AuditoryVolumeCheckFooter.tStart = t;  // (not accounting for frame time here)
              AuditoryVolumeCheckFooter.frameNStart = frameN;  // exact frame index
              
              AuditoryVolumeCheckFooter.setAutoDraw(true);
            }
            
            
            // if AuditoryVolumeCheckFooter is active this frame...
            if (AuditoryVolumeCheckFooter.status === PsychoJS.Status.STARTED) {
            }
            
            if (VolumeCheckTone.status === STARTED) {
                VolumeCheckTone.isPlaying = true;
                if (t >= (VolumeCheckTone.getDuration() + VolumeCheckTone.tStart)) {
                    VolumeCheckTone.isFinished = true;
                }
            }
            // start/stop VolumeCheckTone
            if (t >= 0.5 && VolumeCheckTone.status === PsychoJS.Status.NOT_STARTED) {
              // keep track of start time/frame for later
              VolumeCheckTone.tStart = t;  // (not accounting for frame time here)
              VolumeCheckTone.frameNStart = frameN;  // exact frame index
              
              psychoJS.window.callOnFlip(function(){ VolumeCheckTone.play(); });  // screen flip
              VolumeCheckTone.status = PsychoJS.Status.STARTED;
            }
            if (VolumeCheckTone.status === PsychoJS.Status.STARTED && Boolean(false) || VolumeCheckTone.isFinished) {
              // keep track of stop time/frame for later
              VolumeCheckTone.tStop = t;  // not accounting for scr refresh
              VolumeCheckTone.frameNStop = frameN;  // exact frame index
              // update status
              VolumeCheckTone.status = PsychoJS.Status.FINISHED;
              // stop playback
              VolumeCheckTone.stop();
            }
            
            // *AuditoryVolumeCheckKey* updates
            if (t >= 0.8 && AuditoryVolumeCheckKey.status === PsychoJS.Status.NOT_STARTED) {
              // keep track of start time/frame for later
              AuditoryVolumeCheckKey.tStart = t;  // (not accounting for frame time here)
              AuditoryVolumeCheckKey.frameNStart = frameN;  // exact frame index
              
              // keyboard checking is just starting
              psychoJS.window.callOnFlip(function() { AuditoryVolumeCheckKey.clock.reset(); });  // t=0 on next screen flip
              psychoJS.window.callOnFlip(function() { AuditoryVolumeCheckKey.start(); }); // start on screen flip
              psychoJS.window.callOnFlip(function() { AuditoryVolumeCheckKey.clearEvents(); });
            }
            
            // if AuditoryVolumeCheckKey is active this frame...
            if (AuditoryVolumeCheckKey.status === PsychoJS.Status.STARTED) {
              let theseKeys = AuditoryVolumeCheckKey.getKeys({
                keyList: typeof 'space' === 'string' ? ['space'] : 'space', 
                waitRelease: false
              });
              _AuditoryVolumeCheckKey_allKeys = _AuditoryVolumeCheckKey_allKeys.concat(theseKeys);
              if (_AuditoryVolumeCheckKey_allKeys.length > 0) {
                AuditoryVolumeCheckKey.keys = _AuditoryVolumeCheckKey_allKeys[_AuditoryVolumeCheckKey_allKeys.length - 1].name;  // just the last key pressed
                AuditoryVolumeCheckKey.rt = _AuditoryVolumeCheckKey_allKeys[_AuditoryVolumeCheckKey_allKeys.length - 1].rt;
                AuditoryVolumeCheckKey.duration = _AuditoryVolumeCheckKey_allKeys[_AuditoryVolumeCheckKey_allKeys.length - 1].duration;
                // a response ends the routine
                continueRoutine = false;
              }
            }
            
            // check for quit (typically the Esc key)
            if (psychoJS.experiment.experimentEnded || psychoJS.eventManager.getKeys({keyList:['escape']}).length > 0) {
              return quitPsychoJS('The [Escape] key was pressed. Goodbye!', false);
            }
            
            // check if the Routine should terminate
            if (!continueRoutine) {  // a component has requested a forced-end of Routine
              routineForceEnded = true;
              return Scheduler.Event.NEXT;
            }
            
            continueRoutine = false;  // reverts to True if at least one component still running
            for (const thisComponent of AuditoryVolumeCheckComponents)
              if ('status' in thisComponent && thisComponent.status !== PsychoJS.Status.FINISHED) {
                continueRoutine = true;
                break;
              }
            
            // refresh the screen if continuing
            if (continueRoutine) {
              return Scheduler.Event.FLIP_REPEAT;
            } else {
              return Scheduler.Event.NEXT;
            }
          };
        }
        
        
function AuditoryVolumeCheckRoutineEnd(snapshot) {
          return async function () {
            //--- Ending Routine 'AuditoryVolumeCheck' ---
            for (const thisComponent of AuditoryVolumeCheckComponents) {
              if (typeof thisComponent.setAutoDraw === 'function') {
                thisComponent.setAutoDraw(false);
              }
            }
            psychoJS.experiment.addData('AuditoryVolumeCheck.stopped', globalClock.getTime());
            VolumeCheckTone.stop();  // ensure sound has stopped at end of Routine
            // update the trial handler
            if (currentLoop instanceof MultiStairHandler) {
              currentLoop.addResponse(AuditoryVolumeCheckKey.corr, level);
            }
            psychoJS.experiment.addData('AuditoryVolumeCheckKey.keys', AuditoryVolumeCheckKey.keys);
            if (typeof AuditoryVolumeCheckKey.keys !== 'undefined') {  // we had a response
                psychoJS.experiment.addData('AuditoryVolumeCheckKey.rt', AuditoryVolumeCheckKey.rt);
                psychoJS.experiment.addData('AuditoryVolumeCheckKey.duration', AuditoryVolumeCheckKey.duration);
                routineTimer.reset();
                }
            
            AuditoryVolumeCheckKey.stop();
            // the Routine "AuditoryVolumeCheck" was not non-slip safe, so reset the non-slip timer
            routineTimer.reset();
            
            // Routines running outside a loop should always advance the datafile row
            if (currentLoop === psychoJS.experiment) {
              psychoJS.experiment.nextEntry(snapshot);
            }
            return Scheduler.Event.NEXT;
          }
        }
        
        
var AuditoryStudyInstructionsMaxDurationReached;
var _AuditoryStudyInstructionsKey_allKeys;
var AuditoryStudyInstructionsMaxDuration;
var AuditoryStudyInstructionsComponents;
function AuditoryStudyInstructionsRoutineBegin(snapshot) {
          return async function () {
            TrialHandler.fromSnapshot(snapshot); // ensure that .thisN vals are up to date
            
            //--- Prepare to start Routine 'AuditoryStudyInstructions' ---
            t = 0;
            frameN = -1;
            continueRoutine = true; // until we're told otherwise
            // keep track of whether this Routine was forcibly ended
            routineForceEnded = false;
            AuditoryStudyInstructionsClock.reset();
            routineTimer.reset();
            AuditoryStudyInstructionsMaxDurationReached = false;
            // update component parameters for each repeat
            AuditoryStudyInstructionsKey.keys = undefined;
            AuditoryStudyInstructionsKey.rt = undefined;
            _AuditoryStudyInstructionsKey_allKeys = [];
            psychoJS.experiment.addData('AuditoryStudyInstructions.started', globalClock.getTime());
            AuditoryStudyInstructionsMaxDuration = null
            // keep track of which components have finished
            AuditoryStudyInstructionsComponents = [];
            AuditoryStudyInstructionsComponents.push(AuditoryStudyInstructionsText);
            AuditoryStudyInstructionsComponents.push(AuditoryStudyInstructionsFooter);
            AuditoryStudyInstructionsComponents.push(AuditoryStudyInstructionsKey);
            
            for (const thisComponent of AuditoryStudyInstructionsComponents)
              if ('status' in thisComponent)
                thisComponent.status = PsychoJS.Status.NOT_STARTED;
            return Scheduler.Event.NEXT;
          }
        }
        
        
function AuditoryStudyInstructionsRoutineEachFrame() {
          return async function () {
            //--- Loop for each frame of Routine 'AuditoryStudyInstructions' ---
            // get current time
            t = AuditoryStudyInstructionsClock.getTime();
            frameN = frameN + 1;// number of completed frames (so 0 is the first frame)
            // update/draw components on each frame
            
            // *AuditoryStudyInstructionsText* updates
            if (t >= 0.0 && AuditoryStudyInstructionsText.status === PsychoJS.Status.NOT_STARTED) {
              // keep track of start time/frame for later
              AuditoryStudyInstructionsText.tStart = t;  // (not accounting for frame time here)
              AuditoryStudyInstructionsText.frameNStart = frameN;  // exact frame index
              
              AuditoryStudyInstructionsText.setAutoDraw(true);
            }
            
            
            // if AuditoryStudyInstructionsText is active this frame...
            if (AuditoryStudyInstructionsText.status === PsychoJS.Status.STARTED) {
            }
            
            
            // *AuditoryStudyInstructionsFooter* updates
            if (t >= 0.0 && AuditoryStudyInstructionsFooter.status === PsychoJS.Status.NOT_STARTED) {
              // keep track of start time/frame for later
              AuditoryStudyInstructionsFooter.tStart = t;  // (not accounting for frame time here)
              AuditoryStudyInstructionsFooter.frameNStart = frameN;  // exact frame index
              
              AuditoryStudyInstructionsFooter.setAutoDraw(true);
            }
            
            
            // if AuditoryStudyInstructionsFooter is active this frame...
            if (AuditoryStudyInstructionsFooter.status === PsychoJS.Status.STARTED) {
            }
            
            
            // *AuditoryStudyInstructionsKey* updates
            if (t >= 0.0 && AuditoryStudyInstructionsKey.status === PsychoJS.Status.NOT_STARTED) {
              // keep track of start time/frame for later
              AuditoryStudyInstructionsKey.tStart = t;  // (not accounting for frame time here)
              AuditoryStudyInstructionsKey.frameNStart = frameN;  // exact frame index
              
              // keyboard checking is just starting
              psychoJS.window.callOnFlip(function() { AuditoryStudyInstructionsKey.clock.reset(); });  // t=0 on next screen flip
              psychoJS.window.callOnFlip(function() { AuditoryStudyInstructionsKey.start(); }); // start on screen flip
              psychoJS.window.callOnFlip(function() { AuditoryStudyInstructionsKey.clearEvents(); });
            }
            
            // if AuditoryStudyInstructionsKey is active this frame...
            if (AuditoryStudyInstructionsKey.status === PsychoJS.Status.STARTED) {
              let theseKeys = AuditoryStudyInstructionsKey.getKeys({
                keyList: typeof 'space' === 'string' ? ['space'] : 'space', 
                waitRelease: false
              });
              _AuditoryStudyInstructionsKey_allKeys = _AuditoryStudyInstructionsKey_allKeys.concat(theseKeys);
              if (_AuditoryStudyInstructionsKey_allKeys.length > 0) {
                AuditoryStudyInstructionsKey.keys = _AuditoryStudyInstructionsKey_allKeys[_AuditoryStudyInstructionsKey_allKeys.length - 1].name;  // just the last key pressed
                AuditoryStudyInstructionsKey.rt = _AuditoryStudyInstructionsKey_allKeys[_AuditoryStudyInstructionsKey_allKeys.length - 1].rt;
                AuditoryStudyInstructionsKey.duration = _AuditoryStudyInstructionsKey_allKeys[_AuditoryStudyInstructionsKey_allKeys.length - 1].duration;
                // a response ends the routine
                continueRoutine = false;
              }
            }
            
            // check for quit (typically the Esc key)
            if (psychoJS.experiment.experimentEnded || psychoJS.eventManager.getKeys({keyList:['escape']}).length > 0) {
              return quitPsychoJS('The [Escape] key was pressed. Goodbye!', false);
            }
            
            // check if the Routine should terminate
            if (!continueRoutine) {  // a component has requested a forced-end of Routine
              routineForceEnded = true;
              return Scheduler.Event.NEXT;
            }
            
            continueRoutine = false;  // reverts to True if at least one component still running
            for (const thisComponent of AuditoryStudyInstructionsComponents)
              if ('status' in thisComponent && thisComponent.status !== PsychoJS.Status.FINISHED) {
                continueRoutine = true;
                break;
              }
            
            // refresh the screen if continuing
            if (continueRoutine) {
              return Scheduler.Event.FLIP_REPEAT;
            } else {
              return Scheduler.Event.NEXT;
            }
          };
        }
        
        
function AuditoryStudyInstructionsRoutineEnd(snapshot) {
          return async function () {
            //--- Ending Routine 'AuditoryStudyInstructions' ---
            for (const thisComponent of AuditoryStudyInstructionsComponents) {
              if (typeof thisComponent.setAutoDraw === 'function') {
                thisComponent.setAutoDraw(false);
              }
            }
            psychoJS.experiment.addData('AuditoryStudyInstructions.stopped', globalClock.getTime());
            // update the trial handler
            if (currentLoop instanceof MultiStairHandler) {
              currentLoop.addResponse(AuditoryStudyInstructionsKey.corr, level);
            }
            psychoJS.experiment.addData('AuditoryStudyInstructionsKey.keys', AuditoryStudyInstructionsKey.keys);
            if (typeof AuditoryStudyInstructionsKey.keys !== 'undefined') {  // we had a response
                psychoJS.experiment.addData('AuditoryStudyInstructionsKey.rt', AuditoryStudyInstructionsKey.rt);
                psychoJS.experiment.addData('AuditoryStudyInstructionsKey.duration', AuditoryStudyInstructionsKey.duration);
                routineTimer.reset();
                }
            
            AuditoryStudyInstructionsKey.stop();
            // the Routine "AuditoryStudyInstructions" was not non-slip safe, so reset the non-slip timer
            routineTimer.reset();
            
            // Routines running outside a loop should always advance the datafile row
            if (currentLoop === psychoJS.experiment) {
              psychoJS.experiment.nextEntry(snapshot);
            }
            return Scheduler.Event.NEXT;
          }
        }
        
        
var AuditoryStudyPracticeTrialMaxDurationReached;
var _audStudyPracticeResp_allKeys;
var AuditoryStudyPracticeTrialMaxDuration;
var AuditoryStudyPracticeTrialComponents;
function AuditoryStudyPracticeTrialRoutineBegin(snapshot) {
          return async function () {
            TrialHandler.fromSnapshot(snapshot); // ensure that .thisN vals are up to date
            
            //--- Prepare to start Routine 'AuditoryStudyPracticeTrial' ---
            t = 0;
            frameN = -1;
            continueRoutine = true; // until we're told otherwise
            // keep track of whether this Routine was forcibly ended
            routineForceEnded = false;
            AuditoryStudyPracticeTrialClock.reset();
            routineTimer.reset();
            AuditoryStudyPracticeTrialMaxDurationReached = false;
            // update component parameters for each repeat
            AuditoryStudyPracticeTrialCue.isFinished = false;
            AuditoryStudyPracticeTrialCue.setVolume(0.2);
            AuditoryStudyPracticeTrialTarget.isFinished = false;
            AuditoryStudyPracticeTrialTarget.setValue(AudioFile);
            AuditoryStudyPracticeTrialTarget.setVolume(1.0);
            audStudyPracticeResp.keys = undefined;
            audStudyPracticeResp.rt = undefined;
            _audStudyPracticeResp_allKeys = [];
            psychoJS.experiment.addData('AuditoryStudyPracticeTrial.started', globalClock.getTime());
            AuditoryStudyPracticeTrialMaxDuration = null
            // keep track of which components have finished
            AuditoryStudyPracticeTrialComponents = [];
            AuditoryStudyPracticeTrialComponents.push(AuditoryStudyPracticeTrialFix);
            AuditoryStudyPracticeTrialComponents.push(AuditoryStudyPracticeTrialHint);
            AuditoryStudyPracticeTrialComponents.push(AuditoryStudyPracticeTrialCue);
            AuditoryStudyPracticeTrialComponents.push(AuditoryStudyPracticeTrialTarget);
            AuditoryStudyPracticeTrialComponents.push(audStudyPracticeResp);
            
            for (const thisComponent of AuditoryStudyPracticeTrialComponents)
              if ('status' in thisComponent)
                thisComponent.status = PsychoJS.Status.NOT_STARTED;
            return Scheduler.Event.NEXT;
          }
        }
        
        
function AuditoryStudyPracticeTrialRoutineEachFrame() {
          return async function () {
            //--- Loop for each frame of Routine 'AuditoryStudyPracticeTrial' ---
            // get current time
            t = AuditoryStudyPracticeTrialClock.getTime();
            frameN = frameN + 1;// number of completed frames (so 0 is the first frame)
            // update/draw components on each frame
            // Run 'Each Frame' code from AuditoryStudyPracticeTrialWaitCode
            if (audStudyPracticeResp.keys && AuditoryStudyPracticeTrialTarget.status === PsychoJS.Status.FINISHED) {
              continueRoutine = false;
            }
            
            // *AuditoryStudyPracticeTrialFix* updates
            if (t >= 0 && AuditoryStudyPracticeTrialFix.status === PsychoJS.Status.NOT_STARTED) {
              // keep track of start time/frame for later
              AuditoryStudyPracticeTrialFix.tStart = t;  // (not accounting for frame time here)
              AuditoryStudyPracticeTrialFix.frameNStart = frameN;  // exact frame index
              
              AuditoryStudyPracticeTrialFix.setAutoDraw(true);
            }
            
            
            // if AuditoryStudyPracticeTrialFix is active this frame...
            if (AuditoryStudyPracticeTrialFix.status === PsychoJS.Status.STARTED) {
            }
            
            frameRemains = 0 + 6 - psychoJS.window.monitorFramePeriod * 0.75;// most of one frame period left
            if (AuditoryStudyPracticeTrialFix.status === PsychoJS.Status.STARTED && t >= frameRemains) {
              // keep track of stop time/frame for later
              AuditoryStudyPracticeTrialFix.tStop = t;  // not accounting for scr refresh
              AuditoryStudyPracticeTrialFix.frameNStop = frameN;  // exact frame index
              // update status
              AuditoryStudyPracticeTrialFix.status = PsychoJS.Status.FINISHED;
              AuditoryStudyPracticeTrialFix.setAutoDraw(false);
            }
            
            
            // *AuditoryStudyPracticeTrialHint* updates
            if (t >= 0 && AuditoryStudyPracticeTrialHint.status === PsychoJS.Status.NOT_STARTED) {
              // keep track of start time/frame for later
              AuditoryStudyPracticeTrialHint.tStart = t;  // (not accounting for frame time here)
              AuditoryStudyPracticeTrialHint.frameNStart = frameN;  // exact frame index
              
              AuditoryStudyPracticeTrialHint.setAutoDraw(true);
            }
            
            
            // if AuditoryStudyPracticeTrialHint is active this frame...
            if (AuditoryStudyPracticeTrialHint.status === PsychoJS.Status.STARTED) {
            }
            
            frameRemains = 0 + 6 - psychoJS.window.monitorFramePeriod * 0.75;// most of one frame period left
            if (AuditoryStudyPracticeTrialHint.status === PsychoJS.Status.STARTED && t >= frameRemains) {
              // keep track of stop time/frame for later
              AuditoryStudyPracticeTrialHint.tStop = t;  // not accounting for scr refresh
              AuditoryStudyPracticeTrialHint.frameNStop = frameN;  // exact frame index
              // update status
              AuditoryStudyPracticeTrialHint.status = PsychoJS.Status.FINISHED;
              AuditoryStudyPracticeTrialHint.setAutoDraw(false);
            }
            
            if (AuditoryStudyPracticeTrialCue.status === STARTED) {
                AuditoryStudyPracticeTrialCue.isPlaying = true;
                if (t >= (AuditoryStudyPracticeTrialCue.getDuration() + AuditoryStudyPracticeTrialCue.tStart)) {
                    AuditoryStudyPracticeTrialCue.isFinished = true;
                }
            }
            // start/stop AuditoryStudyPracticeTrialCue
            if (t >= 0.5 && AuditoryStudyPracticeTrialCue.status === PsychoJS.Status.NOT_STARTED) {
              // keep track of start time/frame for later
              AuditoryStudyPracticeTrialCue.tStart = t;  // (not accounting for frame time here)
              AuditoryStudyPracticeTrialCue.frameNStart = frameN;  // exact frame index
              
              psychoJS.window.callOnFlip(function(){ AuditoryStudyPracticeTrialCue.play(); });  // screen flip
              AuditoryStudyPracticeTrialCue.status = PsychoJS.Status.STARTED;
            }
            if (AuditoryStudyPracticeTrialCue.status === PsychoJS.Status.STARTED && Boolean(false) || AuditoryStudyPracticeTrialCue.isFinished) {
              // keep track of stop time/frame for later
              AuditoryStudyPracticeTrialCue.tStop = t;  // not accounting for scr refresh
              AuditoryStudyPracticeTrialCue.frameNStop = frameN;  // exact frame index
              // update status
              AuditoryStudyPracticeTrialCue.status = PsychoJS.Status.FINISHED;
              // stop playback
              AuditoryStudyPracticeTrialCue.stop();
            }
            if (AuditoryStudyPracticeTrialTarget.status === STARTED) {
                AuditoryStudyPracticeTrialTarget.isPlaying = true;
                if (t >= (AuditoryStudyPracticeTrialTarget.getDuration() + AuditoryStudyPracticeTrialTarget.tStart)) {
                    AuditoryStudyPracticeTrialTarget.isFinished = true;
                }
            }
            // start/stop AuditoryStudyPracticeTrialTarget
            if (t >= 1.0 && AuditoryStudyPracticeTrialTarget.status === PsychoJS.Status.NOT_STARTED) {
              // keep track of start time/frame for later
              AuditoryStudyPracticeTrialTarget.tStart = t;  // (not accounting for frame time here)
              AuditoryStudyPracticeTrialTarget.frameNStart = frameN;  // exact frame index
              
              psychoJS.window.callOnFlip(function(){ AuditoryStudyPracticeTrialTarget.play(); });  // screen flip
              AuditoryStudyPracticeTrialTarget.status = PsychoJS.Status.STARTED;
            }
            if (AuditoryStudyPracticeTrialTarget.status === PsychoJS.Status.STARTED && Boolean(false) || AuditoryStudyPracticeTrialTarget.isFinished) {
              // keep track of stop time/frame for later
              AuditoryStudyPracticeTrialTarget.tStop = t;  // not accounting for scr refresh
              AuditoryStudyPracticeTrialTarget.frameNStop = frameN;  // exact frame index
              // update status
              AuditoryStudyPracticeTrialTarget.status = PsychoJS.Status.FINISHED;
              // stop playback
              AuditoryStudyPracticeTrialTarget.stop();
            }
            
            // *audStudyPracticeResp* updates
            if (t >= 1.0 && audStudyPracticeResp.status === PsychoJS.Status.NOT_STARTED) {
              // keep track of start time/frame for later
              audStudyPracticeResp.tStart = t;  // (not accounting for frame time here)
              audStudyPracticeResp.frameNStart = frameN;  // exact frame index
              
              // keyboard checking is just starting
              psychoJS.window.callOnFlip(function() { audStudyPracticeResp.clock.reset(); });  // t=0 on next screen flip
              psychoJS.window.callOnFlip(function() { audStudyPracticeResp.start(); }); // start on screen flip
              psychoJS.window.callOnFlip(function() { audStudyPracticeResp.clearEvents(); });
            }
            frameRemains = 1.0 + 5 - psychoJS.window.monitorFramePeriod * 0.75;// most of one frame period left
            if (audStudyPracticeResp.status === PsychoJS.Status.STARTED && t >= frameRemains) {
              // keep track of stop time/frame for later
              audStudyPracticeResp.tStop = t;  // not accounting for scr refresh
              audStudyPracticeResp.frameNStop = frameN;  // exact frame index
              // update status
              audStudyPracticeResp.status = PsychoJS.Status.FINISHED;
              frameRemains = 1.0 + 5 - psychoJS.window.monitorFramePeriod * 0.75;// most of one frame period left
              if (audStudyPracticeResp.status === PsychoJS.Status.STARTED && t >= frameRemains) {
                // keep track of stop time/frame for later
                audStudyPracticeResp.tStop = t;  // not accounting for scr refresh
                audStudyPracticeResp.frameNStop = frameN;  // exact frame index
                // update status
                audStudyPracticeResp.status = PsychoJS.Status.FINISHED;
                audStudyPracticeResp.status = PsychoJS.Status.FINISHED;
                  }
                
              }
              
              // if audStudyPracticeResp is active this frame...
              if (audStudyPracticeResp.status === PsychoJS.Status.STARTED) {
                let theseKeys = audStudyPracticeResp.getKeys({
                  keyList: typeof ['f','j'] === 'string' ? [['f','j']] : ['f','j'], 
                  waitRelease: false
                });
                _audStudyPracticeResp_allKeys = _audStudyPracticeResp_allKeys.concat(theseKeys);
                if (_audStudyPracticeResp_allKeys.length > 0) {
                  audStudyPracticeResp.keys = _audStudyPracticeResp_allKeys[_audStudyPracticeResp_allKeys.length - 1].name;  // just the last key pressed
                  audStudyPracticeResp.rt = _audStudyPracticeResp_allKeys[_audStudyPracticeResp_allKeys.length - 1].rt;
                  audStudyPracticeResp.duration = _audStudyPracticeResp_allKeys[_audStudyPracticeResp_allKeys.length - 1].duration;
                  // was this correct?
                  if (audStudyPracticeResp.keys == CorrectAns) {
                      audStudyPracticeResp.corr = 1;
                  } else {
                      audStudyPracticeResp.corr = 0;
                  }
                }
              }
              
              // check for quit (typically the Esc key)
              if (psychoJS.experiment.experimentEnded || psychoJS.eventManager.getKeys({keyList:['escape']}).length > 0) {
                return quitPsychoJS('The [Escape] key was pressed. Goodbye!', false);
              }
              
              // check if the Routine should terminate
              if (!continueRoutine) {  // a component has requested a forced-end of Routine
                routineForceEnded = true;
                return Scheduler.Event.NEXT;
              }
              
              continueRoutine = false;  // reverts to True if at least one component still running
              for (const thisComponent of AuditoryStudyPracticeTrialComponents)
                if ('status' in thisComponent && thisComponent.status !== PsychoJS.Status.FINISHED) {
                  continueRoutine = true;
                  break;
                }
              
              // refresh the screen if continuing
              if (continueRoutine) {
                return Scheduler.Event.FLIP_REPEAT;
              } else {
                return Scheduler.Event.NEXT;
              }
            };
          }
          
          
function AuditoryStudyPracticeTrialRoutineEnd(snapshot) {
            return async function () {
              //--- Ending Routine 'AuditoryStudyPracticeTrial' ---
              for (const thisComponent of AuditoryStudyPracticeTrialComponents) {
                if (typeof thisComponent.setAutoDraw === 'function') {
                  thisComponent.setAutoDraw(false);
                }
              }
              psychoJS.experiment.addData('AuditoryStudyPracticeTrial.stopped', globalClock.getTime());
              AuditoryStudyPracticeTrialCue.stop();  // ensure sound has stopped at end of Routine
              AuditoryStudyPracticeTrialTarget.stop();  // ensure sound has stopped at end of Routine
              // was no response the correct answer?!
              if (audStudyPracticeResp.keys === undefined) {
                if (['None','none',undefined].includes(CorrectAns)) {
                   audStudyPracticeResp.corr = 1;  // correct non-response
                } else {
                   audStudyPracticeResp.corr = 0;  // failed to respond (incorrectly)
                }
              }
              // store data for current loop
              // update the trial handler
              if (currentLoop instanceof MultiStairHandler) {
                currentLoop.addResponse(audStudyPracticeResp.corr, level);
              }
              psychoJS.experiment.addData('audStudyPracticeResp.keys', audStudyPracticeResp.keys);
              psychoJS.experiment.addData('audStudyPracticeResp.corr', audStudyPracticeResp.corr);
              if (typeof audStudyPracticeResp.keys !== 'undefined') {  // we had a response
                  psychoJS.experiment.addData('audStudyPracticeResp.rt', audStudyPracticeResp.rt);
                  psychoJS.experiment.addData('audStudyPracticeResp.duration', audStudyPracticeResp.duration);
                  }
              
              audStudyPracticeResp.stop();
              // the Routine "AuditoryStudyPracticeTrial" was not non-slip safe, so reset the non-slip timer
              routineTimer.reset();
              
              // Routines running outside a loop should always advance the datafile row
              if (currentLoop === psychoJS.experiment) {
                psychoJS.experiment.nextEntry(snapshot);
              }
              return Scheduler.Event.NEXT;
            }
          }
          
          
var AuditoryStudyPracticeFeedbackMaxDurationReached;
var AuditoryStudyPracticeFeedbackMaxDuration;
var AuditoryStudyPracticeFeedbackComponents;
function AuditoryStudyPracticeFeedbackRoutineBegin(snapshot) {
            return async function () {
              TrialHandler.fromSnapshot(snapshot); // ensure that .thisN vals are up to date
              
              //--- Prepare to start Routine 'AuditoryStudyPracticeFeedback' ---
              t = 0;
              frameN = -1;
              continueRoutine = true; // until we're told otherwise
              // keep track of whether this Routine was forcibly ended
              routineForceEnded = false;
              AuditoryStudyPracticeFeedbackClock.reset(routineTimer.getTime());
              routineTimer.add(0.800000);
              AuditoryStudyPracticeFeedbackMaxDurationReached = false;
              // update component parameters for each repeat
              if (audStudyPracticeResp.corr) {
        practiceScore += 1;
      }
      if (audStudyPracticeResp.keys === undefined) {
                feedbackText = '未作答';
                feedbackColor = 'red';
              } else if (audStudyPracticeResp.corr) {
                feedbackText = '正确';
                feedbackColor = 'green';
              } else {
                feedbackText = '错误';
                feedbackColor = 'red';
              }
              AuditoryStudyPracticeFeedbackText.setColor(new util.Color(feedbackColor));
              AuditoryStudyPracticeFeedbackText.setText(feedbackText);
              psychoJS.experiment.addData('AuditoryStudyPracticeFeedback.started', globalClock.getTime());
              AuditoryStudyPracticeFeedbackMaxDuration = null
              // keep track of which components have finished
              AuditoryStudyPracticeFeedbackComponents = [];
              AuditoryStudyPracticeFeedbackComponents.push(AuditoryStudyPracticeFeedbackText);
              
              for (const thisComponent of AuditoryStudyPracticeFeedbackComponents)
                if ('status' in thisComponent)
                  thisComponent.status = PsychoJS.Status.NOT_STARTED;
              return Scheduler.Event.NEXT;
            }
          }
          
          
function AuditoryStudyPracticeFeedbackRoutineEachFrame() {
            return async function () {
              //--- Loop for each frame of Routine 'AuditoryStudyPracticeFeedback' ---
              // get current time
              t = AuditoryStudyPracticeFeedbackClock.getTime();
              frameN = frameN + 1;// number of completed frames (so 0 is the first frame)
              // update/draw components on each frame
              
              // *AuditoryStudyPracticeFeedbackText* updates
              if (t >= 0.0 && AuditoryStudyPracticeFeedbackText.status === PsychoJS.Status.NOT_STARTED) {
                // keep track of start time/frame for later
                AuditoryStudyPracticeFeedbackText.tStart = t;  // (not accounting for frame time here)
                AuditoryStudyPracticeFeedbackText.frameNStart = frameN;  // exact frame index
                
                AuditoryStudyPracticeFeedbackText.setAutoDraw(true);
              }
              
              
              // if AuditoryStudyPracticeFeedbackText is active this frame...
              if (AuditoryStudyPracticeFeedbackText.status === PsychoJS.Status.STARTED) {
              }
              
              frameRemains = 0.0 + 0.8 - psychoJS.window.monitorFramePeriod * 0.75;// most of one frame period left
              if (AuditoryStudyPracticeFeedbackText.status === PsychoJS.Status.STARTED && t >= frameRemains) {
                // keep track of stop time/frame for later
                AuditoryStudyPracticeFeedbackText.tStop = t;  // not accounting for scr refresh
                AuditoryStudyPracticeFeedbackText.frameNStop = frameN;  // exact frame index
                // update status
                AuditoryStudyPracticeFeedbackText.status = PsychoJS.Status.FINISHED;
                AuditoryStudyPracticeFeedbackText.setAutoDraw(false);
              }
              
              // check for quit (typically the Esc key)
              if (psychoJS.experiment.experimentEnded || psychoJS.eventManager.getKeys({keyList:['escape']}).length > 0) {
                return quitPsychoJS('The [Escape] key was pressed. Goodbye!', false);
              }
              
              // check if the Routine should terminate
              if (!continueRoutine) {  // a component has requested a forced-end of Routine
                routineForceEnded = true;
                return Scheduler.Event.NEXT;
              }
              
              continueRoutine = false;  // reverts to True if at least one component still running
              for (const thisComponent of AuditoryStudyPracticeFeedbackComponents)
                if ('status' in thisComponent && thisComponent.status !== PsychoJS.Status.FINISHED) {
                  continueRoutine = true;
                  break;
                }
              
              // refresh the screen if continuing
              if (continueRoutine && routineTimer.getTime() > 0) {
                return Scheduler.Event.FLIP_REPEAT;
              } else {
                return Scheduler.Event.NEXT;
              }
            };
          }
          
          
function AuditoryStudyPracticeFeedbackRoutineEnd(snapshot) {
            return async function () {
              //--- Ending Routine 'AuditoryStudyPracticeFeedback' ---
              for (const thisComponent of AuditoryStudyPracticeFeedbackComponents) {
                if (typeof thisComponent.setAutoDraw === 'function') {
                  thisComponent.setAutoDraw(false);
                }
              }
              psychoJS.experiment.addData('AuditoryStudyPracticeFeedback.stopped', globalClock.getTime());
              if (routineForceEnded) {
                  routineTimer.reset();} else if (AuditoryStudyPracticeFeedbackMaxDurationReached) {
                  AuditoryStudyPracticeFeedbackClock.add(AuditoryStudyPracticeFeedbackMaxDuration);
              } else {
                  AuditoryStudyPracticeFeedbackClock.add(0.800000);
              }
              // Routines running outside a loop should always advance the datafile row
              if (currentLoop === psychoJS.experiment) {
                psychoJS.experiment.nextEntry(snapshot);
              }
              return Scheduler.Event.NEXT;
            }
          }
          
          
var AuditoryStudyPracticeEndMaxDurationReached;
var _AuditoryStudyPracticeEndKey_allKeys;
var AuditoryStudyPracticeEndMaxDuration;
var AuditoryStudyPracticeEndComponents;
function AuditoryStudyPracticeEndRoutineBegin(snapshot) {
            return async function () {
              TrialHandler.fromSnapshot(snapshot); // ensure that .thisN vals are up to date
              
              //--- Prepare to start Routine 'AuditoryStudyPracticeEnd' ---
              t = 0;
              frameN = -1;
              continueRoutine = true; // until we're told otherwise
              // keep track of whether this Routine was forcibly ended
              routineForceEnded = false;
              AuditoryStudyPracticeEndClock.reset();
              routineTimer.reset();
              AuditoryStudyPracticeEndMaxDurationReached = false;
              // update component parameters for each repeat
      prepareCriterionPracticeResult();
              AuditoryStudyPracticeEndText.setText(practiceEndText);
      AuditoryStudyPracticeEndFooter.setText(practiceEndFooter);
      AuditoryStudyPracticeEndKey.keys = undefined;
              AuditoryStudyPracticeEndKey.rt = undefined;
              _AuditoryStudyPracticeEndKey_allKeys = [];
              psychoJS.experiment.addData('AuditoryStudyPracticeEnd.started', globalClock.getTime());
              AuditoryStudyPracticeEndMaxDuration = null
              // keep track of which components have finished
              AuditoryStudyPracticeEndComponents = [];
              AuditoryStudyPracticeEndComponents.push(AuditoryStudyPracticeEndText);
              AuditoryStudyPracticeEndComponents.push(AuditoryStudyPracticeEndFooter);
              AuditoryStudyPracticeEndComponents.push(AuditoryStudyPracticeEndKey);
              
              for (const thisComponent of AuditoryStudyPracticeEndComponents)
                if ('status' in thisComponent)
                  thisComponent.status = PsychoJS.Status.NOT_STARTED;
              return Scheduler.Event.NEXT;
            }
          }
          
          
function AuditoryStudyPracticeEndRoutineEachFrame() {
            return async function () {
              //--- Loop for each frame of Routine 'AuditoryStudyPracticeEnd' ---
              // get current time
              t = AuditoryStudyPracticeEndClock.getTime();
              frameN = frameN + 1;// number of completed frames (so 0 is the first frame)
              // update/draw components on each frame
              
              // *AuditoryStudyPracticeEndText* updates
              if (t >= 0.0 && AuditoryStudyPracticeEndText.status === PsychoJS.Status.NOT_STARTED) {
                // keep track of start time/frame for later
                AuditoryStudyPracticeEndText.tStart = t;  // (not accounting for frame time here)
                AuditoryStudyPracticeEndText.frameNStart = frameN;  // exact frame index
                
                AuditoryStudyPracticeEndText.setAutoDraw(true);
              }
              
              
              // if AuditoryStudyPracticeEndText is active this frame...
              if (AuditoryStudyPracticeEndText.status === PsychoJS.Status.STARTED) {
              }
              
              
              // *AuditoryStudyPracticeEndFooter* updates
              if (t >= 0.0 && AuditoryStudyPracticeEndFooter.status === PsychoJS.Status.NOT_STARTED) {
                // keep track of start time/frame for later
                AuditoryStudyPracticeEndFooter.tStart = t;  // (not accounting for frame time here)
                AuditoryStudyPracticeEndFooter.frameNStart = frameN;  // exact frame index
                
                AuditoryStudyPracticeEndFooter.setAutoDraw(true);
              }
              
              
              // if AuditoryStudyPracticeEndFooter is active this frame...
              if (AuditoryStudyPracticeEndFooter.status === PsychoJS.Status.STARTED) {
              }
              
              
              // *AuditoryStudyPracticeEndKey* updates
              if (t >= 0.0 && AuditoryStudyPracticeEndKey.status === PsychoJS.Status.NOT_STARTED) {
                // keep track of start time/frame for later
                AuditoryStudyPracticeEndKey.tStart = t;  // (not accounting for frame time here)
                AuditoryStudyPracticeEndKey.frameNStart = frameN;  // exact frame index
                
                // keyboard checking is just starting
                psychoJS.window.callOnFlip(function() { AuditoryStudyPracticeEndKey.clock.reset(); });  // t=0 on next screen flip
                psychoJS.window.callOnFlip(function() { AuditoryStudyPracticeEndKey.start(); }); // start on screen flip
                psychoJS.window.callOnFlip(function() { AuditoryStudyPracticeEndKey.clearEvents(); });
              }
              
              // if AuditoryStudyPracticeEndKey is active this frame...
              if (AuditoryStudyPracticeEndKey.status === PsychoJS.Status.STARTED) {
                let theseKeys = AuditoryStudyPracticeEndKey.getKeys({
                  keyList: typeof 'space' === 'string' ? ['space'] : 'space', 
                  waitRelease: false
                });
                _AuditoryStudyPracticeEndKey_allKeys = _AuditoryStudyPracticeEndKey_allKeys.concat(theseKeys);
                if (_AuditoryStudyPracticeEndKey_allKeys.length > 0) {
                  AuditoryStudyPracticeEndKey.keys = _AuditoryStudyPracticeEndKey_allKeys[_AuditoryStudyPracticeEndKey_allKeys.length - 1].name;  // just the last key pressed
                  AuditoryStudyPracticeEndKey.rt = _AuditoryStudyPracticeEndKey_allKeys[_AuditoryStudyPracticeEndKey_allKeys.length - 1].rt;
                  AuditoryStudyPracticeEndKey.duration = _AuditoryStudyPracticeEndKey_allKeys[_AuditoryStudyPracticeEndKey_allKeys.length - 1].duration;
                  // a response ends the routine
                  continueRoutine = false;
                }
              }
              
              // check for quit (typically the Esc key)
              if (psychoJS.experiment.experimentEnded || psychoJS.eventManager.getKeys({keyList:['escape']}).length > 0) {
                return quitPsychoJS('The [Escape] key was pressed. Goodbye!', false);
              }
              
              // check if the Routine should terminate
              if (!continueRoutine) {  // a component has requested a forced-end of Routine
                routineForceEnded = true;
                return Scheduler.Event.NEXT;
              }
              
              continueRoutine = false;  // reverts to True if at least one component still running
              for (const thisComponent of AuditoryStudyPracticeEndComponents)
                if ('status' in thisComponent && thisComponent.status !== PsychoJS.Status.FINISHED) {
                  continueRoutine = true;
                  break;
                }
              
              // refresh the screen if continuing
              if (continueRoutine) {
                return Scheduler.Event.FLIP_REPEAT;
              } else {
                return Scheduler.Event.NEXT;
              }
            };
          }
          
          
function AuditoryStudyPracticeEndRoutineEnd(snapshot) {
            return async function () {
              //--- Ending Routine 'AuditoryStudyPracticeEnd' ---
              for (const thisComponent of AuditoryStudyPracticeEndComponents) {
                if (typeof thisComponent.setAutoDraw === 'function') {
                  thisComponent.setAutoDraw(false);
                }
              }
              psychoJS.experiment.addData('AuditoryStudyPracticeEnd.stopped', globalClock.getTime());
              // update the trial handler
              if (currentLoop instanceof MultiStairHandler) {
                currentLoop.addResponse(AuditoryStudyPracticeEndKey.corr, level);
              }
              psychoJS.experiment.addData('AuditoryStudyPracticeEndKey.keys', AuditoryStudyPracticeEndKey.keys);
              if (typeof AuditoryStudyPracticeEndKey.keys !== 'undefined') {  // we had a response
                  psychoJS.experiment.addData('AuditoryStudyPracticeEndKey.rt', AuditoryStudyPracticeEndKey.rt);
                  psychoJS.experiment.addData('AuditoryStudyPracticeEndKey.duration', AuditoryStudyPracticeEndKey.duration);
                  routineTimer.reset();
                  }
              
              AuditoryStudyPracticeEndKey.stop();
              // the Routine "AuditoryStudyPracticeEnd" was not non-slip safe, so reset the non-slip timer
              routineTimer.reset();
              
              // Routines running outside a loop should always advance the datafile row
              if (currentLoop === psychoJS.experiment) {
                psychoJS.experiment.nextEntry(snapshot);
              }
              return Scheduler.Event.NEXT;
            }
          }
          
          
var AuditoryStudyTrialMaxDurationReached;
var _audStudyResp_allKeys;
var AuditoryStudyTrialMaxDuration;
var AuditoryStudyTrialComponents;
function AuditoryStudyTrialRoutineBegin(snapshot) {
            return async function () {
              TrialHandler.fromSnapshot(snapshot); // ensure that .thisN vals are up to date
              
              //--- Prepare to start Routine 'AuditoryStudyTrial' ---
              t = 0;
              frameN = -1;
              continueRoutine = true; // until we're told otherwise
              // keep track of whether this Routine was forcibly ended
              routineForceEnded = false;
              AuditoryStudyTrialClock.reset();
              routineTimer.reset();
              AuditoryStudyTrialMaxDurationReached = false;
              // update component parameters for each repeat
              AuditoryStudyTrialCue.isFinished = false;
              AuditoryStudyTrialCue.setVolume(0.2);
              AuditoryStudyTrialTarget.isFinished = false;
              AuditoryStudyTrialTarget.setValue(AudioFile);
              AuditoryStudyTrialTarget.setVolume(1.0);
              audStudyResp.keys = undefined;
              audStudyResp.rt = undefined;
              _audStudyResp_allKeys = [];
              psychoJS.experiment.addData('AuditoryStudyTrial.started', globalClock.getTime());
              AuditoryStudyTrialMaxDuration = null
              // keep track of which components have finished
              AuditoryStudyTrialComponents = [];
              AuditoryStudyTrialComponents.push(AuditoryStudyTrialFix);
              AuditoryStudyTrialComponents.push(AuditoryStudyTrialHint);
              AuditoryStudyTrialComponents.push(AuditoryStudyTrialCue);
              AuditoryStudyTrialComponents.push(AuditoryStudyTrialTarget);
              AuditoryStudyTrialComponents.push(audStudyResp);
              
              for (const thisComponent of AuditoryStudyTrialComponents)
                if ('status' in thisComponent)
                  thisComponent.status = PsychoJS.Status.NOT_STARTED;
              return Scheduler.Event.NEXT;
            }
          }
          
          
function AuditoryStudyTrialRoutineEachFrame() {
            return async function () {
              //--- Loop for each frame of Routine 'AuditoryStudyTrial' ---
              // get current time
              t = AuditoryStudyTrialClock.getTime();
              frameN = frameN + 1;// number of completed frames (so 0 is the first frame)
              // update/draw components on each frame
              // Run 'Each Frame' code from AuditoryStudyTrialWaitCode
              if (audStudyResp.keys && AuditoryStudyTrialTarget.status === PsychoJS.Status.FINISHED) {
                continueRoutine = false;
              }
              
              // *AuditoryStudyTrialFix* updates
              if (t >= 0 && AuditoryStudyTrialFix.status === PsychoJS.Status.NOT_STARTED) {
                // keep track of start time/frame for later
                AuditoryStudyTrialFix.tStart = t;  // (not accounting for frame time here)
                AuditoryStudyTrialFix.frameNStart = frameN;  // exact frame index
                
                AuditoryStudyTrialFix.setAutoDraw(true);
              }
              
              
              // if AuditoryStudyTrialFix is active this frame...
              if (AuditoryStudyTrialFix.status === PsychoJS.Status.STARTED) {
              }
              
              frameRemains = 0 + 6 - psychoJS.window.monitorFramePeriod * 0.75;// most of one frame period left
              if (AuditoryStudyTrialFix.status === PsychoJS.Status.STARTED && t >= frameRemains) {
                // keep track of stop time/frame for later
                AuditoryStudyTrialFix.tStop = t;  // not accounting for scr refresh
                AuditoryStudyTrialFix.frameNStop = frameN;  // exact frame index
                // update status
                AuditoryStudyTrialFix.status = PsychoJS.Status.FINISHED;
                AuditoryStudyTrialFix.setAutoDraw(false);
              }
              
              
              // *AuditoryStudyTrialHint* updates
              if (t >= 0 && AuditoryStudyTrialHint.status === PsychoJS.Status.NOT_STARTED) {
                // keep track of start time/frame for later
                AuditoryStudyTrialHint.tStart = t;  // (not accounting for frame time here)
                AuditoryStudyTrialHint.frameNStart = frameN;  // exact frame index
                
                AuditoryStudyTrialHint.setAutoDraw(true);
              }
              
              
              // if AuditoryStudyTrialHint is active this frame...
              if (AuditoryStudyTrialHint.status === PsychoJS.Status.STARTED) {
              }
              
              frameRemains = 0 + 6 - psychoJS.window.monitorFramePeriod * 0.75;// most of one frame period left
              if (AuditoryStudyTrialHint.status === PsychoJS.Status.STARTED && t >= frameRemains) {
                // keep track of stop time/frame for later
                AuditoryStudyTrialHint.tStop = t;  // not accounting for scr refresh
                AuditoryStudyTrialHint.frameNStop = frameN;  // exact frame index
                // update status
                AuditoryStudyTrialHint.status = PsychoJS.Status.FINISHED;
                AuditoryStudyTrialHint.setAutoDraw(false);
              }
              
              if (AuditoryStudyTrialCue.status === STARTED) {
                  AuditoryStudyTrialCue.isPlaying = true;
                  if (t >= (AuditoryStudyTrialCue.getDuration() + AuditoryStudyTrialCue.tStart)) {
                      AuditoryStudyTrialCue.isFinished = true;
                  }
              }
              // start/stop AuditoryStudyTrialCue
              if (t >= 0.5 && AuditoryStudyTrialCue.status === PsychoJS.Status.NOT_STARTED) {
                // keep track of start time/frame for later
                AuditoryStudyTrialCue.tStart = t;  // (not accounting for frame time here)
                AuditoryStudyTrialCue.frameNStart = frameN;  // exact frame index
                
                psychoJS.window.callOnFlip(function(){ AuditoryStudyTrialCue.play(); });  // screen flip
                AuditoryStudyTrialCue.status = PsychoJS.Status.STARTED;
              }
              if (AuditoryStudyTrialCue.status === PsychoJS.Status.STARTED && Boolean(false) || AuditoryStudyTrialCue.isFinished) {
                // keep track of stop time/frame for later
                AuditoryStudyTrialCue.tStop = t;  // not accounting for scr refresh
                AuditoryStudyTrialCue.frameNStop = frameN;  // exact frame index
                // update status
                AuditoryStudyTrialCue.status = PsychoJS.Status.FINISHED;
                // stop playback
                AuditoryStudyTrialCue.stop();
              }
              if (AuditoryStudyTrialTarget.status === STARTED) {
                  AuditoryStudyTrialTarget.isPlaying = true;
                  if (t >= (AuditoryStudyTrialTarget.getDuration() + AuditoryStudyTrialTarget.tStart)) {
                      AuditoryStudyTrialTarget.isFinished = true;
                  }
              }
              // start/stop AuditoryStudyTrialTarget
              if (t >= 1.0 && AuditoryStudyTrialTarget.status === PsychoJS.Status.NOT_STARTED) {
                // keep track of start time/frame for later
                AuditoryStudyTrialTarget.tStart = t;  // (not accounting for frame time here)
                AuditoryStudyTrialTarget.frameNStart = frameN;  // exact frame index
                
                psychoJS.window.callOnFlip(function(){ AuditoryStudyTrialTarget.play(); });  // screen flip
                AuditoryStudyTrialTarget.status = PsychoJS.Status.STARTED;
              }
              if (AuditoryStudyTrialTarget.status === PsychoJS.Status.STARTED && Boolean(false) || AuditoryStudyTrialTarget.isFinished) {
                // keep track of stop time/frame for later
                AuditoryStudyTrialTarget.tStop = t;  // not accounting for scr refresh
                AuditoryStudyTrialTarget.frameNStop = frameN;  // exact frame index
                // update status
                AuditoryStudyTrialTarget.status = PsychoJS.Status.FINISHED;
                // stop playback
                AuditoryStudyTrialTarget.stop();
              }
              
              // *audStudyResp* updates
              if (t >= 1.0 && audStudyResp.status === PsychoJS.Status.NOT_STARTED) {
                // keep track of start time/frame for later
                audStudyResp.tStart = t;  // (not accounting for frame time here)
                audStudyResp.frameNStart = frameN;  // exact frame index
                
                // keyboard checking is just starting
                psychoJS.window.callOnFlip(function() { audStudyResp.clock.reset(); });  // t=0 on next screen flip
                psychoJS.window.callOnFlip(function() { audStudyResp.start(); }); // start on screen flip
                psychoJS.window.callOnFlip(function() { audStudyResp.clearEvents(); });
              }
              frameRemains = 1.0 + 5 - psychoJS.window.monitorFramePeriod * 0.75;// most of one frame period left
              if (audStudyResp.status === PsychoJS.Status.STARTED && t >= frameRemains) {
                // keep track of stop time/frame for later
                audStudyResp.tStop = t;  // not accounting for scr refresh
                audStudyResp.frameNStop = frameN;  // exact frame index
                // update status
                audStudyResp.status = PsychoJS.Status.FINISHED;
                frameRemains = 1.0 + 5 - psychoJS.window.monitorFramePeriod * 0.75;// most of one frame period left
                if (audStudyResp.status === PsychoJS.Status.STARTED && t >= frameRemains) {
                  // keep track of stop time/frame for later
                  audStudyResp.tStop = t;  // not accounting for scr refresh
                  audStudyResp.frameNStop = frameN;  // exact frame index
                  // update status
                  audStudyResp.status = PsychoJS.Status.FINISHED;
                  audStudyResp.status = PsychoJS.Status.FINISHED;
                    }
                  
                }
                
                // if audStudyResp is active this frame...
                if (audStudyResp.status === PsychoJS.Status.STARTED) {
                  let theseKeys = audStudyResp.getKeys({
                    keyList: typeof ['f','j'] === 'string' ? [['f','j']] : ['f','j'], 
                    waitRelease: false
                  });
                  _audStudyResp_allKeys = _audStudyResp_allKeys.concat(theseKeys);
                  if (_audStudyResp_allKeys.length > 0) {
                    audStudyResp.keys = _audStudyResp_allKeys[_audStudyResp_allKeys.length - 1].name;  // just the last key pressed
                    audStudyResp.rt = _audStudyResp_allKeys[_audStudyResp_allKeys.length - 1].rt;
                    audStudyResp.duration = _audStudyResp_allKeys[_audStudyResp_allKeys.length - 1].duration;
                    // was this correct?
                    if (audStudyResp.keys == CorrectAns) {
                        audStudyResp.corr = 1;
                    } else {
                        audStudyResp.corr = 0;
                    }
                  }
                }
                
                // check for quit (typically the Esc key)
                if (psychoJS.experiment.experimentEnded || psychoJS.eventManager.getKeys({keyList:['escape']}).length > 0) {
                  return quitPsychoJS('The [Escape] key was pressed. Goodbye!', false);
                }
                
                // check if the Routine should terminate
                if (!continueRoutine) {  // a component has requested a forced-end of Routine
                  routineForceEnded = true;
                  return Scheduler.Event.NEXT;
                }
                
                continueRoutine = false;  // reverts to True if at least one component still running
                for (const thisComponent of AuditoryStudyTrialComponents)
                  if ('status' in thisComponent && thisComponent.status !== PsychoJS.Status.FINISHED) {
                    continueRoutine = true;
                    break;
                  }
                
                // refresh the screen if continuing
                if (continueRoutine) {
                  return Scheduler.Event.FLIP_REPEAT;
                } else {
                  return Scheduler.Event.NEXT;
                }
              };
            }
            
            
function AuditoryStudyTrialRoutineEnd(snapshot) {
              return async function () {
                //--- Ending Routine 'AuditoryStudyTrial' ---
                for (const thisComponent of AuditoryStudyTrialComponents) {
                  if (typeof thisComponent.setAutoDraw === 'function') {
                    thisComponent.setAutoDraw(false);
                  }
                }
                psychoJS.experiment.addData('AuditoryStudyTrial.stopped', globalClock.getTime());
                AuditoryStudyTrialCue.stop();  // ensure sound has stopped at end of Routine
                AuditoryStudyTrialTarget.stop();  // ensure sound has stopped at end of Routine
                // was no response the correct answer?!
                if (audStudyResp.keys === undefined) {
                  if (['None','none',undefined].includes(CorrectAns)) {
                     audStudyResp.corr = 1;  // correct non-response
                  } else {
                     audStudyResp.corr = 0;  // failed to respond (incorrectly)
                  }
                }
                // store data for current loop
                // update the trial handler
                if (currentLoop instanceof MultiStairHandler) {
                  currentLoop.addResponse(audStudyResp.corr, level);
                }
                psychoJS.experiment.addData('audStudyResp.keys', audStudyResp.keys);
                psychoJS.experiment.addData('audStudyResp.corr', audStudyResp.corr);
                if (typeof audStudyResp.keys !== 'undefined') {  // we had a response
                    psychoJS.experiment.addData('audStudyResp.rt', audStudyResp.rt);
                    psychoJS.experiment.addData('audStudyResp.duration', audStudyResp.duration);
                    }
                
                audStudyResp.stop();
                // the Routine "AuditoryStudyTrial" was not non-slip safe, so reset the non-slip timer
                routineTimer.reset();
                
                // Routines running outside a loop should always advance the datafile row
                if (currentLoop === psychoJS.experiment) {
                  psychoJS.experiment.nextEntry(snapshot);
                }
                return Scheduler.Event.NEXT;
              }
            }
            
            
var AuditoryStudyMidBreakMaxDurationReached;
var _AuditoryStudyMidBreakKey_allKeys;
var AuditoryStudyMidBreakMaxDuration;
var AuditoryStudyMidBreakComponents;
function AuditoryStudyMidBreakRoutineBegin(snapshot) {
              return async function () {
                TrialHandler.fromSnapshot(snapshot); // ensure that .thisN vals are up to date
                
                //--- Prepare to start Routine 'AuditoryStudyMidBreak' ---
                t = 0;
                frameN = -1;
                continueRoutine = true; // until we're told otherwise
                // keep track of whether this Routine was forcibly ended
                routineForceEnded = false;
                AuditoryStudyMidBreakClock.reset();
                routineTimer.reset();
                AuditoryStudyMidBreakMaxDurationReached = false;
                // update component parameters for each repeat
                AuditoryStudyMidBreakKey.keys = undefined;
                AuditoryStudyMidBreakKey.rt = undefined;
                _AuditoryStudyMidBreakKey_allKeys = [];
                psychoJS.experiment.addData('AuditoryStudyMidBreak.started', globalClock.getTime());
                AuditoryStudyMidBreakMaxDuration = null
                // keep track of which components have finished
                AuditoryStudyMidBreakComponents = [];
                AuditoryStudyMidBreakComponents.push(AuditoryStudyMidBreakText);
                AuditoryStudyMidBreakComponents.push(AuditoryStudyMidBreakFooter);
                AuditoryStudyMidBreakComponents.push(AuditoryStudyMidBreakKey);
                
                for (const thisComponent of AuditoryStudyMidBreakComponents)
                  if ('status' in thisComponent)
                    thisComponent.status = PsychoJS.Status.NOT_STARTED;
                return Scheduler.Event.NEXT;
              }
            }
            
            
function AuditoryStudyMidBreakRoutineEachFrame() {
              return async function () {
                //--- Loop for each frame of Routine 'AuditoryStudyMidBreak' ---
                // get current time
                t = AuditoryStudyMidBreakClock.getTime();
                frameN = frameN + 1;// number of completed frames (so 0 is the first frame)
                // update/draw components on each frame
                
                // *AuditoryStudyMidBreakText* updates
                if (t >= 0.0 && AuditoryStudyMidBreakText.status === PsychoJS.Status.NOT_STARTED) {
                  // keep track of start time/frame for later
                  AuditoryStudyMidBreakText.tStart = t;  // (not accounting for frame time here)
                  AuditoryStudyMidBreakText.frameNStart = frameN;  // exact frame index
                  
                  AuditoryStudyMidBreakText.setAutoDraw(true);
                }
                
                
                // if AuditoryStudyMidBreakText is active this frame...
                if (AuditoryStudyMidBreakText.status === PsychoJS.Status.STARTED) {
                }
                
                
                // *AuditoryStudyMidBreakFooter* updates
                if (t >= 0.0 && AuditoryStudyMidBreakFooter.status === PsychoJS.Status.NOT_STARTED) {
                  // keep track of start time/frame for later
                  AuditoryStudyMidBreakFooter.tStart = t;  // (not accounting for frame time here)
                  AuditoryStudyMidBreakFooter.frameNStart = frameN;  // exact frame index
                  
                  AuditoryStudyMidBreakFooter.setAutoDraw(true);
                }
                
                
                // if AuditoryStudyMidBreakFooter is active this frame...
                if (AuditoryStudyMidBreakFooter.status === PsychoJS.Status.STARTED) {
                }
                
                
                // *AuditoryStudyMidBreakKey* updates
                if (t >= 0.0 && AuditoryStudyMidBreakKey.status === PsychoJS.Status.NOT_STARTED) {
                  // keep track of start time/frame for later
                  AuditoryStudyMidBreakKey.tStart = t;  // (not accounting for frame time here)
                  AuditoryStudyMidBreakKey.frameNStart = frameN;  // exact frame index
                  
                  // keyboard checking is just starting
                  psychoJS.window.callOnFlip(function() { AuditoryStudyMidBreakKey.clock.reset(); });  // t=0 on next screen flip
                  psychoJS.window.callOnFlip(function() { AuditoryStudyMidBreakKey.start(); }); // start on screen flip
                  psychoJS.window.callOnFlip(function() { AuditoryStudyMidBreakKey.clearEvents(); });
                }
                
                // if AuditoryStudyMidBreakKey is active this frame...
                if (AuditoryStudyMidBreakKey.status === PsychoJS.Status.STARTED) {
                  let theseKeys = AuditoryStudyMidBreakKey.getKeys({
                    keyList: typeof 'space' === 'string' ? ['space'] : 'space', 
                    waitRelease: false
                  });
                  _AuditoryStudyMidBreakKey_allKeys = _AuditoryStudyMidBreakKey_allKeys.concat(theseKeys);
                  if (_AuditoryStudyMidBreakKey_allKeys.length > 0) {
                    AuditoryStudyMidBreakKey.keys = _AuditoryStudyMidBreakKey_allKeys[_AuditoryStudyMidBreakKey_allKeys.length - 1].name;  // just the last key pressed
                    AuditoryStudyMidBreakKey.rt = _AuditoryStudyMidBreakKey_allKeys[_AuditoryStudyMidBreakKey_allKeys.length - 1].rt;
                    AuditoryStudyMidBreakKey.duration = _AuditoryStudyMidBreakKey_allKeys[_AuditoryStudyMidBreakKey_allKeys.length - 1].duration;
                    // a response ends the routine
                    continueRoutine = false;
                  }
                }
                
                // check for quit (typically the Esc key)
                if (psychoJS.experiment.experimentEnded || psychoJS.eventManager.getKeys({keyList:['escape']}).length > 0) {
                  return quitPsychoJS('The [Escape] key was pressed. Goodbye!', false);
                }
                
                // check if the Routine should terminate
                if (!continueRoutine) {  // a component has requested a forced-end of Routine
                  routineForceEnded = true;
                  return Scheduler.Event.NEXT;
                }
                
                continueRoutine = false;  // reverts to True if at least one component still running
                for (const thisComponent of AuditoryStudyMidBreakComponents)
                  if ('status' in thisComponent && thisComponent.status !== PsychoJS.Status.FINISHED) {
                    continueRoutine = true;
                    break;
                  }
                
                // refresh the screen if continuing
                if (continueRoutine) {
                  return Scheduler.Event.FLIP_REPEAT;
                } else {
                  return Scheduler.Event.NEXT;
                }
              };
            }
            
            
function AuditoryStudyMidBreakRoutineEnd(snapshot) {
              return async function () {
                //--- Ending Routine 'AuditoryStudyMidBreak' ---
                for (const thisComponent of AuditoryStudyMidBreakComponents) {
                  if (typeof thisComponent.setAutoDraw === 'function') {
                    thisComponent.setAutoDraw(false);
                  }
                }
                psychoJS.experiment.addData('AuditoryStudyMidBreak.stopped', globalClock.getTime());
                // update the trial handler
                if (currentLoop instanceof MultiStairHandler) {
                  currentLoop.addResponse(AuditoryStudyMidBreakKey.corr, level);
                }
                psychoJS.experiment.addData('AuditoryStudyMidBreakKey.keys', AuditoryStudyMidBreakKey.keys);
                if (typeof AuditoryStudyMidBreakKey.keys !== 'undefined') {  // we had a response
                    psychoJS.experiment.addData('AuditoryStudyMidBreakKey.rt', AuditoryStudyMidBreakKey.rt);
                    psychoJS.experiment.addData('AuditoryStudyMidBreakKey.duration', AuditoryStudyMidBreakKey.duration);
                    routineTimer.reset();
                    }
                
                AuditoryStudyMidBreakKey.stop();
                // the Routine "AuditoryStudyMidBreak" was not non-slip safe, so reset the non-slip timer
                routineTimer.reset();
                
                // Routines running outside a loop should always advance the datafile row
                if (currentLoop === psychoJS.experiment) {
                  psychoJS.experiment.nextEntry(snapshot);
                }
                return Scheduler.Event.NEXT;
              }
            }
            
            
var AuditoryPreTestBreakMaxDurationReached;
var _AuditoryPreTestBreakKey_allKeys;
var AuditoryPreTestBreakMaxDuration;
var AuditoryPreTestBreakComponents;
function AuditoryPreTestBreakRoutineBegin(snapshot) {
              return async function () {
                TrialHandler.fromSnapshot(snapshot); // ensure that .thisN vals are up to date
                
                //--- Prepare to start Routine 'AuditoryPreTestBreak' ---
                t = 0;
                frameN = -1;
                continueRoutine = true; // until we're told otherwise
                // keep track of whether this Routine was forcibly ended
                routineForceEnded = false;
                AuditoryPreTestBreakClock.reset();
                routineTimer.reset();
                AuditoryPreTestBreakMaxDurationReached = false;
                // update component parameters for each repeat
                AuditoryPreTestBreakKey.keys = undefined;
                AuditoryPreTestBreakKey.rt = undefined;
                _AuditoryPreTestBreakKey_allKeys = [];
                psychoJS.experiment.addData('AuditoryPreTestBreak.started', globalClock.getTime());
                AuditoryPreTestBreakMaxDuration = null
                // keep track of which components have finished
                AuditoryPreTestBreakComponents = [];
                AuditoryPreTestBreakComponents.push(AuditoryPreTestBreakText);
                AuditoryPreTestBreakComponents.push(AuditoryPreTestBreakFooter);
                AuditoryPreTestBreakComponents.push(AuditoryPreTestBreakKey);
                
                for (const thisComponent of AuditoryPreTestBreakComponents)
                  if ('status' in thisComponent)
                    thisComponent.status = PsychoJS.Status.NOT_STARTED;
                return Scheduler.Event.NEXT;
              }
            }
            
            
function AuditoryPreTestBreakRoutineEachFrame() {
              return async function () {
                //--- Loop for each frame of Routine 'AuditoryPreTestBreak' ---
                // get current time
                t = AuditoryPreTestBreakClock.getTime();
                frameN = frameN + 1;// number of completed frames (so 0 is the first frame)
                // update/draw components on each frame
                
                // *AuditoryPreTestBreakText* updates
                if (t >= 0.0 && AuditoryPreTestBreakText.status === PsychoJS.Status.NOT_STARTED) {
                  // keep track of start time/frame for later
                  AuditoryPreTestBreakText.tStart = t;  // (not accounting for frame time here)
                  AuditoryPreTestBreakText.frameNStart = frameN;  // exact frame index
                  
                  AuditoryPreTestBreakText.setAutoDraw(true);
                }
                
                
                // if AuditoryPreTestBreakText is active this frame...
                if (AuditoryPreTestBreakText.status === PsychoJS.Status.STARTED) {
                }
                
                
                // *AuditoryPreTestBreakFooter* updates
                if (t >= 0.0 && AuditoryPreTestBreakFooter.status === PsychoJS.Status.NOT_STARTED) {
                  // keep track of start time/frame for later
                  AuditoryPreTestBreakFooter.tStart = t;  // (not accounting for frame time here)
                  AuditoryPreTestBreakFooter.frameNStart = frameN;  // exact frame index
                  
                  AuditoryPreTestBreakFooter.setAutoDraw(true);
                }
                
                
                // if AuditoryPreTestBreakFooter is active this frame...
                if (AuditoryPreTestBreakFooter.status === PsychoJS.Status.STARTED) {
                }
                
                
                // *AuditoryPreTestBreakKey* updates
                if (t >= 0.0 && AuditoryPreTestBreakKey.status === PsychoJS.Status.NOT_STARTED) {
                  // keep track of start time/frame for later
                  AuditoryPreTestBreakKey.tStart = t;  // (not accounting for frame time here)
                  AuditoryPreTestBreakKey.frameNStart = frameN;  // exact frame index
                  
                  // keyboard checking is just starting
                  psychoJS.window.callOnFlip(function() { AuditoryPreTestBreakKey.clock.reset(); });  // t=0 on next screen flip
                  psychoJS.window.callOnFlip(function() { AuditoryPreTestBreakKey.start(); }); // start on screen flip
                  psychoJS.window.callOnFlip(function() { AuditoryPreTestBreakKey.clearEvents(); });
                }
                
                // if AuditoryPreTestBreakKey is active this frame...
                if (AuditoryPreTestBreakKey.status === PsychoJS.Status.STARTED) {
                  let theseKeys = AuditoryPreTestBreakKey.getKeys({
                    keyList: typeof 'space' === 'string' ? ['space'] : 'space', 
                    waitRelease: false
                  });
                  _AuditoryPreTestBreakKey_allKeys = _AuditoryPreTestBreakKey_allKeys.concat(theseKeys);
                  if (_AuditoryPreTestBreakKey_allKeys.length > 0) {
                    AuditoryPreTestBreakKey.keys = _AuditoryPreTestBreakKey_allKeys[_AuditoryPreTestBreakKey_allKeys.length - 1].name;  // just the last key pressed
                    AuditoryPreTestBreakKey.rt = _AuditoryPreTestBreakKey_allKeys[_AuditoryPreTestBreakKey_allKeys.length - 1].rt;
                    AuditoryPreTestBreakKey.duration = _AuditoryPreTestBreakKey_allKeys[_AuditoryPreTestBreakKey_allKeys.length - 1].duration;
                    // a response ends the routine
                    continueRoutine = false;
                  }
                }
                
                // check for quit (typically the Esc key)
                if (psychoJS.experiment.experimentEnded || psychoJS.eventManager.getKeys({keyList:['escape']}).length > 0) {
                  return quitPsychoJS('The [Escape] key was pressed. Goodbye!', false);
                }
                
                // check if the Routine should terminate
                if (!continueRoutine) {  // a component has requested a forced-end of Routine
                  routineForceEnded = true;
                  return Scheduler.Event.NEXT;
                }
                
                continueRoutine = false;  // reverts to True if at least one component still running
                for (const thisComponent of AuditoryPreTestBreakComponents)
                  if ('status' in thisComponent && thisComponent.status !== PsychoJS.Status.FINISHED) {
                    continueRoutine = true;
                    break;
                  }
                
                // refresh the screen if continuing
                if (continueRoutine) {
                  return Scheduler.Event.FLIP_REPEAT;
                } else {
                  return Scheduler.Event.NEXT;
                }
              };
            }
            
            
function AuditoryPreTestBreakRoutineEnd(snapshot) {
              return async function () {
                //--- Ending Routine 'AuditoryPreTestBreak' ---
                for (const thisComponent of AuditoryPreTestBreakComponents) {
                  if (typeof thisComponent.setAutoDraw === 'function') {
                    thisComponent.setAutoDraw(false);
                  }
                }
                psychoJS.experiment.addData('AuditoryPreTestBreak.stopped', globalClock.getTime());
                // update the trial handler
                if (currentLoop instanceof MultiStairHandler) {
                  currentLoop.addResponse(AuditoryPreTestBreakKey.corr, level);
                }
                psychoJS.experiment.addData('AuditoryPreTestBreakKey.keys', AuditoryPreTestBreakKey.keys);
                if (typeof AuditoryPreTestBreakKey.keys !== 'undefined') {  // we had a response
                    psychoJS.experiment.addData('AuditoryPreTestBreakKey.rt', AuditoryPreTestBreakKey.rt);
                    psychoJS.experiment.addData('AuditoryPreTestBreakKey.duration', AuditoryPreTestBreakKey.duration);
                    routineTimer.reset();
                    }
                
                AuditoryPreTestBreakKey.stop();
                // the Routine "AuditoryPreTestBreak" was not non-slip safe, so reset the non-slip timer
                routineTimer.reset();
                
                // Routines running outside a loop should always advance the datafile row
                if (currentLoop === psychoJS.experiment) {
                  psychoJS.experiment.nextEntry(snapshot);
                }
                return Scheduler.Event.NEXT;
              }
            }
            
            
var AuditoryBlockInstructionsMaxDurationReached;
var _AuditoryBlockInstructionsKey_allKeys;
var AuditoryBlockInstructionsMaxDuration;
var AuditoryBlockInstructionsComponents;
function AuditoryBlockInstructionsRoutineBegin(snapshot) {
              return async function () {
                TrialHandler.fromSnapshot(snapshot); // ensure that .thisN vals are up to date
                
                //--- Prepare to start Routine 'AuditoryBlockInstructions' ---
                t = 0;
                frameN = -1;
                continueRoutine = true; // until we're told otherwise
                // keep track of whether this Routine was forcibly ended
                routineForceEnded = false;
                AuditoryBlockInstructionsClock.reset();
                routineTimer.reset();
                AuditoryBlockInstructionsMaxDurationReached = false;
                // update component parameters for each repeat
                AuditoryBlockInstructionsText.setText(blockInstruction);
                AuditoryBlockInstructionsKey.keys = undefined;
                AuditoryBlockInstructionsKey.rt = undefined;
                _AuditoryBlockInstructionsKey_allKeys = [];
                psychoJS.experiment.addData('AuditoryBlockInstructions.started', globalClock.getTime());
                AuditoryBlockInstructionsMaxDuration = null
                // keep track of which components have finished
                AuditoryBlockInstructionsComponents = [];
                AuditoryBlockInstructionsComponents.push(AuditoryBlockInstructionsText);
                AuditoryBlockInstructionsComponents.push(AuditoryBlockInstructionsFooter);
                AuditoryBlockInstructionsComponents.push(AuditoryBlockInstructionsKey);
                
                for (const thisComponent of AuditoryBlockInstructionsComponents)
                  if ('status' in thisComponent)
                    thisComponent.status = PsychoJS.Status.NOT_STARTED;
                return Scheduler.Event.NEXT;
              }
            }
            
            
function AuditoryBlockInstructionsRoutineEachFrame() {
              return async function () {
                //--- Loop for each frame of Routine 'AuditoryBlockInstructions' ---
                // get current time
                t = AuditoryBlockInstructionsClock.getTime();
                frameN = frameN + 1;// number of completed frames (so 0 is the first frame)
                // update/draw components on each frame
                
                // *AuditoryBlockInstructionsText* updates
                if (t >= 0.0 && AuditoryBlockInstructionsText.status === PsychoJS.Status.NOT_STARTED) {
                  // keep track of start time/frame for later
                  AuditoryBlockInstructionsText.tStart = t;  // (not accounting for frame time here)
                  AuditoryBlockInstructionsText.frameNStart = frameN;  // exact frame index
                  
                  AuditoryBlockInstructionsText.setAutoDraw(true);
                }
                
                
                // if AuditoryBlockInstructionsText is active this frame...
                if (AuditoryBlockInstructionsText.status === PsychoJS.Status.STARTED) {
                }
                
                
                // *AuditoryBlockInstructionsFooter* updates
                if (t >= 0.0 && AuditoryBlockInstructionsFooter.status === PsychoJS.Status.NOT_STARTED) {
                  // keep track of start time/frame for later
                  AuditoryBlockInstructionsFooter.tStart = t;  // (not accounting for frame time here)
                  AuditoryBlockInstructionsFooter.frameNStart = frameN;  // exact frame index
                  
                  AuditoryBlockInstructionsFooter.setAutoDraw(true);
                }
                
                
                // if AuditoryBlockInstructionsFooter is active this frame...
                if (AuditoryBlockInstructionsFooter.status === PsychoJS.Status.STARTED) {
                }
                
                
                // *AuditoryBlockInstructionsKey* updates
                if (t >= 0.0 && AuditoryBlockInstructionsKey.status === PsychoJS.Status.NOT_STARTED) {
                  // keep track of start time/frame for later
                  AuditoryBlockInstructionsKey.tStart = t;  // (not accounting for frame time here)
                  AuditoryBlockInstructionsKey.frameNStart = frameN;  // exact frame index
                  
                  // keyboard checking is just starting
                  psychoJS.window.callOnFlip(function() { AuditoryBlockInstructionsKey.clock.reset(); });  // t=0 on next screen flip
                  psychoJS.window.callOnFlip(function() { AuditoryBlockInstructionsKey.start(); }); // start on screen flip
                  psychoJS.window.callOnFlip(function() { AuditoryBlockInstructionsKey.clearEvents(); });
                }
                
                // if AuditoryBlockInstructionsKey is active this frame...
                if (AuditoryBlockInstructionsKey.status === PsychoJS.Status.STARTED) {
                  let theseKeys = AuditoryBlockInstructionsKey.getKeys({
                    keyList: typeof 'space' === 'string' ? ['space'] : 'space', 
                    waitRelease: false
                  });
                  _AuditoryBlockInstructionsKey_allKeys = _AuditoryBlockInstructionsKey_allKeys.concat(theseKeys);
                  if (_AuditoryBlockInstructionsKey_allKeys.length > 0) {
                    AuditoryBlockInstructionsKey.keys = _AuditoryBlockInstructionsKey_allKeys[_AuditoryBlockInstructionsKey_allKeys.length - 1].name;  // just the last key pressed
                    AuditoryBlockInstructionsKey.rt = _AuditoryBlockInstructionsKey_allKeys[_AuditoryBlockInstructionsKey_allKeys.length - 1].rt;
                    AuditoryBlockInstructionsKey.duration = _AuditoryBlockInstructionsKey_allKeys[_AuditoryBlockInstructionsKey_allKeys.length - 1].duration;
                    // a response ends the routine
                    continueRoutine = false;
                  }
                }
                
                // check for quit (typically the Esc key)
                if (psychoJS.experiment.experimentEnded || psychoJS.eventManager.getKeys({keyList:['escape']}).length > 0) {
                  return quitPsychoJS('The [Escape] key was pressed. Goodbye!', false);
                }
                
                // check if the Routine should terminate
                if (!continueRoutine) {  // a component has requested a forced-end of Routine
                  routineForceEnded = true;
                  return Scheduler.Event.NEXT;
                }
                
                continueRoutine = false;  // reverts to True if at least one component still running
                for (const thisComponent of AuditoryBlockInstructionsComponents)
                  if ('status' in thisComponent && thisComponent.status !== PsychoJS.Status.FINISHED) {
                    continueRoutine = true;
                    break;
                  }
                
                // refresh the screen if continuing
                if (continueRoutine) {
                  return Scheduler.Event.FLIP_REPEAT;
                } else {
                  return Scheduler.Event.NEXT;
                }
              };
            }
            
            
function AuditoryBlockInstructionsRoutineEnd(snapshot) {
              return async function () {
                //--- Ending Routine 'AuditoryBlockInstructions' ---
                for (const thisComponent of AuditoryBlockInstructionsComponents) {
                  if (typeof thisComponent.setAutoDraw === 'function') {
                    thisComponent.setAutoDraw(false);
                  }
                }
                psychoJS.experiment.addData('AuditoryBlockInstructions.stopped', globalClock.getTime());
                // update the trial handler
                if (currentLoop instanceof MultiStairHandler) {
                  currentLoop.addResponse(AuditoryBlockInstructionsKey.corr, level);
                }
                psychoJS.experiment.addData('AuditoryBlockInstructionsKey.keys', AuditoryBlockInstructionsKey.keys);
                if (typeof AuditoryBlockInstructionsKey.keys !== 'undefined') {  // we had a response
                    psychoJS.experiment.addData('AuditoryBlockInstructionsKey.rt', AuditoryBlockInstructionsKey.rt);
                    psychoJS.experiment.addData('AuditoryBlockInstructionsKey.duration', AuditoryBlockInstructionsKey.duration);
                    routineTimer.reset();
                    }
                
                AuditoryBlockInstructionsKey.stop();
                // the Routine "AuditoryBlockInstructions" was not non-slip safe, so reset the non-slip timer
                routineTimer.reset();
                
                // Routines running outside a loop should always advance the datafile row
                if (currentLoop === psychoJS.experiment) {
                  psychoJS.experiment.nextEntry(snapshot);
                }
                return Scheduler.Event.NEXT;
              }
            }
            
            
var AuditoryTestPracticeTrialMaxDurationReached;
var _audTestPracticeResp_allKeys;
var AuditoryTestPracticeTrialMaxDuration;
var AuditoryTestPracticeTrialComponents;
function AuditoryTestPracticeTrialRoutineBegin(snapshot) {
              return async function () {
                TrialHandler.fromSnapshot(snapshot); // ensure that .thisN vals are up to date
                
                //--- Prepare to start Routine 'AuditoryTestPracticeTrial' ---
                t = 0;
                frameN = -1;
                continueRoutine = true; // until we're told otherwise
                // keep track of whether this Routine was forcibly ended
                routineForceEnded = false;
                AuditoryTestPracticeTrialClock.reset();
                routineTimer.reset();
                AuditoryTestPracticeTrialMaxDurationReached = false;
                // update component parameters for each repeat
                AuditoryTestPracticeTrialHint.setText(hintText);
                AuditoryTestPracticeTrialCue.isFinished = false;
                AuditoryTestPracticeTrialCue.setVolume(0.2);
                AuditoryTestPracticeTrialTarget.isFinished = false;
                AuditoryTestPracticeTrialTarget.setValue(AudioFile);
                AuditoryTestPracticeTrialTarget.setVolume(1.0);
                audTestPracticeResp.keys = undefined;
                audTestPracticeResp.rt = undefined;
                _audTestPracticeResp_allKeys = [];
                psychoJS.experiment.addData('AuditoryTestPracticeTrial.started', globalClock.getTime());
                AuditoryTestPracticeTrialMaxDuration = null
                // keep track of which components have finished
                AuditoryTestPracticeTrialComponents = [];
                AuditoryTestPracticeTrialComponents.push(AuditoryTestPracticeTrialFix);
                AuditoryTestPracticeTrialComponents.push(AuditoryTestPracticeTrialHint);
                AuditoryTestPracticeTrialComponents.push(AuditoryTestPracticeTrialCue);
                AuditoryTestPracticeTrialComponents.push(AuditoryTestPracticeTrialTarget);
                AuditoryTestPracticeTrialComponents.push(audTestPracticeResp);
                
                for (const thisComponent of AuditoryTestPracticeTrialComponents)
                  if ('status' in thisComponent)
                    thisComponent.status = PsychoJS.Status.NOT_STARTED;
                return Scheduler.Event.NEXT;
              }
            }
            
            
function AuditoryTestPracticeTrialRoutineEachFrame() {
              return async function () {
                //--- Loop for each frame of Routine 'AuditoryTestPracticeTrial' ---
                // get current time
                t = AuditoryTestPracticeTrialClock.getTime();
                frameN = frameN + 1;// number of completed frames (so 0 is the first frame)
                // update/draw components on each frame
                // Run 'Each Frame' code from AuditoryTestPracticeTrialWaitCode
                if (audTestPracticeResp.keys && AuditoryTestPracticeTrialTarget.status === PsychoJS.Status.FINISHED) {
                  continueRoutine = false;
                }
                
                // *AuditoryTestPracticeTrialFix* updates
                if (t >= 0 && AuditoryTestPracticeTrialFix.status === PsychoJS.Status.NOT_STARTED) {
                  // keep track of start time/frame for later
                  AuditoryTestPracticeTrialFix.tStart = t;  // (not accounting for frame time here)
                  AuditoryTestPracticeTrialFix.frameNStart = frameN;  // exact frame index
                  
                  AuditoryTestPracticeTrialFix.setAutoDraw(true);
                }
                
                
                // if AuditoryTestPracticeTrialFix is active this frame...
                if (AuditoryTestPracticeTrialFix.status === PsychoJS.Status.STARTED) {
                }
                
                frameRemains = 0 + 6 - psychoJS.window.monitorFramePeriod * 0.75;// most of one frame period left
                if (AuditoryTestPracticeTrialFix.status === PsychoJS.Status.STARTED && t >= frameRemains) {
                  // keep track of stop time/frame for later
                  AuditoryTestPracticeTrialFix.tStop = t;  // not accounting for scr refresh
                  AuditoryTestPracticeTrialFix.frameNStop = frameN;  // exact frame index
                  // update status
                  AuditoryTestPracticeTrialFix.status = PsychoJS.Status.FINISHED;
                  AuditoryTestPracticeTrialFix.setAutoDraw(false);
                }
                
                
                // *AuditoryTestPracticeTrialHint* updates
                if (t >= 0 && AuditoryTestPracticeTrialHint.status === PsychoJS.Status.NOT_STARTED) {
                  // keep track of start time/frame for later
                  AuditoryTestPracticeTrialHint.tStart = t;  // (not accounting for frame time here)
                  AuditoryTestPracticeTrialHint.frameNStart = frameN;  // exact frame index
                  
                  AuditoryTestPracticeTrialHint.setAutoDraw(true);
                }
                
                
                // if AuditoryTestPracticeTrialHint is active this frame...
                if (AuditoryTestPracticeTrialHint.status === PsychoJS.Status.STARTED) {
                }
                
                frameRemains = 0 + 6 - psychoJS.window.monitorFramePeriod * 0.75;// most of one frame period left
                if (AuditoryTestPracticeTrialHint.status === PsychoJS.Status.STARTED && t >= frameRemains) {
                  // keep track of stop time/frame for later
                  AuditoryTestPracticeTrialHint.tStop = t;  // not accounting for scr refresh
                  AuditoryTestPracticeTrialHint.frameNStop = frameN;  // exact frame index
                  // update status
                  AuditoryTestPracticeTrialHint.status = PsychoJS.Status.FINISHED;
                  AuditoryTestPracticeTrialHint.setAutoDraw(false);
                }
                
                if (AuditoryTestPracticeTrialCue.status === STARTED) {
                    AuditoryTestPracticeTrialCue.isPlaying = true;
                    if (t >= (AuditoryTestPracticeTrialCue.getDuration() + AuditoryTestPracticeTrialCue.tStart)) {
                        AuditoryTestPracticeTrialCue.isFinished = true;
                    }
                }
                // start/stop AuditoryTestPracticeTrialCue
                if (t >= 0.5 && AuditoryTestPracticeTrialCue.status === PsychoJS.Status.NOT_STARTED) {
                  // keep track of start time/frame for later
                  AuditoryTestPracticeTrialCue.tStart = t;  // (not accounting for frame time here)
                  AuditoryTestPracticeTrialCue.frameNStart = frameN;  // exact frame index
                  
                  psychoJS.window.callOnFlip(function(){ AuditoryTestPracticeTrialCue.play(); });  // screen flip
                  AuditoryTestPracticeTrialCue.status = PsychoJS.Status.STARTED;
                }
                if (AuditoryTestPracticeTrialCue.status === PsychoJS.Status.STARTED && Boolean(false) || AuditoryTestPracticeTrialCue.isFinished) {
                  // keep track of stop time/frame for later
                  AuditoryTestPracticeTrialCue.tStop = t;  // not accounting for scr refresh
                  AuditoryTestPracticeTrialCue.frameNStop = frameN;  // exact frame index
                  // update status
                  AuditoryTestPracticeTrialCue.status = PsychoJS.Status.FINISHED;
                  // stop playback
                  AuditoryTestPracticeTrialCue.stop();
                }
                if (AuditoryTestPracticeTrialTarget.status === STARTED) {
                    AuditoryTestPracticeTrialTarget.isPlaying = true;
                    if (t >= (AuditoryTestPracticeTrialTarget.getDuration() + AuditoryTestPracticeTrialTarget.tStart)) {
                        AuditoryTestPracticeTrialTarget.isFinished = true;
                    }
                }
                // start/stop AuditoryTestPracticeTrialTarget
                if (t >= 1.0 && AuditoryTestPracticeTrialTarget.status === PsychoJS.Status.NOT_STARTED) {
                  // keep track of start time/frame for later
                  AuditoryTestPracticeTrialTarget.tStart = t;  // (not accounting for frame time here)
                  AuditoryTestPracticeTrialTarget.frameNStart = frameN;  // exact frame index
                  
                  psychoJS.window.callOnFlip(function(){ AuditoryTestPracticeTrialTarget.play(); });  // screen flip
                  AuditoryTestPracticeTrialTarget.status = PsychoJS.Status.STARTED;
                }
                if (AuditoryTestPracticeTrialTarget.status === PsychoJS.Status.STARTED && Boolean(false) || AuditoryTestPracticeTrialTarget.isFinished) {
                  // keep track of stop time/frame for later
                  AuditoryTestPracticeTrialTarget.tStop = t;  // not accounting for scr refresh
                  AuditoryTestPracticeTrialTarget.frameNStop = frameN;  // exact frame index
                  // update status
                  AuditoryTestPracticeTrialTarget.status = PsychoJS.Status.FINISHED;
                  // stop playback
                  AuditoryTestPracticeTrialTarget.stop();
                }
                
                // *audTestPracticeResp* updates
                if (t >= 1.0 && audTestPracticeResp.status === PsychoJS.Status.NOT_STARTED) {
                  // keep track of start time/frame for later
                  audTestPracticeResp.tStart = t;  // (not accounting for frame time here)
                  audTestPracticeResp.frameNStart = frameN;  // exact frame index
                  
                  // keyboard checking is just starting
                  psychoJS.window.callOnFlip(function() { audTestPracticeResp.clock.reset(); });  // t=0 on next screen flip
                  psychoJS.window.callOnFlip(function() { audTestPracticeResp.start(); }); // start on screen flip
                  psychoJS.window.callOnFlip(function() { audTestPracticeResp.clearEvents(); });
                }
                frameRemains = 1.0 + 5 - psychoJS.window.monitorFramePeriod * 0.75;// most of one frame period left
                if (audTestPracticeResp.status === PsychoJS.Status.STARTED && t >= frameRemains) {
                  // keep track of stop time/frame for later
                  audTestPracticeResp.tStop = t;  // not accounting for scr refresh
                  audTestPracticeResp.frameNStop = frameN;  // exact frame index
                  // update status
                  audTestPracticeResp.status = PsychoJS.Status.FINISHED;
                  frameRemains = 1.0 + 5 - psychoJS.window.monitorFramePeriod * 0.75;// most of one frame period left
                  if (audTestPracticeResp.status === PsychoJS.Status.STARTED && t >= frameRemains) {
                    // keep track of stop time/frame for later
                    audTestPracticeResp.tStop = t;  // not accounting for scr refresh
                    audTestPracticeResp.frameNStop = frameN;  // exact frame index
                    // update status
                    audTestPracticeResp.status = PsychoJS.Status.FINISHED;
                    audTestPracticeResp.status = PsychoJS.Status.FINISHED;
                      }
                    
                  }
                  
                  // if audTestPracticeResp is active this frame...
                  if (audTestPracticeResp.status === PsychoJS.Status.STARTED) {
                    let theseKeys = audTestPracticeResp.getKeys({
                      keyList: typeof ['f','j'] === 'string' ? [['f','j']] : ['f','j'], 
                      waitRelease: false
                    });
                    _audTestPracticeResp_allKeys = _audTestPracticeResp_allKeys.concat(theseKeys);
                    if (_audTestPracticeResp_allKeys.length > 0) {
                      audTestPracticeResp.keys = _audTestPracticeResp_allKeys[_audTestPracticeResp_allKeys.length - 1].name;  // just the last key pressed
                      audTestPracticeResp.rt = _audTestPracticeResp_allKeys[_audTestPracticeResp_allKeys.length - 1].rt;
                      audTestPracticeResp.duration = _audTestPracticeResp_allKeys[_audTestPracticeResp_allKeys.length - 1].duration;
                      // was this correct?
                      if (audTestPracticeResp.keys == CorrectAns) {
                          audTestPracticeResp.corr = 1;
                      } else {
                          audTestPracticeResp.corr = 0;
                      }
                    }
                  }
                  
                  // check for quit (typically the Esc key)
                  if (psychoJS.experiment.experimentEnded || psychoJS.eventManager.getKeys({keyList:['escape']}).length > 0) {
                    return quitPsychoJS('The [Escape] key was pressed. Goodbye!', false);
                  }
                  
                  // check if the Routine should terminate
                  if (!continueRoutine) {  // a component has requested a forced-end of Routine
                    routineForceEnded = true;
                    return Scheduler.Event.NEXT;
                  }
                  
                  continueRoutine = false;  // reverts to True if at least one component still running
                  for (const thisComponent of AuditoryTestPracticeTrialComponents)
                    if ('status' in thisComponent && thisComponent.status !== PsychoJS.Status.FINISHED) {
                      continueRoutine = true;
                      break;
                    }
                  
                  // refresh the screen if continuing
                  if (continueRoutine) {
                    return Scheduler.Event.FLIP_REPEAT;
                  } else {
                    return Scheduler.Event.NEXT;
                  }
                };
              }
              
              
function AuditoryTestPracticeTrialRoutineEnd(snapshot) {
                return async function () {
                  //--- Ending Routine 'AuditoryTestPracticeTrial' ---
                  for (const thisComponent of AuditoryTestPracticeTrialComponents) {
                    if (typeof thisComponent.setAutoDraw === 'function') {
                      thisComponent.setAutoDraw(false);
                    }
                  }
                  psychoJS.experiment.addData('AuditoryTestPracticeTrial.stopped', globalClock.getTime());
                  AuditoryTestPracticeTrialCue.stop();  // ensure sound has stopped at end of Routine
                  AuditoryTestPracticeTrialTarget.stop();  // ensure sound has stopped at end of Routine
                  // was no response the correct answer?!
                  if (audTestPracticeResp.keys === undefined) {
                    if (['None','none',undefined].includes(CorrectAns)) {
                       audTestPracticeResp.corr = 1;  // correct non-response
                    } else {
                       audTestPracticeResp.corr = 0;  // failed to respond (incorrectly)
                    }
                  }
                  // store data for current loop
                  // update the trial handler
                  if (currentLoop instanceof MultiStairHandler) {
                    currentLoop.addResponse(audTestPracticeResp.corr, level);
                  }
                  psychoJS.experiment.addData('audTestPracticeResp.keys', audTestPracticeResp.keys);
                  psychoJS.experiment.addData('audTestPracticeResp.corr', audTestPracticeResp.corr);
                  if (typeof audTestPracticeResp.keys !== 'undefined') {  // we had a response
                      psychoJS.experiment.addData('audTestPracticeResp.rt', audTestPracticeResp.rt);
                      psychoJS.experiment.addData('audTestPracticeResp.duration', audTestPracticeResp.duration);
                      }
                  
                  audTestPracticeResp.stop();
                  // the Routine "AuditoryTestPracticeTrial" was not non-slip safe, so reset the non-slip timer
                  routineTimer.reset();
                  
                  // Routines running outside a loop should always advance the datafile row
                  if (currentLoop === psychoJS.experiment) {
                    psychoJS.experiment.nextEntry(snapshot);
                  }
                  return Scheduler.Event.NEXT;
                }
              }
              
              
var AuditoryTestPracticeFeedbackMaxDurationReached;
var AuditoryTestPracticeFeedbackMaxDuration;
var AuditoryTestPracticeFeedbackComponents;
function AuditoryTestPracticeFeedbackRoutineBegin(snapshot) {
                return async function () {
                  TrialHandler.fromSnapshot(snapshot); // ensure that .thisN vals are up to date
                  
                  //--- Prepare to start Routine 'AuditoryTestPracticeFeedback' ---
                  t = 0;
                  frameN = -1;
                  continueRoutine = true; // until we're told otherwise
                  // keep track of whether this Routine was forcibly ended
                  routineForceEnded = false;
                  AuditoryTestPracticeFeedbackClock.reset(routineTimer.getTime());
                  routineTimer.add(0.800000);
                  AuditoryTestPracticeFeedbackMaxDurationReached = false;
                  // update component parameters for each repeat
                  if (audTestPracticeResp.corr) {
        practiceScore += 1;
      }
      if (audTestPracticeResp.keys === undefined) {
                    feedbackText = '未作答';
                    feedbackColor = 'red';
                  } else if (audTestPracticeResp.corr) {
                    feedbackText = '正确';
                    feedbackColor = 'green';
                  } else {
                    feedbackText = '错误';
                    feedbackColor = 'red';
                  }
                  AuditoryTestPracticeFeedbackText.setColor(new util.Color(feedbackColor));
                  AuditoryTestPracticeFeedbackText.setText(feedbackText);
                  psychoJS.experiment.addData('AuditoryTestPracticeFeedback.started', globalClock.getTime());
                  AuditoryTestPracticeFeedbackMaxDuration = null
                  // keep track of which components have finished
                  AuditoryTestPracticeFeedbackComponents = [];
                  AuditoryTestPracticeFeedbackComponents.push(AuditoryTestPracticeFeedbackText);
                  
                  for (const thisComponent of AuditoryTestPracticeFeedbackComponents)
                    if ('status' in thisComponent)
                      thisComponent.status = PsychoJS.Status.NOT_STARTED;
                  return Scheduler.Event.NEXT;
                }
              }
              
              
function AuditoryTestPracticeFeedbackRoutineEachFrame() {
                return async function () {
                  //--- Loop for each frame of Routine 'AuditoryTestPracticeFeedback' ---
                  // get current time
                  t = AuditoryTestPracticeFeedbackClock.getTime();
                  frameN = frameN + 1;// number of completed frames (so 0 is the first frame)
                  // update/draw components on each frame
                  
                  // *AuditoryTestPracticeFeedbackText* updates
                  if (t >= 0.0 && AuditoryTestPracticeFeedbackText.status === PsychoJS.Status.NOT_STARTED) {
                    // keep track of start time/frame for later
                    AuditoryTestPracticeFeedbackText.tStart = t;  // (not accounting for frame time here)
                    AuditoryTestPracticeFeedbackText.frameNStart = frameN;  // exact frame index
                    
                    AuditoryTestPracticeFeedbackText.setAutoDraw(true);
                  }
                  
                  
                  // if AuditoryTestPracticeFeedbackText is active this frame...
                  if (AuditoryTestPracticeFeedbackText.status === PsychoJS.Status.STARTED) {
                  }
                  
                  frameRemains = 0.0 + 0.8 - psychoJS.window.monitorFramePeriod * 0.75;// most of one frame period left
                  if (AuditoryTestPracticeFeedbackText.status === PsychoJS.Status.STARTED && t >= frameRemains) {
                    // keep track of stop time/frame for later
                    AuditoryTestPracticeFeedbackText.tStop = t;  // not accounting for scr refresh
                    AuditoryTestPracticeFeedbackText.frameNStop = frameN;  // exact frame index
                    // update status
                    AuditoryTestPracticeFeedbackText.status = PsychoJS.Status.FINISHED;
                    AuditoryTestPracticeFeedbackText.setAutoDraw(false);
                  }
                  
                  // check for quit (typically the Esc key)
                  if (psychoJS.experiment.experimentEnded || psychoJS.eventManager.getKeys({keyList:['escape']}).length > 0) {
                    return quitPsychoJS('The [Escape] key was pressed. Goodbye!', false);
                  }
                  
                  // check if the Routine should terminate
                  if (!continueRoutine) {  // a component has requested a forced-end of Routine
                    routineForceEnded = true;
                    return Scheduler.Event.NEXT;
                  }
                  
                  continueRoutine = false;  // reverts to True if at least one component still running
                  for (const thisComponent of AuditoryTestPracticeFeedbackComponents)
                    if ('status' in thisComponent && thisComponent.status !== PsychoJS.Status.FINISHED) {
                      continueRoutine = true;
                      break;
                    }
                  
                  // refresh the screen if continuing
                  if (continueRoutine && routineTimer.getTime() > 0) {
                    return Scheduler.Event.FLIP_REPEAT;
                  } else {
                    return Scheduler.Event.NEXT;
                  }
                };
              }
              
              
function AuditoryTestPracticeFeedbackRoutineEnd(snapshot) {
                return async function () {
                  //--- Ending Routine 'AuditoryTestPracticeFeedback' ---
                  for (const thisComponent of AuditoryTestPracticeFeedbackComponents) {
                    if (typeof thisComponent.setAutoDraw === 'function') {
                      thisComponent.setAutoDraw(false);
                    }
                  }
                  psychoJS.experiment.addData('AuditoryTestPracticeFeedback.stopped', globalClock.getTime());
                  if (routineForceEnded) {
                      routineTimer.reset();} else if (AuditoryTestPracticeFeedbackMaxDurationReached) {
                      AuditoryTestPracticeFeedbackClock.add(AuditoryTestPracticeFeedbackMaxDuration);
                  } else {
                      AuditoryTestPracticeFeedbackClock.add(0.800000);
                  }
                  // Routines running outside a loop should always advance the datafile row
                  if (currentLoop === psychoJS.experiment) {
                    psychoJS.experiment.nextEntry(snapshot);
                  }
                  return Scheduler.Event.NEXT;
                }
              }
              
              
var AuditoryTestPracticeEndMaxDurationReached;
var _AuditoryTestPracticeEndKey_allKeys;
var AuditoryTestPracticeEndMaxDuration;
var AuditoryTestPracticeEndComponents;
function AuditoryTestPracticeEndRoutineBegin(snapshot) {
                return async function () {
                  TrialHandler.fromSnapshot(snapshot); // ensure that .thisN vals are up to date
                  
                  //--- Prepare to start Routine 'AuditoryTestPracticeEnd' ---
                  t = 0;
                  frameN = -1;
                  continueRoutine = true; // until we're told otherwise
                  // keep track of whether this Routine was forcibly ended
                  routineForceEnded = false;
                  AuditoryTestPracticeEndClock.reset();
                  routineTimer.reset();
                  AuditoryTestPracticeEndMaxDurationReached = false;
                  // update component parameters for each repeat
      prepareCriterionPracticeResult();
                  AuditoryTestPracticeEndText.setText(languageName + '听觉练习结束。\n\n下面开始正式判断，正式实验不再提供对错反馈。');
                  AuditoryTestPracticeEndText.setText(practiceEndText);
      AuditoryTestPracticeEndFooter.setText(practiceEndFooter);
      AuditoryTestPracticeEndKey.keys = undefined;
                  AuditoryTestPracticeEndKey.rt = undefined;
                  _AuditoryTestPracticeEndKey_allKeys = [];
                  psychoJS.experiment.addData('AuditoryTestPracticeEnd.started', globalClock.getTime());
                  AuditoryTestPracticeEndMaxDuration = null
                  // keep track of which components have finished
                  AuditoryTestPracticeEndComponents = [];
                  AuditoryTestPracticeEndComponents.push(AuditoryTestPracticeEndText);
                  AuditoryTestPracticeEndComponents.push(AuditoryTestPracticeEndFooter);
                  AuditoryTestPracticeEndComponents.push(AuditoryTestPracticeEndKey);
                  
                  for (const thisComponent of AuditoryTestPracticeEndComponents)
                    if ('status' in thisComponent)
                      thisComponent.status = PsychoJS.Status.NOT_STARTED;
                  return Scheduler.Event.NEXT;
                }
              }
              
              
function AuditoryTestPracticeEndRoutineEachFrame() {
                return async function () {
                  //--- Loop for each frame of Routine 'AuditoryTestPracticeEnd' ---
                  // get current time
                  t = AuditoryTestPracticeEndClock.getTime();
                  frameN = frameN + 1;// number of completed frames (so 0 is the first frame)
                  // update/draw components on each frame
                  
                  // *AuditoryTestPracticeEndText* updates
                  if (t >= 0.0 && AuditoryTestPracticeEndText.status === PsychoJS.Status.NOT_STARTED) {
                    // keep track of start time/frame for later
                    AuditoryTestPracticeEndText.tStart = t;  // (not accounting for frame time here)
                    AuditoryTestPracticeEndText.frameNStart = frameN;  // exact frame index
                    
                    AuditoryTestPracticeEndText.setAutoDraw(true);
                  }
                  
                  
                  // if AuditoryTestPracticeEndText is active this frame...
                  if (AuditoryTestPracticeEndText.status === PsychoJS.Status.STARTED) {
                  }
                  
                  
                  // *AuditoryTestPracticeEndFooter* updates
                  if (t >= 0.0 && AuditoryTestPracticeEndFooter.status === PsychoJS.Status.NOT_STARTED) {
                    // keep track of start time/frame for later
                    AuditoryTestPracticeEndFooter.tStart = t;  // (not accounting for frame time here)
                    AuditoryTestPracticeEndFooter.frameNStart = frameN;  // exact frame index
                    
                    AuditoryTestPracticeEndFooter.setAutoDraw(true);
                  }
                  
                  
                  // if AuditoryTestPracticeEndFooter is active this frame...
                  if (AuditoryTestPracticeEndFooter.status === PsychoJS.Status.STARTED) {
                  }
                  
                  
                  // *AuditoryTestPracticeEndKey* updates
                  if (t >= 0.0 && AuditoryTestPracticeEndKey.status === PsychoJS.Status.NOT_STARTED) {
                    // keep track of start time/frame for later
                    AuditoryTestPracticeEndKey.tStart = t;  // (not accounting for frame time here)
                    AuditoryTestPracticeEndKey.frameNStart = frameN;  // exact frame index
                    
                    // keyboard checking is just starting
                    psychoJS.window.callOnFlip(function() { AuditoryTestPracticeEndKey.clock.reset(); });  // t=0 on next screen flip
                    psychoJS.window.callOnFlip(function() { AuditoryTestPracticeEndKey.start(); }); // start on screen flip
                    psychoJS.window.callOnFlip(function() { AuditoryTestPracticeEndKey.clearEvents(); });
                  }
                  
                  // if AuditoryTestPracticeEndKey is active this frame...
                  if (AuditoryTestPracticeEndKey.status === PsychoJS.Status.STARTED) {
                    let theseKeys = AuditoryTestPracticeEndKey.getKeys({
                      keyList: typeof 'space' === 'string' ? ['space'] : 'space', 
                      waitRelease: false
                    });
                    _AuditoryTestPracticeEndKey_allKeys = _AuditoryTestPracticeEndKey_allKeys.concat(theseKeys);
                    if (_AuditoryTestPracticeEndKey_allKeys.length > 0) {
                      AuditoryTestPracticeEndKey.keys = _AuditoryTestPracticeEndKey_allKeys[_AuditoryTestPracticeEndKey_allKeys.length - 1].name;  // just the last key pressed
                      AuditoryTestPracticeEndKey.rt = _AuditoryTestPracticeEndKey_allKeys[_AuditoryTestPracticeEndKey_allKeys.length - 1].rt;
                      AuditoryTestPracticeEndKey.duration = _AuditoryTestPracticeEndKey_allKeys[_AuditoryTestPracticeEndKey_allKeys.length - 1].duration;
                      // a response ends the routine
                      continueRoutine = false;
                    }
                  }
                  
                  // check for quit (typically the Esc key)
                  if (psychoJS.experiment.experimentEnded || psychoJS.eventManager.getKeys({keyList:['escape']}).length > 0) {
                    return quitPsychoJS('The [Escape] key was pressed. Goodbye!', false);
                  }
                  
                  // check if the Routine should terminate
                  if (!continueRoutine) {  // a component has requested a forced-end of Routine
                    routineForceEnded = true;
                    return Scheduler.Event.NEXT;
                  }
                  
                  continueRoutine = false;  // reverts to True if at least one component still running
                  for (const thisComponent of AuditoryTestPracticeEndComponents)
                    if ('status' in thisComponent && thisComponent.status !== PsychoJS.Status.FINISHED) {
                      continueRoutine = true;
                      break;
                    }
                  
                  // refresh the screen if continuing
                  if (continueRoutine) {
                    return Scheduler.Event.FLIP_REPEAT;
                  } else {
                    return Scheduler.Event.NEXT;
                  }
                };
              }
              
              
function AuditoryTestPracticeEndRoutineEnd(snapshot) {
                return async function () {
                  //--- Ending Routine 'AuditoryTestPracticeEnd' ---
                  for (const thisComponent of AuditoryTestPracticeEndComponents) {
                    if (typeof thisComponent.setAutoDraw === 'function') {
                      thisComponent.setAutoDraw(false);
                    }
                  }
                  psychoJS.experiment.addData('AuditoryTestPracticeEnd.stopped', globalClock.getTime());
                  // update the trial handler
                  if (currentLoop instanceof MultiStairHandler) {
                    currentLoop.addResponse(AuditoryTestPracticeEndKey.corr, level);
                  }
                  psychoJS.experiment.addData('AuditoryTestPracticeEndKey.keys', AuditoryTestPracticeEndKey.keys);
                  if (typeof AuditoryTestPracticeEndKey.keys !== 'undefined') {  // we had a response
                      psychoJS.experiment.addData('AuditoryTestPracticeEndKey.rt', AuditoryTestPracticeEndKey.rt);
                      psychoJS.experiment.addData('AuditoryTestPracticeEndKey.duration', AuditoryTestPracticeEndKey.duration);
                      routineTimer.reset();
                      }
                  
                  AuditoryTestPracticeEndKey.stop();
                  // the Routine "AuditoryTestPracticeEnd" was not non-slip safe, so reset the non-slip timer
                  routineTimer.reset();
                  
                  // Routines running outside a loop should always advance the datafile row
                  if (currentLoop === psychoJS.experiment) {
                    psychoJS.experiment.nextEntry(snapshot);
                  }
                  return Scheduler.Event.NEXT;
                }
              }
              
              
var AuditoryTestTrialMaxDurationReached;
var _audTestResp_allKeys;
var AuditoryTestTrialMaxDuration;
var AuditoryTestTrialComponents;
function AuditoryTestTrialRoutineBegin(snapshot) {
                return async function () {
                  TrialHandler.fromSnapshot(snapshot); // ensure that .thisN vals are up to date
                  
                  //--- Prepare to start Routine 'AuditoryTestTrial' ---
                  t = 0;
                  frameN = -1;
                  continueRoutine = true; // until we're told otherwise
                  // keep track of whether this Routine was forcibly ended
                  routineForceEnded = false;
                  AuditoryTestTrialClock.reset();
                  routineTimer.reset();
                  AuditoryTestTrialMaxDurationReached = false;
                  // update component parameters for each repeat
                  AuditoryTestTrialHint.setText(hintText);
                  AuditoryTestTrialCue.isFinished = false;
                  AuditoryTestTrialCue.setVolume(0.2);
                  AuditoryTestTrialTarget.isFinished = false;
                  AuditoryTestTrialTarget.setValue(AudioFile);
                  AuditoryTestTrialTarget.setVolume(1.0);
                  audTestResp.keys = undefined;
                  audTestResp.rt = undefined;
                  _audTestResp_allKeys = [];
                  psychoJS.experiment.addData('AuditoryTestTrial.started', globalClock.getTime());
                  AuditoryTestTrialMaxDuration = null
                  // keep track of which components have finished
                  AuditoryTestTrialComponents = [];
                  AuditoryTestTrialComponents.push(AuditoryTestTrialFix);
                  AuditoryTestTrialComponents.push(AuditoryTestTrialHint);
                  AuditoryTestTrialComponents.push(AuditoryTestTrialCue);
                  AuditoryTestTrialComponents.push(AuditoryTestTrialTarget);
                  AuditoryTestTrialComponents.push(audTestResp);
                  
                  for (const thisComponent of AuditoryTestTrialComponents)
                    if ('status' in thisComponent)
                      thisComponent.status = PsychoJS.Status.NOT_STARTED;
                  return Scheduler.Event.NEXT;
                }
              }
              
              
function AuditoryTestTrialRoutineEachFrame() {
                return async function () {
                  //--- Loop for each frame of Routine 'AuditoryTestTrial' ---
                  // get current time
                  t = AuditoryTestTrialClock.getTime();
                  frameN = frameN + 1;// number of completed frames (so 0 is the first frame)
                  // update/draw components on each frame
                  // Run 'Each Frame' code from AuditoryTestTrialWaitCode
                  if (audTestResp.keys && AuditoryTestTrialTarget.status === PsychoJS.Status.FINISHED) {
                    continueRoutine = false;
                  }
                  
                  // *AuditoryTestTrialFix* updates
                  if (t >= 0 && AuditoryTestTrialFix.status === PsychoJS.Status.NOT_STARTED) {
                    // keep track of start time/frame for later
                    AuditoryTestTrialFix.tStart = t;  // (not accounting for frame time here)
                    AuditoryTestTrialFix.frameNStart = frameN;  // exact frame index
                    
                    AuditoryTestTrialFix.setAutoDraw(true);
                  }
                  
                  
                  // if AuditoryTestTrialFix is active this frame...
                  if (AuditoryTestTrialFix.status === PsychoJS.Status.STARTED) {
                  }
                  
                  frameRemains = 0 + 6 - psychoJS.window.monitorFramePeriod * 0.75;// most of one frame period left
                  if (AuditoryTestTrialFix.status === PsychoJS.Status.STARTED && t >= frameRemains) {
                    // keep track of stop time/frame for later
                    AuditoryTestTrialFix.tStop = t;  // not accounting for scr refresh
                    AuditoryTestTrialFix.frameNStop = frameN;  // exact frame index
                    // update status
                    AuditoryTestTrialFix.status = PsychoJS.Status.FINISHED;
                    AuditoryTestTrialFix.setAutoDraw(false);
                  }
                  
                  
                  // *AuditoryTestTrialHint* updates
                  if (t >= 0 && AuditoryTestTrialHint.status === PsychoJS.Status.NOT_STARTED) {
                    // keep track of start time/frame for later
                    AuditoryTestTrialHint.tStart = t;  // (not accounting for frame time here)
                    AuditoryTestTrialHint.frameNStart = frameN;  // exact frame index
                    
                    AuditoryTestTrialHint.setAutoDraw(true);
                  }
                  
                  
                  // if AuditoryTestTrialHint is active this frame...
                  if (AuditoryTestTrialHint.status === PsychoJS.Status.STARTED) {
                  }
                  
                  frameRemains = 0 + 6 - psychoJS.window.monitorFramePeriod * 0.75;// most of one frame period left
                  if (AuditoryTestTrialHint.status === PsychoJS.Status.STARTED && t >= frameRemains) {
                    // keep track of stop time/frame for later
                    AuditoryTestTrialHint.tStop = t;  // not accounting for scr refresh
                    AuditoryTestTrialHint.frameNStop = frameN;  // exact frame index
                    // update status
                    AuditoryTestTrialHint.status = PsychoJS.Status.FINISHED;
                    AuditoryTestTrialHint.setAutoDraw(false);
                  }
                  
                  if (AuditoryTestTrialCue.status === STARTED) {
                      AuditoryTestTrialCue.isPlaying = true;
                      if (t >= (AuditoryTestTrialCue.getDuration() + AuditoryTestTrialCue.tStart)) {
                          AuditoryTestTrialCue.isFinished = true;
                      }
                  }
                  // start/stop AuditoryTestTrialCue
                  if (t >= 0.5 && AuditoryTestTrialCue.status === PsychoJS.Status.NOT_STARTED) {
                    // keep track of start time/frame for later
                    AuditoryTestTrialCue.tStart = t;  // (not accounting for frame time here)
                    AuditoryTestTrialCue.frameNStart = frameN;  // exact frame index
                    
                    psychoJS.window.callOnFlip(function(){ AuditoryTestTrialCue.play(); });  // screen flip
                    AuditoryTestTrialCue.status = PsychoJS.Status.STARTED;
                  }
                  if (AuditoryTestTrialCue.status === PsychoJS.Status.STARTED && Boolean(false) || AuditoryTestTrialCue.isFinished) {
                    // keep track of stop time/frame for later
                    AuditoryTestTrialCue.tStop = t;  // not accounting for scr refresh
                    AuditoryTestTrialCue.frameNStop = frameN;  // exact frame index
                    // update status
                    AuditoryTestTrialCue.status = PsychoJS.Status.FINISHED;
                    // stop playback
                    AuditoryTestTrialCue.stop();
                  }
                  if (AuditoryTestTrialTarget.status === STARTED) {
                      AuditoryTestTrialTarget.isPlaying = true;
                      if (t >= (AuditoryTestTrialTarget.getDuration() + AuditoryTestTrialTarget.tStart)) {
                          AuditoryTestTrialTarget.isFinished = true;
                      }
                  }
                  // start/stop AuditoryTestTrialTarget
                  if (t >= 1.0 && AuditoryTestTrialTarget.status === PsychoJS.Status.NOT_STARTED) {
                    // keep track of start time/frame for later
                    AuditoryTestTrialTarget.tStart = t;  // (not accounting for frame time here)
                    AuditoryTestTrialTarget.frameNStart = frameN;  // exact frame index
                    
                    psychoJS.window.callOnFlip(function(){ AuditoryTestTrialTarget.play(); });  // screen flip
                    AuditoryTestTrialTarget.status = PsychoJS.Status.STARTED;
                  }
                  if (AuditoryTestTrialTarget.status === PsychoJS.Status.STARTED && Boolean(false) || AuditoryTestTrialTarget.isFinished) {
                    // keep track of stop time/frame for later
                    AuditoryTestTrialTarget.tStop = t;  // not accounting for scr refresh
                    AuditoryTestTrialTarget.frameNStop = frameN;  // exact frame index
                    // update status
                    AuditoryTestTrialTarget.status = PsychoJS.Status.FINISHED;
                    // stop playback
                    AuditoryTestTrialTarget.stop();
                  }
                  
                  // *audTestResp* updates
                  if (t >= 1.0 && audTestResp.status === PsychoJS.Status.NOT_STARTED) {
                    // keep track of start time/frame for later
                    audTestResp.tStart = t;  // (not accounting for frame time here)
                    audTestResp.frameNStart = frameN;  // exact frame index
                    
                    // keyboard checking is just starting
                    psychoJS.window.callOnFlip(function() { audTestResp.clock.reset(); });  // t=0 on next screen flip
                    psychoJS.window.callOnFlip(function() { audTestResp.start(); }); // start on screen flip
                    psychoJS.window.callOnFlip(function() { audTestResp.clearEvents(); });
                  }
                  frameRemains = 1.0 + 5 - psychoJS.window.monitorFramePeriod * 0.75;// most of one frame period left
                  if (audTestResp.status === PsychoJS.Status.STARTED && t >= frameRemains) {
                    // keep track of stop time/frame for later
                    audTestResp.tStop = t;  // not accounting for scr refresh
                    audTestResp.frameNStop = frameN;  // exact frame index
                    // update status
                    audTestResp.status = PsychoJS.Status.FINISHED;
                    frameRemains = 1.0 + 5 - psychoJS.window.monitorFramePeriod * 0.75;// most of one frame period left
                    if (audTestResp.status === PsychoJS.Status.STARTED && t >= frameRemains) {
                      // keep track of stop time/frame for later
                      audTestResp.tStop = t;  // not accounting for scr refresh
                      audTestResp.frameNStop = frameN;  // exact frame index
                      // update status
                      audTestResp.status = PsychoJS.Status.FINISHED;
                      audTestResp.status = PsychoJS.Status.FINISHED;
                        }
                      
                    }
                    
                    // if audTestResp is active this frame...
                    if (audTestResp.status === PsychoJS.Status.STARTED) {
                      let theseKeys = audTestResp.getKeys({
                        keyList: typeof ['f','j'] === 'string' ? [['f','j']] : ['f','j'], 
                        waitRelease: false
                      });
                      _audTestResp_allKeys = _audTestResp_allKeys.concat(theseKeys);
                      if (_audTestResp_allKeys.length > 0) {
                        audTestResp.keys = _audTestResp_allKeys[_audTestResp_allKeys.length - 1].name;  // just the last key pressed
                        audTestResp.rt = _audTestResp_allKeys[_audTestResp_allKeys.length - 1].rt;
                        audTestResp.duration = _audTestResp_allKeys[_audTestResp_allKeys.length - 1].duration;
                        // was this correct?
                        if (audTestResp.keys == CorrectAns) {
                            audTestResp.corr = 1;
                        } else {
                            audTestResp.corr = 0;
                        }
                      }
                    }
                    
                    // check for quit (typically the Esc key)
                    if (psychoJS.experiment.experimentEnded || psychoJS.eventManager.getKeys({keyList:['escape']}).length > 0) {
                      return quitPsychoJS('The [Escape] key was pressed. Goodbye!', false);
                    }
                    
                    // check if the Routine should terminate
                    if (!continueRoutine) {  // a component has requested a forced-end of Routine
                      routineForceEnded = true;
                      return Scheduler.Event.NEXT;
                    }
                    
                    continueRoutine = false;  // reverts to True if at least one component still running
                    for (const thisComponent of AuditoryTestTrialComponents)
                      if ('status' in thisComponent && thisComponent.status !== PsychoJS.Status.FINISHED) {
                        continueRoutine = true;
                        break;
                      }
                    
                    // refresh the screen if continuing
                    if (continueRoutine) {
                      return Scheduler.Event.FLIP_REPEAT;
                    } else {
                      return Scheduler.Event.NEXT;
                    }
                  };
                }
                
                
function AuditoryTestTrialRoutineEnd(snapshot) {
                  return async function () {
                    //--- Ending Routine 'AuditoryTestTrial' ---
                    for (const thisComponent of AuditoryTestTrialComponents) {
                      if (typeof thisComponent.setAutoDraw === 'function') {
                        thisComponent.setAutoDraw(false);
                      }
                    }
                    psychoJS.experiment.addData('AuditoryTestTrial.stopped', globalClock.getTime());
                    AuditoryTestTrialCue.stop();  // ensure sound has stopped at end of Routine
                    AuditoryTestTrialTarget.stop();  // ensure sound has stopped at end of Routine
                    // was no response the correct answer?!
                    if (audTestResp.keys === undefined) {
                      if (['None','none',undefined].includes(CorrectAns)) {
                         audTestResp.corr = 1;  // correct non-response
                      } else {
                         audTestResp.corr = 0;  // failed to respond (incorrectly)
                      }
                    }
                    // store data for current loop
                    // update the trial handler
                    if (currentLoop instanceof MultiStairHandler) {
                      currentLoop.addResponse(audTestResp.corr, level);
                    }
                    psychoJS.experiment.addData('audTestResp.keys', audTestResp.keys);
                    psychoJS.experiment.addData('audTestResp.corr', audTestResp.corr);
                    if (typeof audTestResp.keys !== 'undefined') {  // we had a response
                        psychoJS.experiment.addData('audTestResp.rt', audTestResp.rt);
                        psychoJS.experiment.addData('audTestResp.duration', audTestResp.duration);
                        }
                    
                    audTestResp.stop();
                    // the Routine "AuditoryTestTrial" was not non-slip safe, so reset the non-slip timer
                    routineTimer.reset();
                    
                    // Routines running outside a loop should always advance the datafile row
                    if (currentLoop === psychoJS.experiment) {
                      psychoJS.experiment.nextEntry(snapshot);
                    }
                    return Scheduler.Event.NEXT;
                  }
                }
                
                
var AuditoryTestMidBreakMaxDurationReached;
var _AuditoryTestMidBreakKey_allKeys;
var AuditoryTestMidBreakMaxDuration;
var AuditoryTestMidBreakComponents;
function AuditoryTestMidBreakRoutineBegin(snapshot) {
                  return async function () {
                    TrialHandler.fromSnapshot(snapshot); // ensure that .thisN vals are up to date
                    
                    //--- Prepare to start Routine 'AuditoryTestMidBreak' ---
                    t = 0;
                    frameN = -1;
                    continueRoutine = true; // until we're told otherwise
                    // keep track of whether this Routine was forcibly ended
                    routineForceEnded = false;
                    AuditoryTestMidBreakClock.reset();
                    routineTimer.reset();
                    AuditoryTestMidBreakMaxDurationReached = false;
                    // update component parameters for each repeat
                    AuditoryTestMidBreakKey.keys = undefined;
                    AuditoryTestMidBreakKey.rt = undefined;
                    _AuditoryTestMidBreakKey_allKeys = [];
                    psychoJS.experiment.addData('AuditoryTestMidBreak.started', globalClock.getTime());
                    AuditoryTestMidBreakMaxDuration = null
                    // keep track of which components have finished
                    AuditoryTestMidBreakComponents = [];
                    AuditoryTestMidBreakComponents.push(AuditoryTestMidBreakText);
                    AuditoryTestMidBreakComponents.push(AuditoryTestMidBreakFooter);
                    AuditoryTestMidBreakComponents.push(AuditoryTestMidBreakKey);
                    
                    for (const thisComponent of AuditoryTestMidBreakComponents)
                      if ('status' in thisComponent)
                        thisComponent.status = PsychoJS.Status.NOT_STARTED;
                    return Scheduler.Event.NEXT;
                  }
                }
                
                
function AuditoryTestMidBreakRoutineEachFrame() {
                  return async function () {
                    //--- Loop for each frame of Routine 'AuditoryTestMidBreak' ---
                    // get current time
                    t = AuditoryTestMidBreakClock.getTime();
                    frameN = frameN + 1;// number of completed frames (so 0 is the first frame)
                    // update/draw components on each frame
                    
                    // *AuditoryTestMidBreakText* updates
                    if (t >= 0.0 && AuditoryTestMidBreakText.status === PsychoJS.Status.NOT_STARTED) {
                      // keep track of start time/frame for later
                      AuditoryTestMidBreakText.tStart = t;  // (not accounting for frame time here)
                      AuditoryTestMidBreakText.frameNStart = frameN;  // exact frame index
                      
                      AuditoryTestMidBreakText.setAutoDraw(true);
                    }
                    
                    
                    // if AuditoryTestMidBreakText is active this frame...
                    if (AuditoryTestMidBreakText.status === PsychoJS.Status.STARTED) {
                    }
                    
                    
                    // *AuditoryTestMidBreakFooter* updates
                    if (t >= 0.0 && AuditoryTestMidBreakFooter.status === PsychoJS.Status.NOT_STARTED) {
                      // keep track of start time/frame for later
                      AuditoryTestMidBreakFooter.tStart = t;  // (not accounting for frame time here)
                      AuditoryTestMidBreakFooter.frameNStart = frameN;  // exact frame index
                      
                      AuditoryTestMidBreakFooter.setAutoDraw(true);
                    }
                    
                    
                    // if AuditoryTestMidBreakFooter is active this frame...
                    if (AuditoryTestMidBreakFooter.status === PsychoJS.Status.STARTED) {
                    }
                    
                    
                    // *AuditoryTestMidBreakKey* updates
                    if (t >= 0.0 && AuditoryTestMidBreakKey.status === PsychoJS.Status.NOT_STARTED) {
                      // keep track of start time/frame for later
                      AuditoryTestMidBreakKey.tStart = t;  // (not accounting for frame time here)
                      AuditoryTestMidBreakKey.frameNStart = frameN;  // exact frame index
                      
                      // keyboard checking is just starting
                      psychoJS.window.callOnFlip(function() { AuditoryTestMidBreakKey.clock.reset(); });  // t=0 on next screen flip
                      psychoJS.window.callOnFlip(function() { AuditoryTestMidBreakKey.start(); }); // start on screen flip
                      psychoJS.window.callOnFlip(function() { AuditoryTestMidBreakKey.clearEvents(); });
                    }
                    
                    // if AuditoryTestMidBreakKey is active this frame...
                    if (AuditoryTestMidBreakKey.status === PsychoJS.Status.STARTED) {
                      let theseKeys = AuditoryTestMidBreakKey.getKeys({
                        keyList: typeof 'space' === 'string' ? ['space'] : 'space', 
                        waitRelease: false
                      });
                      _AuditoryTestMidBreakKey_allKeys = _AuditoryTestMidBreakKey_allKeys.concat(theseKeys);
                      if (_AuditoryTestMidBreakKey_allKeys.length > 0) {
                        AuditoryTestMidBreakKey.keys = _AuditoryTestMidBreakKey_allKeys[_AuditoryTestMidBreakKey_allKeys.length - 1].name;  // just the last key pressed
                        AuditoryTestMidBreakKey.rt = _AuditoryTestMidBreakKey_allKeys[_AuditoryTestMidBreakKey_allKeys.length - 1].rt;
                        AuditoryTestMidBreakKey.duration = _AuditoryTestMidBreakKey_allKeys[_AuditoryTestMidBreakKey_allKeys.length - 1].duration;
                        // a response ends the routine
                        continueRoutine = false;
                      }
                    }
                    
                    // check for quit (typically the Esc key)
                    if (psychoJS.experiment.experimentEnded || psychoJS.eventManager.getKeys({keyList:['escape']}).length > 0) {
                      return quitPsychoJS('The [Escape] key was pressed. Goodbye!', false);
                    }
                    
                    // check if the Routine should terminate
                    if (!continueRoutine) {  // a component has requested a forced-end of Routine
                      routineForceEnded = true;
                      return Scheduler.Event.NEXT;
                    }
                    
                    continueRoutine = false;  // reverts to True if at least one component still running
                    for (const thisComponent of AuditoryTestMidBreakComponents)
                      if ('status' in thisComponent && thisComponent.status !== PsychoJS.Status.FINISHED) {
                        continueRoutine = true;
                        break;
                      }
                    
                    // refresh the screen if continuing
                    if (continueRoutine) {
                      return Scheduler.Event.FLIP_REPEAT;
                    } else {
                      return Scheduler.Event.NEXT;
                    }
                  };
                }
                
                
function AuditoryTestMidBreakRoutineEnd(snapshot) {
                  return async function () {
                    //--- Ending Routine 'AuditoryTestMidBreak' ---
                    for (const thisComponent of AuditoryTestMidBreakComponents) {
                      if (typeof thisComponent.setAutoDraw === 'function') {
                        thisComponent.setAutoDraw(false);
                      }
                    }
                    psychoJS.experiment.addData('AuditoryTestMidBreak.stopped', globalClock.getTime());
                    // update the trial handler
                    if (currentLoop instanceof MultiStairHandler) {
                      currentLoop.addResponse(AuditoryTestMidBreakKey.corr, level);
                    }
                    psychoJS.experiment.addData('AuditoryTestMidBreakKey.keys', AuditoryTestMidBreakKey.keys);
                    if (typeof AuditoryTestMidBreakKey.keys !== 'undefined') {  // we had a response
                        psychoJS.experiment.addData('AuditoryTestMidBreakKey.rt', AuditoryTestMidBreakKey.rt);
                        psychoJS.experiment.addData('AuditoryTestMidBreakKey.duration', AuditoryTestMidBreakKey.duration);
                        routineTimer.reset();
                        }
                    
                    AuditoryTestMidBreakKey.stop();
                    // the Routine "AuditoryTestMidBreak" was not non-slip safe, so reset the non-slip timer
                    routineTimer.reset();
                    
                    // Routines running outside a loop should always advance the datafile row
                    if (currentLoop === psychoJS.experiment) {
                      psychoJS.experiment.nextEntry(snapshot);
                    }
                    return Scheduler.Event.NEXT;
                  }
                }
                
                
var AuditoryBlockBreakMaxDurationReached;
var _AuditoryBlockBreakKey_allKeys;
var AuditoryBlockBreakMaxDuration;
var AuditoryBlockBreakComponents;
function AuditoryBlockBreakRoutineBegin(snapshot) {
                  return async function () {
                    TrialHandler.fromSnapshot(snapshot); // ensure that .thisN vals are up to date
                    
                    //--- Prepare to start Routine 'AuditoryBlockBreak' ---
                    t = 0;
                    frameN = -1;
                    continueRoutine = true; // until we're told otherwise
                    // keep track of whether this Routine was forcibly ended
                    routineForceEnded = false;
                    AuditoryBlockBreakClock.reset();
                    routineTimer.reset();
                    AuditoryBlockBreakMaxDurationReached = false;
                    // update component parameters for each repeat
                    AuditoryBlockBreakText.setText(breakText);
                    AuditoryBlockBreakKey.keys = undefined;
                    AuditoryBlockBreakKey.rt = undefined;
                    _AuditoryBlockBreakKey_allKeys = [];
                    psychoJS.experiment.addData('AuditoryBlockBreak.started', globalClock.getTime());
                    AuditoryBlockBreakMaxDuration = null
                    // keep track of which components have finished
                    AuditoryBlockBreakComponents = [];
                    AuditoryBlockBreakComponents.push(AuditoryBlockBreakText);
                    AuditoryBlockBreakComponents.push(AuditoryBlockBreakFooter);
                    AuditoryBlockBreakComponents.push(AuditoryBlockBreakKey);
                    
                    for (const thisComponent of AuditoryBlockBreakComponents)
                      if ('status' in thisComponent)
                        thisComponent.status = PsychoJS.Status.NOT_STARTED;
                    return Scheduler.Event.NEXT;
                  }
                }
                
                
function AuditoryBlockBreakRoutineEachFrame() {
                  return async function () {
                    //--- Loop for each frame of Routine 'AuditoryBlockBreak' ---
                    // get current time
                    t = AuditoryBlockBreakClock.getTime();
                    frameN = frameN + 1;// number of completed frames (so 0 is the first frame)
                    // update/draw components on each frame
                    
                    // *AuditoryBlockBreakText* updates
                    if (t >= 0.0 && AuditoryBlockBreakText.status === PsychoJS.Status.NOT_STARTED) {
                      // keep track of start time/frame for later
                      AuditoryBlockBreakText.tStart = t;  // (not accounting for frame time here)
                      AuditoryBlockBreakText.frameNStart = frameN;  // exact frame index
                      
                      AuditoryBlockBreakText.setAutoDraw(true);
                    }
                    
                    
                    // if AuditoryBlockBreakText is active this frame...
                    if (AuditoryBlockBreakText.status === PsychoJS.Status.STARTED) {
                    }
                    
                    
                    // *AuditoryBlockBreakFooter* updates
                    if (t >= 0.0 && AuditoryBlockBreakFooter.status === PsychoJS.Status.NOT_STARTED) {
                      // keep track of start time/frame for later
                      AuditoryBlockBreakFooter.tStart = t;  // (not accounting for frame time here)
                      AuditoryBlockBreakFooter.frameNStart = frameN;  // exact frame index
                      
                      AuditoryBlockBreakFooter.setAutoDraw(true);
                    }
                    
                    
                    // if AuditoryBlockBreakFooter is active this frame...
                    if (AuditoryBlockBreakFooter.status === PsychoJS.Status.STARTED) {
                    }
                    
                    
                    // *AuditoryBlockBreakKey* updates
                    if (t >= 0.0 && AuditoryBlockBreakKey.status === PsychoJS.Status.NOT_STARTED) {
                      // keep track of start time/frame for later
                      AuditoryBlockBreakKey.tStart = t;  // (not accounting for frame time here)
                      AuditoryBlockBreakKey.frameNStart = frameN;  // exact frame index
                      
                      // keyboard checking is just starting
                      psychoJS.window.callOnFlip(function() { AuditoryBlockBreakKey.clock.reset(); });  // t=0 on next screen flip
                      psychoJS.window.callOnFlip(function() { AuditoryBlockBreakKey.start(); }); // start on screen flip
                      psychoJS.window.callOnFlip(function() { AuditoryBlockBreakKey.clearEvents(); });
                    }
                    
                    // if AuditoryBlockBreakKey is active this frame...
                    if (AuditoryBlockBreakKey.status === PsychoJS.Status.STARTED) {
                      let theseKeys = AuditoryBlockBreakKey.getKeys({
                        keyList: typeof 'space' === 'string' ? ['space'] : 'space', 
                        waitRelease: false
                      });
                      _AuditoryBlockBreakKey_allKeys = _AuditoryBlockBreakKey_allKeys.concat(theseKeys);
                      if (_AuditoryBlockBreakKey_allKeys.length > 0) {
                        AuditoryBlockBreakKey.keys = _AuditoryBlockBreakKey_allKeys[_AuditoryBlockBreakKey_allKeys.length - 1].name;  // just the last key pressed
                        AuditoryBlockBreakKey.rt = _AuditoryBlockBreakKey_allKeys[_AuditoryBlockBreakKey_allKeys.length - 1].rt;
                        AuditoryBlockBreakKey.duration = _AuditoryBlockBreakKey_allKeys[_AuditoryBlockBreakKey_allKeys.length - 1].duration;
                        // a response ends the routine
                        continueRoutine = false;
                      }
                    }
                    
                    // check for quit (typically the Esc key)
                    if (psychoJS.experiment.experimentEnded || psychoJS.eventManager.getKeys({keyList:['escape']}).length > 0) {
                      return quitPsychoJS('The [Escape] key was pressed. Goodbye!', false);
                    }
                    
                    // check if the Routine should terminate
                    if (!continueRoutine) {  // a component has requested a forced-end of Routine
                      routineForceEnded = true;
                      return Scheduler.Event.NEXT;
                    }
                    
                    continueRoutine = false;  // reverts to True if at least one component still running
                    for (const thisComponent of AuditoryBlockBreakComponents)
                      if ('status' in thisComponent && thisComponent.status !== PsychoJS.Status.FINISHED) {
                        continueRoutine = true;
                        break;
                      }
                    
                    // refresh the screen if continuing
                    if (continueRoutine) {
                      return Scheduler.Event.FLIP_REPEAT;
                    } else {
                      return Scheduler.Event.NEXT;
                    }
                  };
                }
                
                
function AuditoryBlockBreakRoutineEnd(snapshot) {
                  return async function () {
                    //--- Ending Routine 'AuditoryBlockBreak' ---
                    for (const thisComponent of AuditoryBlockBreakComponents) {
                      if (typeof thisComponent.setAutoDraw === 'function') {
                        thisComponent.setAutoDraw(false);
                      }
                    }
                    psychoJS.experiment.addData('AuditoryBlockBreak.stopped', globalClock.getTime());
                    // update the trial handler
                    if (currentLoop instanceof MultiStairHandler) {
                      currentLoop.addResponse(AuditoryBlockBreakKey.corr, level);
                    }
                    psychoJS.experiment.addData('AuditoryBlockBreakKey.keys', AuditoryBlockBreakKey.keys);
                    if (typeof AuditoryBlockBreakKey.keys !== 'undefined') {  // we had a response
                        psychoJS.experiment.addData('AuditoryBlockBreakKey.rt', AuditoryBlockBreakKey.rt);
                        psychoJS.experiment.addData('AuditoryBlockBreakKey.duration', AuditoryBlockBreakKey.duration);
                        routineTimer.reset();
                        }
                    
                    AuditoryBlockBreakKey.stop();
                    // the Routine "AuditoryBlockBreak" was not non-slip safe, so reset the non-slip timer
                    routineTimer.reset();
                    
                    // Routines running outside a loop should always advance the datafile row
                    if (currentLoop === psychoJS.experiment) {
                      psychoJS.experiment.nextEntry(snapshot);
                    }
                    return Scheduler.Event.NEXT;
                  }
                }
                
                
var EndPageMaxDurationReached;
var _EndPageKey_allKeys;
var EndPageMaxDuration;
var EndPageComponents;
function EndPageRoutineBegin(snapshot) {
                  return async function () {
                    TrialHandler.fromSnapshot(snapshot); // ensure that .thisN vals are up to date
                    
                    //--- Prepare to start Routine 'EndPage' ---
                    t = 0;
                    frameN = -1;
                    continueRoutine = true; // until we're told otherwise
                    // keep track of whether this Routine was forcibly ended
                    routineForceEnded = false;
                    EndPageClock.reset();
                    routineTimer.reset();
                    EndPageMaxDurationReached = false;
                    // update component parameters for each repeat
                    EndPageKey.keys = undefined;
                    EndPageKey.rt = undefined;
                    _EndPageKey_allKeys = [];
                    psychoJS.experiment.addData('EndPage.started', globalClock.getTime());
                    EndPageMaxDuration = null
                    // keep track of which components have finished
                    EndPageComponents = [];
                    EndPageComponents.push(EndPageText);
                    EndPageComponents.push(EndPageFooter);
                    EndPageComponents.push(EndPageKey);
                    
                    for (const thisComponent of EndPageComponents)
                      if ('status' in thisComponent)
                        thisComponent.status = PsychoJS.Status.NOT_STARTED;
                    return Scheduler.Event.NEXT;
                  }
                }
                
                
function EndPageRoutineEachFrame() {
                  return async function () {
                    //--- Loop for each frame of Routine 'EndPage' ---
                    // get current time
                    t = EndPageClock.getTime();
                    frameN = frameN + 1;// number of completed frames (so 0 is the first frame)
                    // update/draw components on each frame
                    
                    // *EndPageText* updates
                    if (t >= 0.0 && EndPageText.status === PsychoJS.Status.NOT_STARTED) {
                      // keep track of start time/frame for later
                      EndPageText.tStart = t;  // (not accounting for frame time here)
                      EndPageText.frameNStart = frameN;  // exact frame index
                      
                      EndPageText.setAutoDraw(true);
                    }
                    
                    
                    // if EndPageText is active this frame...
                    if (EndPageText.status === PsychoJS.Status.STARTED) {
                    }
                    
                    
                    // *EndPageFooter* updates
                    if (t >= 0.0 && EndPageFooter.status === PsychoJS.Status.NOT_STARTED) {
                      // keep track of start time/frame for later
                      EndPageFooter.tStart = t;  // (not accounting for frame time here)
                      EndPageFooter.frameNStart = frameN;  // exact frame index
                      
                      EndPageFooter.setAutoDraw(true);
                    }
                    
                    
                    // if EndPageFooter is active this frame...
                    if (EndPageFooter.status === PsychoJS.Status.STARTED) {
                    }
                    
                    
                    // *EndPageKey* updates
                    if (t >= 0.0 && EndPageKey.status === PsychoJS.Status.NOT_STARTED) {
                      // keep track of start time/frame for later
                      EndPageKey.tStart = t;  // (not accounting for frame time here)
                      EndPageKey.frameNStart = frameN;  // exact frame index
                      
                      // keyboard checking is just starting
                      psychoJS.window.callOnFlip(function() { EndPageKey.clock.reset(); });  // t=0 on next screen flip
                      psychoJS.window.callOnFlip(function() { EndPageKey.start(); }); // start on screen flip
                      psychoJS.window.callOnFlip(function() { EndPageKey.clearEvents(); });
                    }
                    
                    // if EndPageKey is active this frame...
                    if (EndPageKey.status === PsychoJS.Status.STARTED) {
                      let theseKeys = EndPageKey.getKeys({
                        keyList: typeof 'space' === 'string' ? ['space'] : 'space', 
                        waitRelease: false
                      });
                      _EndPageKey_allKeys = _EndPageKey_allKeys.concat(theseKeys);
                      if (_EndPageKey_allKeys.length > 0) {
                        EndPageKey.keys = _EndPageKey_allKeys[_EndPageKey_allKeys.length - 1].name;  // just the last key pressed
                        EndPageKey.rt = _EndPageKey_allKeys[_EndPageKey_allKeys.length - 1].rt;
                        EndPageKey.duration = _EndPageKey_allKeys[_EndPageKey_allKeys.length - 1].duration;
                        // a response ends the routine
                        continueRoutine = false;
                      }
                    }
                    
                    // check for quit (typically the Esc key)
                    if (psychoJS.experiment.experimentEnded || psychoJS.eventManager.getKeys({keyList:['escape']}).length > 0) {
                      return quitPsychoJS('The [Escape] key was pressed. Goodbye!', false);
                    }
                    
                    // check if the Routine should terminate
                    if (!continueRoutine) {  // a component has requested a forced-end of Routine
                      routineForceEnded = true;
                      return Scheduler.Event.NEXT;
                    }
                    
                    continueRoutine = false;  // reverts to True if at least one component still running
                    for (const thisComponent of EndPageComponents)
                      if ('status' in thisComponent && thisComponent.status !== PsychoJS.Status.FINISHED) {
                        continueRoutine = true;
                        break;
                      }
                    
                    // refresh the screen if continuing
                    if (continueRoutine) {
                      return Scheduler.Event.FLIP_REPEAT;
                    } else {
                      return Scheduler.Event.NEXT;
                    }
                  };
                }
                
                
function EndPageRoutineEnd(snapshot) {
                  return async function () {
                    //--- Ending Routine 'EndPage' ---
                    for (const thisComponent of EndPageComponents) {
                      if (typeof thisComponent.setAutoDraw === 'function') {
                        thisComponent.setAutoDraw(false);
                      }
                    }
                    psychoJS.experiment.addData('EndPage.stopped', globalClock.getTime());
                    // update the trial handler
                    if (currentLoop instanceof MultiStairHandler) {
                      currentLoop.addResponse(EndPageKey.corr, level);
                    }
                    psychoJS.experiment.addData('EndPageKey.keys', EndPageKey.keys);
                    if (typeof EndPageKey.keys !== 'undefined') {  // we had a response
                        psychoJS.experiment.addData('EndPageKey.rt', EndPageKey.rt);
                        psychoJS.experiment.addData('EndPageKey.duration', EndPageKey.duration);
                        routineTimer.reset();
                        }
                    
                    EndPageKey.stop();
                    // the Routine "EndPage" was not non-slip safe, so reset the non-slip timer
                    routineTimer.reset();
                    
                    // Routines running outside a loop should always advance the datafile row
                    if (currentLoop === psychoJS.experiment) {
                      psychoJS.experiment.nextEntry(snapshot);
                    }
                    return Scheduler.Event.NEXT;
                  }
                }
                
                
function importConditions(currentLoop) {
                  return async function () {
                    psychoJS.importAttributes(currentLoop.getCurrentTrial());
                    return Scheduler.Event.NEXT;
                    };
                }
                
                
async function quitPsychoJS(message, isCompleted) {
                  // Check for and save orphaned data
                  if (psychoJS.experiment.isEntryEmpty()) {
                    psychoJS.experiment.nextEntry();
                  }
                  psychoJS.window.close();
                  psychoJS.quit({message: message, isCompleted: isCompleted});
                  
                  return Scheduler.Event.QUIT;
                }
