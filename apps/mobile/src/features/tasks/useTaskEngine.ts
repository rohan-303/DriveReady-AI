import { useEffect, useMemo, useRef, useState } from "react";
import type { TrialEvent } from "@driveready/contracts";
import { taskDefinitions } from "./taskDefinitions";
import type { TaskDefinition } from "./taskTypes";

export function useTaskEngine() {
  const [taskIndex, setTaskIndex] = useState(0);
  const [trialIndex, setTrialIndex] = useState(0);
  const [visibleStimulus, setVisibleStimulus] = useState(false);
  const [taskEvents, setTaskEvents] = useState<TrialEvent[]>([]);
  const [phase, setPhase] = useState<"intro" | "delay" | "stimulus" | "complete">("intro");
  const stimulusStartRef = useRef<number>(0);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const activeCycleRef = useRef(0);
  const responseHandledRef = useRef(false);

  const task = taskDefinitions[taskIndex] as TaskDefinition | undefined;
  const trial = task?.trials[trialIndex];
  const now = () => globalThis.performance?.now?.() ?? Date.now();

  const clearTimer = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  };

  const pushEvent = (event: TrialEvent) => setTaskEvents((current) => [...current, event]);

  const advanceTrial = () => {
    clearTimer();
    responseHandledRef.current = false;
    setVisibleStimulus(false);
    if (!task) {
      return;
    }
    if (trialIndex < task.trials.length - 1) {
      setTrialIndex((current) => current + 1);
      setPhase("delay");
      return;
    }
    if (taskIndex < taskDefinitions.length - 1) {
      setTaskIndex((current) => current + 1);
      setTrialIndex(0);
      setPhase("intro");
      return;
    }
    setPhase("complete");
  };

  useEffect(() => {
    clearTimer();
    if (!task || !trial || phase === "intro" || phase === "complete") {
      return;
    }

    if (phase === "delay") {
      const cycle = activeCycleRef.current + 1;
      activeCycleRef.current = cycle;
      setVisibleStimulus(false);
      timeoutRef.current = setTimeout(() => {
        if (activeCycleRef.current !== cycle) {
          return;
        }
        stimulusStartRef.current = now();
        responseHandledRef.current = false;
        setVisibleStimulus(true);
        setPhase("stimulus");

        timeoutRef.current = setTimeout(() => {
          if (activeCycleRef.current !== cycle || responseHandledRef.current) {
            return;
          }
          responseHandledRef.current = true;
          pushEvent({
            taskType: task.type,
            trialIndex: trial.index,
            eventType: "timeout",
            stimulusType: trial.stimulusType,
            expectedResponse: trial.expectedResponse,
            actualResponse: false,
            correct: !trial.expectedResponse,
            latencyMs: null,
            eventTsMs: Date.now(),
            payload: trial.meta,
          });
          advanceTrial();
        }, trial.timeoutMs);
      }, trial.stimulusDelayMs ?? 300);
    }

    return clearTimer;
  }, [phase, task, trial]);

  const startTask = () => setPhase("delay");

  const handlePress = () => {
    if (!task || !trial) {
      return;
    }

    if (phase === "delay") {
      if (responseHandledRef.current) {
        return;
      }
      responseHandledRef.current = true;
      pushEvent({
        taskType: task.type,
        trialIndex: trial.index,
        eventType: "false_start",
        stimulusType: trial.stimulusType,
        expectedResponse: false,
        actualResponse: true,
        correct: false,
        latencyMs: null,
        eventTsMs: Date.now(),
        payload: trial.meta,
      });
      advanceTrial();
      return;
    }

    if (phase !== "stimulus") {
      return;
    }
    if (responseHandledRef.current) {
      return;
    }
    responseHandledRef.current = true;

    pushEvent({
      taskType: task.type,
      trialIndex: trial.index,
      eventType: "response",
      stimulusType: trial.stimulusType,
      expectedResponse: trial.expectedResponse,
      actualResponse: true,
      correct: trial.expectedResponse,
      latencyMs: Math.max(0, Math.round(now() - stimulusStartRef.current)),
      eventTsMs: Date.now(),
      payload: trial.meta,
    });
    advanceTrial();
  };

  const skipNoGo = () => {
    if (!task || !trial || phase !== "stimulus" || trial.expectedResponse) {
      return;
    }
    if (responseHandledRef.current) {
      return;
    }
    responseHandledRef.current = true;
    pushEvent({
      taskType: task.type,
      trialIndex: trial.index,
      eventType: "withhold",
      stimulusType: trial.stimulusType,
      expectedResponse: false,
      actualResponse: false,
      correct: true,
      latencyMs: null,
      eventTsMs: Date.now(),
      payload: trial.meta,
    });
    advanceTrial();
  };

  return useMemo(
    () => ({
      task,
      trial,
      taskIndex,
      phase,
      visibleStimulus,
      taskEvents,
      startTask,
      handlePress,
      skipNoGo,
      isFinished: phase === "complete",
      progress: task ? (trialIndex + 1) / task.trials.length : 0,
    }),
    [task, trial, taskIndex, phase, visibleStimulus, taskEvents, trialIndex],
  );
}
