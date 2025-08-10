import React from 'react';
import { PoseValidator, suryaNamaskarSequence } from '../utils/poseValidation';

interface CameraAngleGuideProps {
  currentPoseIndex: number;
  onAngleChange?: (angle: 'front' | 'side' | 'diagonal') => void;
}

const CameraAngleGuide: React.FC<CameraAngleGuideProps> = ({ 
  currentPoseIndex, 
  onAngleChange 
}) => {
  const currentPose = suryaNamaskarSequence[currentPoseIndex];
  const guidance = PoseValidator.getCameraAngleGuidance(currentPose?.id || 1);

  const getAngleIcon = (angle: string) => {
    switch (angle) {
      case 'front': return '📹';
      case 'side': return '📷';
      case 'diagonal': return '📐';
      default: return '📹';
    }
  };

  const getAngleDescription = (angle: string) => {
    switch (angle) {
      case 'front': 
        return {
          title: 'Front View',
          description: 'Stand facing the camera directly',
          visual: '🧍‍♀️ ← Camera'
        };
      case 'side': 
        return {
          title: 'Side View', 
          description: 'Turn 90° to show your profile',
          visual: '🧍‍♀️ Camera →'
        };
      case 'diagonal': 
        return {
          title: '45° Angle View',
          description: 'Turn 45° for best visibility',
          visual: '🧍‍♀️ ↗ Camera'
        };
      default: 
        return {
          title: 'Front View',
          description: 'Face the camera',
          visual: '🧍‍♀️ ← Camera'
        };
    }
  };

  const angleInfo = getAngleDescription(guidance.recommended);

  return (
    <div className="camera-angle-guide" style={{
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      color: 'white',
      padding: '20px',
      borderRadius: '15px',
      margin: '15px 0',
      boxShadow: '0 8px 25px rgba(0,0,0,0.3)'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '15px' }}>
        <span style={{ fontSize: '24px', marginRight: '10px' }}>
          {getAngleIcon(guidance.recommended)}
        </span>
        <div>
          <h3 style={{ margin: '0', fontSize: '18px' }}>{angleInfo.title} Recommended</h3>
          <p style={{ margin: '5px 0 0 0', fontSize: '14px', opacity: 0.9 }}>
            {currentPose?.name} ({currentPose?.sanskrit})
          </p>
        </div>
      </div>

      <div style={{ 
        background: 'rgba(255,255,255,0.15)', 
        padding: '15px', 
        borderRadius: '10px',
        marginBottom: '15px'
      }}>
        <h4 style={{ margin: '0 0 8px 0', fontSize: '16px' }}>📍 Camera Position:</h4>
        <p style={{ margin: '5px 0', fontSize: '14px' }}>{angleInfo.description}</p>
        <div style={{ 
          fontSize: '16px', 
          textAlign: 'center', 
          margin: '10px 0',
          fontFamily: 'monospace',
          background: 'rgba(0,0,0,0.2)',
          padding: '8px',
          borderRadius: '5px'
        }}>
          {angleInfo.visual}
        </div>
      </div>

      <div style={{ fontSize: '14px', lineHeight: '1.4' }}>
        <p><strong>Why this angle?</strong></p>
        <p style={{ margin: '5px 0', opacity: 0.9 }}>{guidance.reason}</p>
        
        <p style={{ margin: '10px 0 5px 0' }}><strong>Instructions:</strong></p>
        <p style={{ margin: '5px 0', opacity: 0.9 }}>{guidance.instruction}</p>
      </div>

      {/* Quick angle selector buttons */}
      <div style={{ 
        display: 'flex', 
        gap: '10px', 
        marginTop: '15px',
        justifyContent: 'center'
      }}>
        {['front', 'side', 'diagonal'].map(angle => (
          <button
            key={angle}
            onClick={() => onAngleChange?.(angle as any)}
            style={{
              background: guidance.recommended === angle 
                ? 'rgba(255,255,255,0.3)' 
                : 'rgba(255,255,255,0.1)',
              border: guidance.recommended === angle 
                ? '2px solid rgba(255,255,255,0.8)' 
                : '1px solid rgba(255,255,255,0.3)',
              color: 'white',
              padding: '8px 12px',
              borderRadius: '20px',
              cursor: 'pointer',
              fontSize: '12px',
              fontWeight: guidance.recommended === angle ? 'bold' : 'normal'
            }}
          >
            {getAngleIcon(angle)} {angle.charAt(0).toUpperCase() + angle.slice(1)}
          </button>
        ))}
      </div>

      {/* Validation capability indicator */}
      <div style={{ 
        marginTop: '15px', 
        padding: '10px', 
        background: currentPose?.frontViewCapable 
          ? 'rgba(76, 236, 196, 0.2)' 
          : 'rgba(255, 107, 107, 0.2)',
        borderRadius: '8px',
        fontSize: '12px'
      }}>
        <strong>
          {currentPose?.frontViewCapable ? '✅ Front View Compatible' : '⚠️ Side View Required'}
        </strong>
        <br />
        {currentPose?.frontViewCapable 
          ? 'This pose can be validated from front camera view'
          : 'This pose requires side view for accurate joint angle measurement'
        }
      </div>
    </div>
  );
};

export default CameraAngleGuide;
