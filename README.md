# 🧘‍♀️ Surya Namaskar Teaching App

An interactive, browser-based Surya Namaskar (Sun Salutation) teaching application with real-time pose detection, voice guidance, and detailed session analytics.

## ✨ Features

### 🎯 Real-time Pose Detection
- **TensorFlow.js MoveNet** integration for accurate pose detection
- **Live keypoint analysis** with geometric pose validation
- **Instant feedback** when poses need correction

### 🗣️ Voice-Guided Instructions
- **Text-to-Speech** announcements for each pose
- **Real-time corrections** spoken aloud
- **Encouraging feedback** when poses are performed correctly

### 📊 Session Analytics
- **Pose-by-pose accuracy** scoring
- **Time tracking** for each asana
- **Correction counting** and improvement suggestions
- **Overall session report** with personalized recommendations

### 🧘‍♀️ Complete Surya Namaskar Flow
All 12 traditional poses with proper Sanskrit names and English translations:
1. Pranamasana (Prayer Pose)
2. Hasta Uttanasana (Upward Salute)
3. Padahastasana (Standing Forward Fold)
4. Ashwa Sanchalanasana (Low Lunge)
5. Dandasana (Plank Pose)
6. Ashtanga Namaskara (Eight-Limbed Pose)
7. Bhujangasana (Cobra Pose)
8. Adho Mukha Svanasana (Downward-Facing Dog)
9. Ashwa Sanchalanasana (Low Lunge - Left)
10. Padahastasana (Standing Forward Fold)
11. Hasta Uttanasana (Upward Salute)
12. Pranamasana (Prayer Pose)

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- Modern web browser with webcam access
- Stable internet connection for TensorFlow.js models

### Installation

1. **Clone and install dependencies:**
   ```bash
   npm install
   ```

2. **Start the development server:**
   ```bash
   npm run dev
   ```

3. **Open your browser:**
   Navigate to `http://localhost:3000`

4. **Allow camera access:**
   Grant webcam permissions when prompted

## 🎮 How to Use

1. **Start Session:** Click "Start Surya Namaskar Session"
2. **Follow Instructions:** Listen to voice guidance for each pose
3. **Get Real-time Feedback:** Adjust your pose based on spoken corrections
4. **Complete the Flow:** Progress through all 12 poses
5. **Review Report:** Analyze your session performance and areas for improvement

## 🏗️ Project Structure

```
src/
├── components/           # React components
│   ├── WebcamView.tsx   # Camera and pose overlay
│   ├── InstructionPanel.tsx # Pose guidance UI
│   └── SessionReport.tsx # Analytics dashboard
├── hooks/               # Custom React hooks
│   ├── usePoseDetection.ts # TensorFlow.js integration
│   ├── useVoiceSynthesis.ts # Speech API wrapper
│   └── useSuryaNamaskarSession.ts # Session management
├── utils/               # Utility functions
│   └── poseEvaluation.ts # Pose analysis algorithms
├── pose_rules.json      # Pose validation rules
└── App.tsx             # Main application component
```

## 🔧 Technical Details

### Pose Detection
- **Model:** TensorFlow.js MoveNet (SinglePose Lightning)
- **Keypoints:** 17 body landmarks for pose analysis
- **Evaluation:** Geometric algorithms for pose validation
- **Performance:** Real-time processing at 30fps

### Voice Synthesis
- **API:** Web Speech API (browser native)
- **Voice Selection:** Prefers female voices for yoga instruction
- **Feedback Throttling:** Prevents audio overlap
- **Fallback:** Text display for accessibility

### Session Tracking
- **Metrics:** Time, accuracy, corrections per pose
- **Analytics:** Overall session performance
- **Recommendations:** Personalized improvement tips
- **Data Persistence:** Session-based (no external storage)

## 🎨 Customization

### Adding New Poses
1. Update `pose_rules.json` with new pose definitions
2. Add evaluation logic in `poseEvaluation.ts`
3. Update the pose sequence in session hook

### Modifying Voice Feedback
- Edit instruction text in `pose_rules.json`
- Customize voice options in `useVoiceSynthesis.ts`
- Adjust feedback frequency and timing

### Styling
- Global styles in `src/index.css`
- Component-specific styles inline
- CSS custom properties for theming

## 🌐 Browser Compatibility

- **Chrome:** Full support (recommended)
- **Firefox:** Full support
- **Safari:** Limited Speech API support
- **Edge:** Full support

**Note:** Camera and microphone permissions required

## 🚧 Development

### Available Scripts
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

### Key Dependencies
- **React 18** - UI framework
- **TypeScript** - Type safety
- **TensorFlow.js** - Machine learning
- **@tensorflow-models/pose-detection** - Pose estimation
- **react-webcam** - Camera integration
- **Vite** - Build tool

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is open source and available under the MIT License.

## 🙏 Acknowledgments

- **TensorFlow.js team** for pose detection models
- **Traditional yoga practitioners** for Surya Namaskar sequence
- **React community** for excellent documentation and tools

## 🔮 Future Enhancements

- [ ] Multiple pose sequence support
- [ ] User progress tracking
- [ ] Social sharing features
- [ ] Advanced pose corrections
- [ ] Mobile app version
- [ ] Instructor mode
- [ ] Custom workout builder

---

**Made with ❤️ for the yoga community**
