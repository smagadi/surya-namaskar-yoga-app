import { useCallback, useRef, useState, useEffect } from 'react';
import * as tf from '@tensorflow/tfjs';
import '@tensorflow/tfjs-backend-webgl';

export interface PositionFeedback {
  isWellPositioned: boolean;
  feedback: Array<{
    type: 'distance' | 'position' | 'visibility';
    message: string;
    priority: number; // 1 = highest priority
  }>;
}

export function usePositionDetection(speakFn?: (text: string) => void, requireFullBody: boolean = false) {
  const [model, setModel] = useState<any>(null);
  const [currentPositionFeedback, setCurrentPositionFeedback] = useState<PositionFeedback | null>(null);
  const [isDetecting, setIsDetecting] = useState(false);
  const lastVoiceFeedbackRef = useRef<number>(0);
  const VOICE_THROTTLE_MS = 8000; // Speak every 8-12 seconds

  // Initialize the model
  useEffect(() => {
    const initModel = async () => {
      try {
        await tf.ready();
        const poseDetection = await import('@tensorflow-models/pose-detection');
        const detector = await poseDetection.createDetector(
          poseDetection.SupportedModels.MoveNet,
          { modelType: poseDetection.movenet.modelType.SINGLEPOSE_LIGHTNING }
        );
        setModel(detector);
      } catch (error) {
        console.error('Failed to load pose detection model:', error);
      }
    };

    initModel();
  }, []);

  const analyzePersonPosition = useCallback((keypoints: any[]) => {
    const now = Date.now();
    const feedback: PositionFeedback['feedback'] = [];
    
    // Get key body parts with different thresholds - lower thresholds for feet/ankles
    const head = keypoints.find(kp => (kp.name === 'nose' || kp.name === 'left_eye' || kp.name === 'right_eye') && kp.score > 0.2);
    const shoulders = keypoints.filter(kp => (kp.name === 'left_shoulder' || kp.name === 'right_shoulder') && kp.score > 0.2);
    const feet = keypoints.filter(kp => (kp.name === 'left_ankle' || kp.name === 'right_ankle') && kp.score > 0.1); // Lower threshold for feet
    const knees = keypoints.filter(kp => (kp.name === 'left_knee' || kp.name === 'right_knee') && kp.score > 0.15); // Backup for legs

    const hasAnyHead = head !== undefined;
    const hasAnyShoulders = shoulders.length > 0;
    const hasAnyFeet = feet.length > 0;
    const hasAnyKnees = knees.length > 0;

    // Debug logging to see what's being detected
    console.log('Detection Status:', {
      head: hasAnyHead,
      shoulders: hasAnyShoulders, 
      feet: hasAnyFeet,
      knees: hasAnyKnees,
      feetScores: feet.map(f => f.score),
      kneeScores: knees.map(k => k.score)
    });

    let isWellPositioned = false;

    if (requireFullBody) {
      // YOGA SESSION MODE: Need full body for pose detection
      if (!hasAnyHead) {
        feedback.push({
          type: 'visibility',
          message: 'I need to see your head for pose guidance',
          priority: 1
        });
      }

      if (!hasAnyFeet && !hasAnyKnees) {
        feedback.push({
          type: 'distance',
          message: 'Please step back so I can see your legs for the yoga poses',
          priority: 1
        });
      } else if (!hasAnyFeet && hasAnyKnees) {
        feedback.push({
          type: 'distance',
          message: 'I can see your knees. Try stepping back a bit more so I can see your feet',
          priority: 2
        });
      }

      if (!hasAnyShoulders) {
        feedback.push({
          type: 'visibility',
          message: 'Please position yourself so I can see your arms and shoulders',
          priority: 2
        });
      }

      // For yoga session: need head, shoulders, AND feet/knees for full body
      // Use feet if clearly visible, otherwise accept knees as backup for height variations
      const hasLowerBody = hasAnyFeet || hasAnyKnees;
      isWellPositioned = hasAnyHead && hasAnyShoulders && hasLowerBody;
      
      if (isWellPositioned && speakFn && now - lastVoiceFeedbackRef.current > VOICE_THROTTLE_MS) {
        const bodyVisibility = hasAnyFeet ? "Perfect! I can see your full body" : "Good! I can see your body well enough";
        speakFn(`${bodyVisibility}. Ready for yoga poses!`);
        lastVoiceFeedbackRef.current = now;
      }
    } else {
      // INITIAL SETUP MODE: Just need basic visibility
      if (!hasAnyHead) {
        feedback.push({
          type: 'visibility',
          message: 'Can you move so I can see your face?',
          priority: 1
        });
      }

      // Just need head and shoulders for initial setup
      isWellPositioned = hasAnyHead && hasAnyShoulders;

      if (isWellPositioned && speakFn && now - lastVoiceFeedbackRef.current > VOICE_THROTTLE_MS) {
        speakFn("Great! I can see you. When you start the session, please step back so I can see your full body for the yoga poses.");
        lastVoiceFeedbackRef.current = now;
      }
    }

    const positionFeedback: PositionFeedback = {
      isWellPositioned,
      feedback: feedback.sort((a, b) => a.priority - b.priority)
    };

    // Voice feedback for issues
    if (speakFn && !isWellPositioned && feedback.length > 0 && now - lastVoiceFeedbackRef.current > VOICE_THROTTLE_MS) {
      speakFn(feedback[0].message);
      lastVoiceFeedbackRef.current = now;
    }

    return positionFeedback;
  }, [speakFn, requireFullBody]);

  const detectPosition = useCallback(async (video: HTMLVideoElement) => {
    if (!model || !isDetecting) return;

    try {
      const poses = await model.estimatePoses(video);
      
      if (poses && poses.length > 0 && poses[0].keypoints) {
        const feedback = analyzePersonPosition(poses[0].keypoints);
        setCurrentPositionFeedback(feedback);
      }
    } catch (error) {
      console.error('Position detection error:', error);
    }
  }, [model, isDetecting, analyzePersonPosition]);

  const onVideoFrame = useCallback((video: HTMLVideoElement) => {
    detectPosition(video);
  }, [detectPosition]);

  const startPositionDetection = useCallback(() => {
    setIsDetecting(true);
  }, []);

  const stopPositionDetection = useCallback(() => {
    setIsDetecting(false);
    setCurrentPositionFeedback(null);
  }, []);

  return {
    currentPositionFeedback,
    startPositionDetection,
    stopPositionDetection,
    onVideoFrame,
  };
}
