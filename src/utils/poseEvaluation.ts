interface Keypoint {
  x: number;
  y: number;
  score?: number;
  name?: string;
}

interface Pose {
  id: number;
  name: string;
  english_name: string;
  rules: any;
  corrections: any;
}

export interface PoseEvaluation {
  detectedPose: string;
  isCorrect: boolean;
  feedback: string[];
  confidence: number;
}

// MoveNet keypoint indices
const KEYPOINT_DICT = {
  nose: 0,
  left_eye: 1,
  right_eye: 2,
  left_ear: 3,
  right_ear: 4,
  left_shoulder: 5,
  right_shoulder: 6,
  left_elbow: 7,
  right_elbow: 8,
  left_wrist: 9,
  right_wrist: 10,
  left_hip: 11,
  right_hip: 12,
  left_knee: 13,
  right_knee: 14,
  left_ankle: 15,
  right_ankle: 16
};

// Helper functions for pose analysis
const getDistance = (point1: Keypoint, point2: Keypoint): number => {
  return Math.sqrt(Math.pow(point1.x - point2.x, 2) + Math.pow(point1.y - point2.y, 2));
};

const getAngle = (point1: Keypoint, point2: Keypoint, point3: Keypoint): number => {
  const angle1 = Math.atan2(point1.y - point2.y, point1.x - point2.x);
  const angle2 = Math.atan2(point3.y - point2.y, point3.x - point2.x);
  let angle = Math.abs(angle1 - angle2) * (180 / Math.PI);
  if (angle > 180) angle = 360 - angle;
  return angle;
};

const getBodyHeight = (keypoints: Keypoint[]): number => {
  const nose = keypoints[KEYPOINT_DICT.nose];
  const leftAnkle = keypoints[KEYPOINT_DICT.left_ankle];
  const rightAnkle = keypoints[KEYPOINT_DICT.right_ankle];
  const avgAnkle = {
    x: (leftAnkle.x + rightAnkle.x) / 2,
    y: (leftAnkle.y + rightAnkle.y) / 2
  };
  return getDistance(nose, avgAnkle);
};

const isKeypointVisible = (keypoint: Keypoint, threshold: number = 0.3): boolean => {
  return keypoint.score ? keypoint.score > threshold : true;
};

// Pose-specific evaluation functions
const evaluatePranamasana = (keypoints: Keypoint[]): PoseEvaluation => {
  const leftWrist = keypoints[KEYPOINT_DICT.left_wrist];
  const rightWrist = keypoints[KEYPOINT_DICT.right_wrist];
  const leftShoulder = keypoints[KEYPOINT_DICT.left_shoulder];
  const rightShoulder = keypoints[KEYPOINT_DICT.right_shoulder];
  const leftAnkle = keypoints[KEYPOINT_DICT.left_ankle];
  const rightAnkle = keypoints[KEYPOINT_DICT.right_ankle];

  const feedback: string[] = [];
  let isCorrect = true;

  // Check if hands are together (prayer position)
  const wristDistance = getDistance(leftWrist, rightWrist);
  const bodyHeight = getBodyHeight(keypoints);
  const normalizedWristDistance = wristDistance / bodyHeight;

  if (normalizedWristDistance > 0.08) {
    feedback.push("Bring your palms closer together in prayer position");
    isCorrect = false;
  }

  // Check if feet are together
  const ankleDistance = getDistance(leftAnkle, rightAnkle);
  const normalizedAnkleDistance = ankleDistance / bodyHeight;

  if (normalizedAnkleDistance > 0.15) {
    feedback.push("Keep your feet closer together");
    isCorrect = false;
  }

  // Check shoulder alignment
  const shoulderHeight = Math.abs(leftShoulder.y - rightShoulder.y);
  const normalizedShoulderHeight = shoulderHeight / bodyHeight;

  if (normalizedShoulderHeight > 0.05) {
    feedback.push("Keep your shoulders level");
    isCorrect = false;
  }

  return {
    detectedPose: "Pranamasana",
    isCorrect,
    feedback,
    confidence: isCorrect ? 0.9 : 0.6
  };
};

