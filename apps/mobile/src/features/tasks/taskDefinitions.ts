import type { TaskDefinition } from "./taskTypes";

const reactionTrials = Array.from({ length: 7 }, (_, index) => ({
  index,
  stimulusType: "green pulse",
  expectedResponse: true,
  stimulusDelayMs: 1200 + ((index * 273) % 900),
  timeoutMs: 1100,
}));

const goNoGoTrials = Array.from({ length: 20 }, (_, index) => {
  const expectedResponse = index % 5 !== 0;
  return {
    index,
    stimulusType: expectedResponse ? "go circle" : "no-go square",
    expectedResponse,
    timeoutMs: 700,
  };
});

const sustainedTrials = Array.from({ length: 24 }, (_, index) => {
  const expectedResponse = index % 6 === 0;
  return {
    index,
    stimulusType: expectedResponse ? "rare star" : "standard dot",
    expectedResponse,
    timeoutMs: 850,
  };
});

export const taskDefinitions: TaskDefinition[] = [
  {
    type: "reaction",
    title: "Reaction Stability",
    subtitle: "Tap as soon as the pulse appears. Avoid tapping early.",
    trials: reactionTrials,
  },
  {
    type: "go_no_go",
    title: "Attention Control",
    subtitle: "Tap for circles. Hold for squares.",
    trials: goNoGoTrials,
  },
  {
    type: "sustained_attention",
    title: "Sustained Focus",
    subtitle: "Respond only when the rare star appears.",
    trials: sustainedTrials,
  },
];
