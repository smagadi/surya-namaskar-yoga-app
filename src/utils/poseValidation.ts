// Enhanced pose validation with camera angle recommendations
import { Pose } from '@tensorflow-models/pose-detection';

export interface PoseValidationResult {
  isCorrect: boolean;
  feedback: string[];
  cameraAngleRecommendation?: 'front' | 'side' | 'diagonal';
  confidence: number;
  corrections: string[];
}

export interface SuryaNamaskarPose {
  id: number;
  name: string;
  sanskrit: string;
  optimalCameraAngle: 'front' | 'side' | 'diagonal';
  frontViewCapable: boolean;
  keyValidations: string[];
}

// Surya Namaskar sequence with camera angle requirements
export const suryaNamaskarSequence: SuryaNamaskarPose[] = [
  {
    id: 1,
    name: "Prayer Pose",
    sanskrit: "Pranamasana",
    optimalCameraAngle: 'front',
    frontViewCapable: true,
    keyValidations: ['hands_together', 'centered_stance', 'straight_spine']
  },
  {
    id: 2,
    name: "Raised Arms Pose",
    sanskrit: "Urdhva Hastasana",
    optimalCameraAngle: 'side', // Better for back arch detection
    frontViewCapable: false,
    keyValidations: ['arms_overhead', 'back_arch', 'chest_open']
  },
  {
    id: 3,
    name: "Standing Forward Bend",
    sanskrit: "Uttanasana",
    optimalCameraAngle: 'side', // Essential for forward fold validation
    frontViewCapable: false,
    keyValidations: ['forward_fold', 'straight_legs', 'spine_elongation']
  },
  {
    id: 4,
    name: "Half Forward Bend",
    sanskrit: "Ardha Uttanasana",
    optimalCameraAngle: 'side',
    frontViewCapable: false,
    keyValidations: ['flat_back', 'hands_on_shins', 'hip_hinge']
  },
  {
    id: 5,
    name: "Low Lunge",
    sanskrit: "Anjaneyasana",
    optimalCameraAngle: 'diagonal', // Can see both leg positions
    frontViewCapable: true,
    keyValidations: ['front_knee_90', 'back_leg_straight', 'torso_upright']
  },
  {
    id: 6,
    name: "Plank Pose",
    sanskrit: "Phalakasana",
    optimalCameraAngle: 'side',
    frontViewCapable: false,
    keyValidations: ['straight_line', 'core_engaged', 'shoulders_over_wrists']
  },
  {
    id: 7,
    name: "Four-Limbed Staff",
    sanskrit: "Chaturanga Dandasana",
    optimalCameraAngle: 'side',
    frontViewCapable: false,
    keyValidations: ['low_push_up', 'elbows_close', 'straight_body']
  },
  {
    id: 8,
    name: "Upward Facing Dog",
    sanskrit: "Urdhva Mukha Svanasana",
    optimalCameraAngle: 'side',
    frontViewCapable: false,
    keyValidations: ['chest_lifted', 'legs_off_ground', 'open_shoulders']
  },
  {
    id: 9,
    name: "Downward Facing Dog",
    sanskrit: "Adho Mukha Svanasana",
    optimalCameraAngle: 'side',
    frontViewCapable: false,
    keyValidations: ['inverted_v', 'straight_arms', 'heels_reaching']
  }
];

export class PoseValidator {
  // Validate poses that work well from front view
  static validateFrontViewPose(pose: Pose, targetPose: SuryaNamaskarPose): PoseValidationResult {
    const keypoints = pose.keypoints;
    const feedback: string[] = [];
    const corrections: string[] = [];
    let confidence = 0;

    if (!targetPose.frontViewCapable) {
      return {
        isCorrect: false,
        feedback: [`${targetPose.name} requires side view for accurate validation`],
        cameraAngleRecommendation: targetPose.optimalCameraAngle,
        confidence: 0,
        corrections: ['Please turn to show your side profile for better pose analysis']
      };
    }

    // Validate based on pose type
    switch (targetPose.id) {
      case 1: // Prayer Pose
        confidence = this.validatePrayerPose(keypoints, feedback, corrections);
        break;
      case 5: // Low Lunge (partially validatable from front)
        confidence = this.validateLungeFrontView(keypoints, feedback, corrections);
        break;
      default:
        confidence = 0.3;
        feedback.push('Basic positioning detected');
    }

    return {
      isCorrect: confidence > 0.7,
      feedback,
      cameraAngleRecommendation: confidence < 0.5 ? targetPose.optimalCameraAngle : 'front',
      confidence,
      corrections
    };
  }

