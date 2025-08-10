import { useState, useEffect, useCallback } from 'react';
import WebcamView from './components/WebcamView';
import InstructionPanel from './components/InstructionPanel';
import SessionReport from './components/SessionReport';
import CameraAngleGuide from './components/CameraAngleGuide';
import { usePoseDetection } from './hooks/usePoseDetection';
import { usePositionDetection } from './hooks/usePositionDetection';
import { useVoiceSynthesis } from './hooks/useVoiceSynthesis';
import { useSuryaNamaskarSession } from './hooks/useSuryaNamaskarSession';

function App() {
  const [sessionActive, setSessionActive] = useState(false);
  const [showReport, setShowReport] = useState(false);
  
  const { speak, isSpeaking } = useVoiceSynthesis();
  
  // Single consistent position detection - always require full body
  const { 
    currentPositionFeedback,
    startPositionDetection,
    stopPositionDetection,
    onVideoFrame
  } = usePositionDetection(speak, true); // Always requireFullBody = true
  
  const { 
    currentPose, 
    sessionData, 
    startSession, 
    nextPose, 
    endSession,
    isSessionComplete 
  } = useSuryaNamaskarSession();
  
  const { 
    detectedPose, 
    isCorrect, 
    feedback, 
    startDetection, 
    stopDetection 
  } = usePoseDetection(currentPose, sessionActive ? speak : () => {});

  // Handle video frames from webcam
  const handleVideoFrame = useCallback((video: HTMLVideoElement) => {
    onVideoFrame(video);
  }, [onVideoFrame]);

  // Start position detection immediately when component loads
  useEffect(() => {
    startPositionDetection();
    
    // Delay the first voice instruction to ensure voice synthesis is ready
    const timer = setTimeout(() => {
      speak("Hello! Please position yourself so I can see your full body from head to feet. Step back if needed.");
    }, 2000);
    
    return () => {
      clearTimeout(timer);
      stopPositionDetection();
    };
  }, [startPositionDetection, stopPositionDetection, speak]);

  const handleStartSession = () => {
    setSessionActive(true);
    setShowReport(false);
    startSession();
    startDetection();
    speak("Perfect! Now let's begin with the first pose of Surya Namaskar.");
  };

  const handleEndSession = () => {
    setSessionActive(false);
    stopDetection();
    endSession();
    setShowReport(true);
    speak("Session complete! Here's your practice report.");
  };

  const handleNextPose = () => {
    if (isSessionComplete) {
      handleEndSession();
    } else {
      nextPose();
    }
  };

  useEffect(() => {
    if (detectedPose && isCorrect && sessionActive) {
      // Automatically move to next pose after correct pose is held
      setTimeout(() => {
        handleNextPose();
      }, 2000);
    }
  }, [detectedPose, isCorrect, sessionActive]);

  return (
    <div className="app-container">
      <h1>🧘‍♀️ Surya Namaskar Teacher</h1>
      <p>Interactive Sun Salutation with Real-time Pose Detection</p>
      
      {!sessionActive && !showReport && (
        <div className="welcome-screen">
          <div className="instruction-panel">
            <h2>Welcome to Your Personal Yoga Teacher</h2>
            <p>This app will guide you through all 12 poses of Surya Namaskar with:</p>
            <ul style={{ textAlign: 'left', margin: '10px 0' }}>
              <li>🎯 Real-time pose detection and correction</li>
              <li>🗣️ Voice guidance and instructions</li>
              <li>📊 Performance analytics and feedback</li>
            </ul>
            
            {/* Voice Enable Button - Required for browser audio permissions */}
            <button 
              className="btn btn-secondary"
              onClick={() => speak("Audio is now enabled! Please position yourself in the camera view.")}
              style={{ margin: '10px 0' }}
            >
              🔊 Enable Voice Instructions
            </button>
          </div>
          
          <WebcamView 
            onFrame={handleVideoFrame}
            positionFeedback={currentPositionFeedback}
          />
          
          <CameraAngleGuide 
            currentPoseIndex={0}
            onAngleChange={() => {}}
          />
          
          <div className="control-buttons">
            <button 
              className="btn btn-primary"
              onClick={handleStartSession}
              disabled={!currentPositionFeedback?.isWellPositioned}
            >
              Start Surya Namaskar Session
            </button>
          </div>
          
          {currentPositionFeedback && !currentPositionFeedback.isWellPositioned && (
            <div className="instruction-panel">
              <h3>📍 Full Body Setup:</h3>
              <ul style={{ textAlign: 'left' }}>
                <li>Stand about 6-8 feet back from your camera</li>
                <li>Make sure I can see your head, arms, and feet</li>
                <li>You should fit entirely in the camera frame</li>
                <li>The simple line helps you center yourself</li>
              </ul>
            </div>
          )}
        </div>
      )}

      {sessionActive && (
        <>
          <CameraAngleGuide 
            currentPoseIndex={Number(currentPose) - 1}
            onAngleChange={(angle) => {
              speak(`Please turn to ${angle} view for better pose detection`);
            }}
          />
          <WebcamView 
            onFrame={handleVideoFrame}
            positionFeedback={currentPositionFeedback}
          />
          <InstructionPanel 
            currentPose={currentPose}
            detectedPose={detectedPose}
            isCorrect={isCorrect}
            feedback={feedback}
            isSpeaking={isSpeaking}
          />
          <div className="control-buttons">
            <button className="btn btn-secondary" onClick={handleNextPose}>
              Next Pose
            </button>
            <button className="btn btn-secondary" onClick={handleEndSession}>
              End Session
            </button>
          </div>
        </>
      )}

      {showReport && (
        <>
          <SessionReport sessionData={sessionData} />
          <div className="control-buttons">
            <button className="btn btn-primary" onClick={handleStartSession}>
              Start New Session
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export default App;
