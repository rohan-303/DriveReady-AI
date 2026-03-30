import type { TaskType, TrialEvent } from "@driveready/contracts";

export interface TaskTrialDefinition {
  index: number;
  stimulusType: string;
  expectedResponse: boolean;
  stimulusDelayMs?: number;
  timeoutMs: number;
  meta?: Record<string, unknown>;
}

export interface TaskDefinition {
  type: TaskType;
  title: string;
  subtitle: string;
  trials: TaskTrialDefinition[];
}

export interface TaskEngineSnapshot {
  task: TaskDefinition;
  currentTrial: TaskTrialDefinition | null;
  currentIndex: number;
  events: TrialEvent[];
  startedAtMs: number;
}