const evaluateHastaUttanasana = (keypoints: Keypoint[]): PoseEvaluation => {
  const leftWrist = keypoints[KEYPOINT_DICT.left_wrist];
  const rightWrist = keypoints[KEYPOINT_DICT.right_wrist];
  const leftShoulder = keypoints[KEYPOINT_DICT.left_shoulder];
  const rightShoulder = keypoints[KEYPOINT_DICT.right_shoulder];
  const leftElbow = keypoints[KEYPOINT_DICT.left_elbow];
  const rightElbow = keypoints[KEYPOINT_DICT.right_elbow];
  const nose = keypoints[KEYPOINT_DICT.nose];

  const feedback: string[] = [];
  let isCorrect = true;

  // Check if arms are raised overhead
  const avgWristY = (leftWrist.y + rightWrist.y) / 2;
  const avgShoulderY = (leftShoulder.y + rightShoulder.y) / 2;

  if (avgWristY > avgShoulderY - 50) {
    feedback.push("Raise your arms higher overhead");
    isCorrect = false;
  }

  // Check if arms are straight
  const leftArmAngle = getAngle(leftWrist, leftElbow, leftShoulder);
  const rightArmAngle = getAngle(rightWrist, rightElbow, rightShoulder);

  if (leftArmAngle < 160 || rightArmAngle < 160) {
    feedback.push("Straighten your arms completely");
    isCorrect = false;
  }

  return {
    detectedPose: "Hasta Uttanasana",
    isCorrect,
    feedback,
    confidence: isCorrect ? 0.9 : 0.7
  };
};

const evaluatePadahastasana = (keypoints: Keypoint[]): PoseEvaluation => {
  const leftWrist = keypoints[KEYPOINT_DICT.left_wrist];
  const rightWrist = keypoints[KEYPOINT_DICT.right_wrist];
  const leftAnkle = keypoints[KEYPOINT_DICT.left_ankle];
  const rightAnkle = keypoints[KEYPOINT_DICT.right_ankle];
  const leftKnee = keypoints[KEYPOINT_DICT.left_knee];
  const rightKnee = keypoints[KEYPOINT_DICT.right_knee];
  const leftHip = keypoints[KEYPOINT_DICT.left_hip];
  const rightHip = keypoints[KEYPOINT_DICT.right_hip];

  const feedback: string[] = [];
  let isCorrect = true;

  // Check if hands are near feet
  const avgWrist = { x: (leftWrist.x + rightWrist.x) / 2, y: (leftWrist.y + rightWrist.y) / 2 };
  const avgAnkle = { x: (leftAnkle.x + rightAnkle.x) / 2, y: (leftAnkle.y + rightAnkle.y) / 2 };
  const handFootDistance = getDistance(avgWrist, avgAnkle);
  const bodyHeight = getBodyHeight(keypoints);

  if (handFootDistance / bodyHeight > 0.4) {
    feedback.push("Bring your hands closer to your feet");
    isCorrect = false;
  }

  // Check if legs are straight
  const leftLegAngle = getAngle(leftAnkle, leftKnee, leftHip);
  const rightLegAngle = getAngle(rightAnkle, rightKnee, rightHip);

  if (leftLegAngle < 160 || rightLegAngle < 160) {
    feedback.push("Keep your legs straight");
    isCorrect = false;
  }

  return {
    detectedPose: "Padahastasana",
    isCorrect,
    feedback,
    confidence: isCorrect ? 0.8 : 0.6
  };
};

// Main evaluation function
export const evaluatePose = (keypoints: Keypoint[], currentPose: Pose): PoseEvaluation => {
  if (!keypoints || keypoints.length === 0) {
    return {
      detectedPose: "No pose detected",
      isCorrect: false,
      feedback: ["Please ensure you're visible in the camera"],
      confidence: 0
    };
  }

  // Filter out low-confidence keypoints
  const visibleKeypoints = keypoints.filter(kp => isKeypointVisible(kp));
  
  if (visibleKeypoints.length < 10) {
    return {
      detectedPose: "Incomplete pose detected",
      isCorrect: false,
      feedback: ["Please step back so your full body is visible"],
      confidence: 0
    };
  }

  // Evaluate based on current pose
  switch (currentPose.name) {
    case "Pranamasana":
      return evaluatePranamasana(keypoints);
    
    case "Hasta Uttanasana":
      return evaluateHastaUttanasana(keypoints);
    
    case "Padahastasana":
      return evaluatePadahastasana(keypoints);
    
    // Add more pose evaluations as needed
    default:
      return {
        detectedPose: currentPose.name,
        isCorrect: true,
        feedback: [`Hold ${currentPose.name} pose - evaluation in progress`],
        confidence: 0.5
      };
  }
};
