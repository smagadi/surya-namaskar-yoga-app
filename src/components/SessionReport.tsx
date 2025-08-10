import React from 'react';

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

interface SessionReportProps {
  sessionData: SessionData;
}

const SessionReport: React.FC<SessionReportProps> = ({ sessionData }) => {
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getAccuracyColor = (accuracy: number) => {
    if (accuracy >= 80) return '#4CAF50';
    if (accuracy >= 60) return '#FF9800';
    return '#F44336';
  };

  const getGrade = (accuracy: number) => {
    if (accuracy >= 90) return 'Excellent';
    if (accuracy >= 80) return 'Very Good';
    if (accuracy >= 70) return 'Good';
    if (accuracy >= 60) return 'Fair';
    return 'Needs Practice';
  };

  return (
    <div className="session-report">
      <h2>🏆 Session Complete!</h2>
      
      <div className="overall-stats">
        <div className="stat-item">
          <h3>Overall Accuracy</h3>
          <div className="big-number" style={{ color: getAccuracyColor(sessionData.overallAccuracy) }}>
            {sessionData.overallAccuracy.toFixed(1)}%
          </div>
          <div className="grade">{getGrade(sessionData.overallAccuracy)}</div>
        </div>
        
        <div className="stat-item">
          <h3>Total Time</h3>
          <div className="big-number">{formatTime(sessionData.totalTime)}</div>
        </div>
        
        <div className="stat-item">
          <h3>Corrections Made</h3>
          <div className="big-number">{sessionData.totalCorrections}</div>
        </div>
      </div>

      <h3>📋 Pose-by-Pose Analysis</h3>
      
      <div className="asana-results">
        {sessionData.asanas.map((asana) => (
          <div key={asana.id} className="asana-result">
            <div className="asana-header">
              <h4>
                {asana.id}. {asana.name} ({asana.english_name})
              </h4>
              <div className="asana-stats">
                <span>⏱️ {formatTime(asana.timeSpent)}</span>
                <span>🔄 {asana.corrections} adjustments</span>
              </div>
            </div>
            
            <div className="accuracy-section">
              <div className="accuracy-bar">
                <div 
                  className="accuracy-fill"
                  style={{ 
                    width: `${asana.accuracy}%`,
                    backgroundColor: getAccuracyColor(asana.accuracy)
                  }}
                />
              </div>
              <span className="accuracy-text">{asana.accuracy.toFixed(1)}%</span>
            </div>
            
            {asana.improvements.length > 0 && (
              <div className="improvements">
                <h5>💡 Areas for Improvement:</h5>
                <ul>
                  {asana.improvements.map((improvement, index) => (
                    <li key={index}>{improvement}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ))}
      </div>
      
      <div className="recommendations">
        <h3>🎯 Overall Recommendations</h3>
        <div className="recommendation-grid">
          {sessionData.overallAccuracy < 70 && (
            <div className="recommendation">
              <h4>🧘‍♀️ Focus on Foundation</h4>
              <p>Practice basic poses slowly to build muscle memory and alignment awareness.</p>
            </div>
          )}
          
          {sessionData.totalCorrections > 15 && (
            <div className="recommendation">
              <h4>⏰ Slow Down</h4>
              <p>Take more time in each pose to ensure proper alignment before moving on.</p>
            </div>
          )}
          
          {sessionData.overallAccuracy >= 80 && (
            <div className="recommendation">
              <h4>🌟 Great Progress!</h4>
              <p>Your form is excellent. Try holding poses longer or adding more advanced variations.</p>
            </div>
          )}
          
          <div className="recommendation">
            <h4>📅 Keep Practicing</h4>
            <p>Regular practice is key. Try to practice Surya Namaskar daily for best results.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SessionReport;
