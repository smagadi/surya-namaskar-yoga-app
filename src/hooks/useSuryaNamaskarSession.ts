import { useState, useCallback } from 'react';
import poseRules from '../pose_rules.json';

interface Pose {
  id: number;
  name: string;
  english_name: string;
  instruction: string;
  rules: any;
  corrections: any;
}

interface AsanaResult {
  id: number;
  name: string;
  english_name: string;
  timeSpent: number;
  corrections: number;
  accuracy: number;
  improvements: string[];
}

interface SessionData {
  asanas: AsanaResult[];
  totalTime: number;
  overallAccuracy: number;
  totalCorrections: number;
}

export const useSuryaNamaskarSession = () => {
  const [currentPoseIndex, setCurrentPoseIndex] = useState(0);
  const [sessionData, setSessionData] = useState<SessionData>({
    asanas: [],
    totalTime: 0,
    overallAccuracy: 0,
    totalCorrections: 0
  });
  const [sessionStartTime, setSessionStartTime] = useState<number | null>(null);
  const [poseStartTime, setPoseStartTime] = useState<number | null>(null);
  const [poseStats, setPoseStats] = useState<{
    corrections: number;
    correctTime: number;
    totalTime: number;
  }>({
    corrections: 0,
    correctTime: 0,
    totalTime: 0
  });

  const poses: Pose[] = poseRules.surya_namaskar_poses;
  const currentPose = poses[currentPoseIndex] || null;
  const isSessionComplete = currentPoseIndex >= poses.length;

  const startSession = useCallback(() => {
    const now = Date.now();
    setSessionStartTime(now);
    setPoseStartTime(now);
    setCurrentPoseIndex(0);
    setPoseStats({
      corrections: 0,
      correctTime: 0,
      totalTime: 0
    });
    setSessionData({
      asanas: [],
      totalTime: 0,
      overallAccuracy: 0,
      totalCorrections: 0
    });
  }, []);

  const recordCorrection = useCallback(() => {
    setPoseStats(prev => ({
      ...prev,
      corrections: prev.corrections + 1
    }));
  }, []);

  const recordCorrectPose = useCallback((duration: number) => {
    setPoseStats(prev => ({
      ...prev,
      correctTime: prev.correctTime + duration
    }));
  }, []);

  const nextPose = useCallback(() => {
    if (!poseStartTime || !currentPose) return;

    const now = Date.now();
    const totalPoseTime = now - poseStartTime;
    const accuracy = poseStats.totalTime > 0 
      ? (poseStats.correctTime / poseStats.totalTime) * 100 
      : 0;

    // Generate improvements based on performance
    const improvements: string[] = [];
    if (accuracy < 60) {
      improvements.push(`Focus on proper alignment in ${currentPose.name}`);
    }
    if (poseStats.corrections > 3) {
      improvements.push("Take more time to adjust your posture before moving");
    }
    if (totalPoseTime < 3000) {
      improvements.push("Hold the pose longer to build stability");
    }

    const asanaResult: AsanaResult = {
      id: currentPose.id,
      name: currentPose.name,
      english_name: currentPose.english_name,
      timeSpent: Math.round(totalPoseTime / 1000),
      corrections: poseStats.corrections,
      accuracy: Math.round(accuracy),
      improvements
    };

    setSessionData(prev => ({
      ...prev,
      asanas: [...prev.asanas, asanaResult],
      totalCorrections: prev.totalCorrections + poseStats.corrections
    }));

    // Move to next pose
    setCurrentPoseIndex(prev => prev + 1);
    setPoseStartTime(now);
    setPoseStats({
      corrections: 0,
      correctTime: 0,
      totalTime: 0
    });
  }, [poseStartTime, currentPose, poseStats]);

  const endSession = useCallback(() => {
    if (!sessionStartTime) return;

    const totalSessionTime = Date.now() - sessionStartTime;
    const overallAccuracy = sessionData.asanas.length > 0
      ? sessionData.asanas.reduce((sum, asana) => sum + asana.accuracy, 0) / sessionData.asanas.length
      : 0;

    setSessionData(prev => ({
      ...prev,
      totalTime: Math.round(totalSessionTime / 1000),
      overallAccuracy: Math.round(overallAccuracy)
    }));

    setSessionStartTime(null);
    setPoseStartTime(null);
  }, [sessionStartTime, sessionData.asanas]);

  const resetSession = useCallback(() => {
    setCurrentPoseIndex(0);
    setSessionStartTime(null);
    setPoseStartTime(null);
    setPoseStats({
      corrections: 0,
      correctTime: 0,
      totalTime: 0
    });
    setSessionData({
      asanas: [],
      totalTime: 0,
      overallAccuracy: 0,
      totalCorrections: 0
    });
  }, []);

  return {
    currentPose,
    currentPoseIndex,
    poses,
    sessionData,
    isSessionComplete,
    startSession,
    nextPose,
    endSession,
    resetSession,
    recordCorrection,
    recordCorrectPose
  };
};
