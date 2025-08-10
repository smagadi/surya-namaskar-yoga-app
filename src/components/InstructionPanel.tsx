import React from 'react';

interface Pose {
  id: number;
  name: string;
  english_name: string;
  instruction: string;
}

interface InstructionPanelProps {
  currentPose: Pose | null;
  detectedPose: string | null;
  isCorrect: boolean;
  feedback: string[];
  isSpeaking: boolean;
}

const InstructionPanel: React.FC<InstructionPanelProps> = ({
  currentPose,
  detectedPose,
  isCorrect,
  feedback,
  isSpeaking
}) => {
  if (!currentPose) {
    return (
      <div className="instruction-panel">
        <h3>Ready to begin...</h3>
        <p>Prepare yourself for Surya Namaskar practice</p>
      </div>
    );
  }

  return (
    <div className="instruction-panel">
      <h3>
        Pose {currentPose.id}/12: {currentPose.name}
      </h3>
      <h4>{currentPose.english_name}</h4>
      <p className="instruction">{currentPose.instruction}</p>
      
      {detectedPose && (
        <div className={`pose-feedback ${isCorrect ? '' : 'error'}`}>
          {isCorrect ? (
            <>
              ✅ Perfect! You're in {detectedPose}
            </>
          ) : (
            <>
              🔄 Detected: {detectedPose}
            </>
          )}
        </div>
      )}
      
      {feedback.length > 0 && (
        <div className="correction-feedback">
          <h5>💡 Adjustments:</h5>
          <ul>
            {feedback.map((tip, index) => (
              <li key={index}>{tip}</li>
            ))}
          </ul>
        </div>
      )}
      
      {isSpeaking && (
        <div className="speaking-indicator">
          🗣️ Speaking...
        </div>
      )}
      
      <div className="pose-progress">
        <div className="progress-bar">
          <div 
            className="progress-fill" 
            style={{ width: `${(currentPose.id / 12) * 100}%` }}
          />
        </div>
        <small>{currentPose.id} of 12 poses completed</small>
      </div>
    </div>
  );
};

export default InstructionPanel;
