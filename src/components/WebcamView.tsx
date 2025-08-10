import React, { useRef, useEffect, useCallback } from 'react';
import Webcam from 'react-webcam';

interface WebcamViewProps {
  onFrame?: (video: HTMLVideoElement) => void;
  positionFeedback?: any;
}

const WebcamView: React.FC<WebcamViewProps> = ({ onFrame, positionFeedback }) => {
  const webcamRef = useRef<Webcam>(null);

  // Simple frame handler
  const handleVideoFrame = useCallback(() => {
    const video = webcamRef.current?.video;
    if (video && video.videoWidth > 0 && onFrame) {
      onFrame(video);
    }
  }, [onFrame]);

  // Frame detection loop
  useEffect(() => {
    const interval = setInterval(handleVideoFrame, 100);
    return () => clearInterval(interval);
  }, [handleVideoFrame]);

  return (
    <div style={{ width: '100%', maxWidth: '1200px', margin: '0 auto' }}>
      {/* Position feedback */}
      {positionFeedback && (
        <div style={{ 
          background: positionFeedback.isWellPositioned ? '#4ecdc4' : '#ff9800',
          color: 'white', 
          padding: '15px', 
          borderRadius: '10px', 
          margin: '10px 0',
          textAlign: 'center',
          fontSize: '18px',
          fontWeight: 'bold'
        }}>
          {positionFeedback.isWellPositioned ? 
            '✅ Perfect positioning!' : 
            positionFeedback.feedback?.[0]?.message || 'Adjust your position'
          }
        </div>
      )}
      
      {/* Large Camera View - SIMPLE AND WORKING */}
      <div style={{ 
        position: 'relative',
        width: '100%',
        borderRadius: '15px',
        overflow: 'hidden',
        boxShadow: '0 8px 32px rgba(0,0,0,0.3)'
      }}>
        <Webcam
          ref={webcamRef}
          audio={false}
          width={1920}
          height={1080}
          videoConstraints={{
            width: 1920,
            height: 1080,
            facingMode: "user"
          }}
          style={{
            width: '100%',
            height: 'auto',
            transform: 'scaleX(-1)',
            display: 'block'
          }}
        />
        
        {/* Simple Positioning Guide - Much Easier */}
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
          zIndex: 10
        }}>
          {/* Simple center line - just stand anywhere in the frame */}
          <div style={{
            position: 'absolute',
            top: '10%',
            left: '50%',
            width: '2px',
            height: '80%',
            background: 'rgba(76, 237, 196, 0.5)',
            transform: 'translateX(-50%)'
          }} />
          
          {/* Simple instruction overlay */}
          <div style={{
            position: 'absolute',
            top: '20px',
            left: '20px',
            background: 'rgba(0, 0, 0, 0.7)',
            color: 'white',
            padding: '10px 15px',
            borderRadius: '10px',
            fontSize: '14px',
            fontWeight: 'bold'
          }}>
            📹 Just stand anywhere in view
          </div>
        </div>
      </div>
    </div>
  );
};

export default WebcamView;