  // Enhanced validation for Prayer Pose from front view
  private static validatePrayerPose(keypoints: any[], feedback: string[], corrections: string[]): number {
    const leftWrist = keypoints.find(kp => kp.name === 'left_wrist');
    const rightWrist = keypoints.find(kp => kp.name === 'right_wrist');
    const leftShoulder = keypoints.find(kp => kp.name === 'left_shoulder');
    const rightShoulder = keypoints.find(kp => kp.name === 'right_shoulder');
    const nose = keypoints.find(kp => kp.name === 'nose');

    let score = 0;
    const minConfidence = 0.3;

    // Check if hands are together (prayer position)
    if (leftWrist && rightWrist && leftWrist.score > minConfidence && rightWrist.score > minConfidence) {
      const handsDistance = Math.abs(leftWrist.x - rightWrist.x);
      const frameWidth = 640; // Assuming standard width
      const handsThreshold = frameWidth * 0.08; // 8% of frame width

      if (handsDistance < handsThreshold) {
        score += 0.4;
        feedback.push('✓ Hands are together in prayer position');
      } else {
        corrections.push('Bring your palms together at your heart center');
        feedback.push('⚠ Bring your hands closer together');
      }
    }

    // Check if hands are at heart level
    if (leftWrist && rightWrist && leftShoulder && rightShoulder && nose) {
      const avgWristY = (leftWrist.y + rightWrist.y) / 2;
      const avgShoulderY = (leftShoulder.y + rightShoulder.y) / 2;
      const heartLevel = avgShoulderY + (nose.y - avgShoulderY) * 0.3;

      if (Math.abs(avgWristY - heartLevel) < 50) {
        score += 0.3;
        feedback.push('✓ Hands are at heart level');
      } else if (avgWristY < heartLevel) {
        corrections.push('Lower your hands to heart center');
        feedback.push('⚠ Lower your hands slightly');
      } else {
        corrections.push('Raise your hands to heart center');
        feedback.push('⚠ Raise your hands to heart level');
      }
    }

    // Check body alignment
    if (leftShoulder && rightShoulder && nose) {
      const shoulderCenterX = (leftShoulder.x + rightShoulder.x) / 2;
      if (Math.abs(nose.x - shoulderCenterX) < 30) {
        score += 0.3;
        feedback.push('✓ Body is well aligned');
      } else {
        corrections.push('Align your head over your shoulders');
        feedback.push('⚠ Straighten your posture');
      }
    }

    return score;
  }

  // Partial validation for Low Lunge from front view
  private static validateLungeFrontView(_keypoints: any[], feedback: string[], corrections: string[]): number {
    let score = 0.3; // Partial score since side view is better
    
    feedback.push('⚠ Front view shows basic lunge position');
    corrections.push('Turn to side view for complete pose validation');
    feedback.push('📷 Side camera angle recommended for detailed analysis');

    return score;
  }

  // Get camera angle recommendation for current pose
  static getCameraAngleGuidance(currentPose: number): {
    recommended: 'front' | 'side' | 'diagonal';
    reason: string;
    instruction: string;
  } {
    const pose = suryaNamaskarSequence.find(p => p.id === currentPose);
    
    if (!pose) {
      return {
        recommended: 'front',
        reason: 'Default positioning',
        instruction: 'Face the camera directly'
      };
    }

    const guidance = {
      front: {
        reason: 'This pose can be validated from front view',
        instruction: 'Face the camera directly, ensure your full body is visible'
      },
      side: {
        reason: 'This pose requires side view for proper spine and joint angle analysis',
        instruction: 'Turn 90° to show your side profile. Stand perpendicular to camera'
      },
      diagonal: {
        reason: 'This pose benefits from a 45° angle view',
        instruction: 'Turn 45° to show both front and side elements of the pose'
      }
    };

    return {
      recommended: pose.optimalCameraAngle,
      reason: guidance[pose.optimalCameraAngle].reason,
      instruction: guidance[pose.optimalCameraAngle].instruction
    };
  }
}
