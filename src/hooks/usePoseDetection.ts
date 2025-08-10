import { useState, useEffect, useCallback, useRef } from 'react';
import * as tf from '@tensorflow/tfjs';
import * as poseDetection from '@tensorflow-models/pose-detection';
import { evaluatePose } from '../utils/poseEvaluation';

interface Pose {
  id: number;
  name: string;
  english_name: string;
  instruction: string;
  rules: any;
  corrections: any;
}

export const usePoseDetection = (
  currentPose: Pose | null,
  speak: (text: string) => void
) => {
  const [detector, setDetector] = useState<poseDetection.PoseDetector | null>(null);
  const [isModelLoaded, setIsModelLoaded] = useState(false);
  const [detectedPose, setDetectedPose] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState(false);
  const [feedback, setFeedback] = useState<string[]>([]);
  const [keypoints, setKeypoints] = useState<any[]>([]);
  
  const animationRef = useRef<number>();
  const lastFeedbackTime = useRef<number>(0);
  const currentVideoRef = useRef<HTMLVideoElement | null>(null);

  // Initialize TensorFlow.js and MoveNet model
  useEffect(() => {
    const initializeModel = async () => {
      try {
        // Set TensorFlow.js backend
        await tf.ready();
        console.log('TensorFlow.js is ready');

        // Create MoveNet detector
        const detectorConfig = {
          modelType: poseDetection.movenet.modelType.SINGLEPOSE_LIGHTNING
        };
        
        const poseDetector = await poseDetection.createDetector(
          poseDetection.SupportedModels.MoveNet,
          detectorConfig
        );
        
        setDetector(poseDetector);
        setIsModelLoaded(true);
        console.log('MoveNet model loaded successfully');
      } catch (error) {
        console.error('Error initializing pose detection:', error);
      }
    };

    initializeModel();
  }, []);

  // Detect poses from video frame
  const detectPose = useCallback(async (video: HTMLVideoElement) => {
    if (!detector || !video || video.videoWidth === 0) return;

    try {
      const poses = await detector.estimatePoses(video);
      
      if (poses.length > 0) {
        const pose = poses[0];
        setKeypoints(pose.keypoints);
        
        if (currentPose) {
          const evaluation = evaluatePose(pose.keypoints, currentPose);
          setDetectedPose(evaluation.detectedPose);
          setIsCorrect(evaluation.isCorrect);
          setFeedback(evaluation.feedback);
          
          // Provide voice feedback (throttled)
          const now = Date.now();
          if (now - lastFeedbackTime.current > 3000) { // Every 3 seconds
            if (!evaluation.isCorrect && evaluation.feedback.length > 0) {
              const randomFeedback = evaluation.feedback[
                Math.floor(Math.random() * evaluation.feedback.length)
              ];
              speak(randomFeedback);
              lastFeedbackTime.current = now;
            } else if (evaluation.isCorrect) {
              speak(`Great! You're in ${currentPose.name}`);
              lastFeedbackTime.current = now;
            }
          }
        }
      }
    } catch (error) {
      console.error('Error detecting pose:', error);
    }
  }, [detector, currentPose, speak]);

  // Start pose detection
  const startDetection = useCallback((video?: HTMLVideoElement) => {
    if (video) {
      currentVideoRef.current = video;
    }
    
    const runDetection = async () => {
      if (currentVideoRef.current) {
        await detectPose(currentVideoRef.current);
      }
      animationRef.current = requestAnimationFrame(runDetection);
    };
    
    if (isModelLoaded) {
      runDetection();
    }
  }, [detectPose, isModelLoaded]);

  // Stop pose detection
  const stopDetection = useCallback(() => {
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }
    setDetectedPose(null);
    setIsCorrect(false);
    setFeedback([]);
    setKeypoints([]);
  }, []);

  // Handle video frame updates
  const onVideoFrame = useCallback((video: HTMLVideoElement) => {
    currentVideoRef.current = video;
    if (isModelLoaded && !animationRef.current) {
      startDetection();
    }
  }, [isModelLoaded, startDetection]);

  return {
    detector,
    isModelLoaded,
    detectedPose,
    isCorrect,
    feedback,
    keypoints,
    startDetection,
    stopDetection,
    onVideoFrame
  };
};
