<!-- Use this file to provide workspace-specific custom instructions to Copilot. For more details, visit https://code.visualstudio.com/docs/copilot/copilot-customization#_use-a-githubcopilotinstructionsmd-file -->

# Surya Namaskar Teaching App - Copilot Instructions

## Project Overview
This is a React TypeScript application for teaching Surya Namaskar (Sun Salutation) with real-time pose detection, voice feedback, and session analytics.

## Key Technologies
- **React 18 + TypeScript** for the UI framework
- **TensorFlow.js MoveNet** for real-time pose detection in the browser
- **Web Speech API** for text-to-speech voice instructions and feedback
- **Webcam integration** for pose analysis
- **Vite** for fast development and building

## Core Features
1. **12-step Surya Namaskar sequence** with guided instructions
2. **Real-time pose detection** using keypoint analysis
3. **Voice-guided sessions** with immediate feedback
4. **Pose correction system** with actionable tips
5. **Session analytics** with accuracy scoring and improvement suggestions

## Code Patterns
- Use React hooks for state management
- Implement custom hooks for pose detection, voice synthesis, and webcam access
- Create reusable components for pose visualization and feedback
- Use TypeScript interfaces for pose data structures and session analytics
- Follow React best practices for performance optimization with pose detection

## Pose Detection Rules
- Each Surya Namaskar asana has specific keypoint rules in `pose_rules.json`
- Pose validation uses geometric relationships between body landmarks
- Real-time feedback provides immediate corrections when poses are incorrect

## Voice Integration
- All instructions, pose recognition, and corrections are spoken using Web Speech API
- Implement fallback text display for users with audio issues
- Voice feedback should be clear, encouraging, and actionable
