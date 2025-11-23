# 🎯 AI Interview Practice Partner

An intelligent voice-based mock interview system powered by AI that helps job seekers prepare for real interviews through natural conversation.

## 📺 Demo Video

[Link to demo video will be added here]

## 🚀 Key Features

- **🎙️ Natural Voice Interaction**: Speak directly with an AI interviewer using speech recognition
- **🤖 Adaptive AI Interviewer**: Powered by Meta Llama 3.1 70B - asks role-specific questions and follow-ups
- **📊 Real-time Feedback**: Visual waveforms, live transcripts, and audio level indicators
- **📈 Performance Dashboard**: Track your progress with comprehensive stats and trends
- **📝 Interview History**: Access complete transcripts of all past interviews
- **🎯 Detailed Analysis**: Get comprehensive feedback on communication, technical skills, and areas for improvement
- **🎨 Modern UI/UX**: Clean, professional interface with smooth animations
- **💾 Persistent Storage**: All interviews and feedback saved to Supabase for review

## 🏗️ Architecture & Design Decisions

### Technology Stack

**Frontend:**
- **React 19** - Latest React with modern hooks
- **Vite** - Lightning-fast build tool
- **Tailwind CSS 4** - Utility-first styling with custom animations
- **Framer Motion** - Smooth, professional animations
- **Lucide React** - Modern icon library

**Backend Services:**
- **Supabase** - Authentication & Database (PostgreSQL)
- **OpenRouter API** - AI model routing
- **Meta Llama 3.1 70B** - Primary AI model (free tier)
- **Mistral 7B** - Fallback model

**Browser APIs:**
- **Web Speech API** - Native speech recognition
- **Speech Synthesis API** - Text-to-speech for AI responses
- **Web Audio API** - Audio level detection for visualizations

### Architecture Highlights

#### 1. **Speech Recognition System**
```
┌─────────────────────────────────────┐
│  useSpeechRecognition Hook         │
│  ├─ Continuous listening mode       │
│  ├─ Auto-restart on silence         │
│  ├─ Interim & final transcripts     │
│  ├─ Audio level detection           │
│  └─ Error handling & recovery       │
└─────────────────────────────────────┘
```

**Why Continuous Mode?**
- Natural conversation flow - no need to click between each response
- Automatically handles pauses and silence
- Detects when user finishes speaking and triggers AI response
- More realistic interview experience

#### 2. **Agentic AI Behavior**

The AI interviewer demonstrates intelligent agentic behavior through:

**Context Awareness:**
- Tracks interview progress (number of questions asked)
- Adapts difficulty based on experience level
- Remembers previous responses for follow-up questions

**Adaptive Prompting:**
```javascript
// System prompt includes:
- Role-specific context (e.g., Software Engineer, Sales)
- Experience level (Entry, Mid, Senior, Lead)
- Dynamic question count tracking
- Conversation flow guidance
```

**Handling Edge Cases:**
1. **Confused User**: AI gently guides back on track
2. **Efficient User**: AI probes deeper with follow-ups
3. **Chatty User**: AI acknowledges and moves forward
4. **Off-topic**: AI redirects professionally

#### 3. **Real-time Visual Feedback**

**Waveform Visualizer** (`WaveformVisualizer.jsx`):
- 40 animated bars responding to audio levels
- Different colors for listening (sky blue) vs idle (gray)
- Smooth transitions using Framer Motion

**Transcript Panel** (`TranscriptPanel.jsx`):
- Side-by-side conversation view
- User messages (right, blue) vs AI messages (left, purple)
- Live interim transcript while speaking
- Auto-scroll to latest message
- Timestamps for each message

**Microphone Button** (`MicrophoneButton.jsx`):
- Animated pulsing rings when active
- Dynamic glow based on audio level
- Color changes: Blue (ready) → Red (listening)

### Design Principles

**1. Conversation Quality Over Functionality**
- AI responses limited to 200 tokens for natural speech
- Temperature: 0.7 for balanced creativity and consistency
- Follow-up questions based on context, not templates

**2. Professional Yet Approachable**
- Clean, modern design without feeling sterile
- Encouraging feedback while being honest
- Gradient backgrounds for depth without distraction

**3. Accessibility**
- Clear error messages with actionable steps
- Visual + audio feedback for all interactions
- Works across Chrome, Edge, Safari

**4. Performance**
- Lazy loading of components
- Optimized API calls with fallback models
- Efficient state management with Context API

## 🔧 Setup Instructions

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Modern browser (Chrome, Edge, Safari)

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/interview-practice-partner.git
cd interview-practice-partner
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure environment variables**

Create a `.env` file in the root directory:
```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_OPENROUTER_API_KEY=your_openrouter_api_key
```

**Getting API Keys:**

- **Supabase**: 
  1. Go to https://supabase.com
  2. Create a free project
  3. Get URL and anon key from Settings > API
  4. Run the schema from `supabase_schema.sql`

- **OpenRouter**:
  1. Go to https://openrouter.ai
  2. Sign up for free account
  3. Get API key from dashboard
  4. Free tier includes access to Llama 3.1 70B

4. **Run development server**
```bash
npm run dev
```

5. **Open in browser**
```
http://localhost:5173
```

### Microphone Setup

**Important:** Your browser needs microphone permissions.

**First-time setup:**
1. When prompted, click "Allow" for microphone access
2. If denied, go to browser settings:
   - **Chrome**: Settings → Privacy → Site Settings → Microphone
   - **Edge**: Settings → Cookies and site permissions → Microphone
   - **Safari**: Safari → Settings for this website → Microphone

3. Ensure microphone is default input device in system settings

**Troubleshooting:**
- Try refreshing the page
- Check if other apps are using the microphone
- Test microphone in system settings
- Use headphones to prevent echo

## 📖 Usage Guide

### Starting Your Journey

1. **Sign Up/Login** - Create account or sign in
2. **Dashboard** - View your stats, past interviews, and progress
   - Total interviews completed
   - Average score across all sessions
   - Best score achieved
   - Improvement trend (recent vs earlier)
   - Quick access to recent interviews

### Conducting an Interview

1. **Start New Interview** from dashboard
2. **Configure Interview**:
   - Enter target role (e.g., "Frontend Developer")
   - Select industry category
   - Choose experience level
3. **Click "Start Interview"**
4. **Listen to first question** (AI speaks automatically)
5. **Click microphone** to start answering
6. **Speak naturally** - AI detects when you're done
7. **Continue conversation** - AI asks follow-ups
8. **Click "End Interview"** when ready for feedback

### Reviewing Your Performance

**Immediate Feedback:**
- Overall score (0-10)
- Communication score
- Technical knowledge score
- Strengths (3+ bullet points)
- Areas for improvement (3+ bullet points)
- Summary assessment

**Interview History:**
- Access all past interviews
- Filter by date or score
- Search by role or category
- View complete transcripts
- Track improvement over time

### Dashboard Features

**Stats Overview:**
- **Total Interviews**: Count of completed sessions
- **Average Score**: Your overall performance
- **Best Score**: Highest achievement
- **Trend**: Recent performance vs earlier (improvement indicator)

**Recent Interviews:**
- Quick access to last 5 interviews
- Click any interview for full details

**Interview Detail View:**
- Complete Q&A transcript
- Detailed feedback breakdown
- Performance metrics
- Option to practice again

## 🧪 Testing Different User Personas

The system adapts to different user behaviors:

### 1. **The Confused User**
**Scenario**: User is unsure how to answer or goes off-topic

**AI Response**:
- Rephrases question more simply
- Provides context or examples
- Gently guides back to topic

**Example**:
```
User: "Um... I don't really know what you mean..."
AI: "Let me clarify. Can you tell me about a time when you faced a challenging bug in your code? How did you approach fixing it?"
```

### 2. **The Efficient User**
**Scenario**: User gives brief, direct answers

**AI Response**:
- Probes deeper with follow-up questions
- Asks for specific examples
- Encourages elaboration

**Example**:
```
User: "Yes, I have experience with React."
AI: "Great! Can you walk me through a specific React project you've worked on? What challenges did you face and how did you solve them?"
```

### 3. **The Chatty User**
**Scenario**: User provides long, detailed responses

**AI Response**:
- Acknowledges key points
- Summarizes understanding
- Moves interview forward

**Example**:
```
User: [Long 3-minute story about multiple projects]
AI: "I appreciate that detailed background. It's clear you have strong project experience. Let me ask about your approach to teamwork..."
```

### 4. **Edge Cases**

**No Speech Detected**:
- Shows friendly prompt
- Doesn't penalize silence
- Waits patiently

**Background Noise**:
- Speech recognition filters common noise
- Shows interim transcript for verification
- User can see what was detected

**Technical Issues**:
- Clear error messages
- Actionable solutions
- Fallback AI models

**Browser Not Supported**:
- Detects incompatible browsers
- Suggests alternatives (Chrome, Edge, Safari)

## 📁 Project Structure

```
interview-practice-partner/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── Avatar.jsx
│   │   ├── Button.jsx
│   │   ├── Card.jsx
│   │   ├── MicrophoneButton.jsx
│   │   ├── TranscriptPanel.jsx
│   │   └── WaveformVisualizer.jsx
│   ├── context/            # React Context for state
│   │   └── InterviewContext.jsx
│   ├── hooks/              # Custom React hooks
│   │   ├── useAuth.jsx
│   │   ├── useSpeechRecognition.js
│   │   └── useSpeechSynthesis.js
│   ├── pages/              # Route components
│   │   ├── Home.jsx           # Landing page
│   │   ├── Dashboard.jsx      # User dashboard with stats
│   │   ├── History.jsx        # Interview history list
│   │   ├── InterviewDetail.jsx # Full transcript view
│   │   ├── Setup.jsx          # Interview configuration
│   │   ├── Interview.jsx      # Active interview page
│   │   ├── Feedback.jsx       # Post-interview feedback
│   │   ├── Login.jsx
│   │   └── Signup.jsx
│   ├── services/           # External API services
│   │   ├── ai.js          # OpenRouter integration
│   │   └── supabase.js    # Supabase client
│   ├── utils/             # Utility functions
│   ├── App.jsx            # Main app component
│   └── main.jsx           # Entry point
├── public/                # Static assets
├── .env                   # Environment variables
├── package.json
├── vite.config.js
└── README.md
```

## 🎨 Design System

### Colors
- **Primary**: Sky Blue (#0ea5e9) - Represents technology, trust
- **Secondary**: Purple (#a855f7) - Adds sophistication
- **Background**: Dark Slate (#0f172a) - Professional, reduces eye strain
- **Success**: Emerald (#10b981)
- **Danger**: Red (#ef4444)

### Typography
- **Font**: System font stack for performance
- **Headings**: Bold, clear hierarchy
- **Body**: 16px base, increased line-height for readability

### Animations
- **Timing**: 300ms for most transitions (feels responsive)
- **Easing**: easeInOut for natural feel
- **Motion**: Framer Motion for complex animations

## 🔐 Security & Privacy

- User passwords hashed with Supabase Auth
- API keys stored in environment variables
- No interview audio recorded or stored
- Only transcripts saved to database
- All data encrypted in transit (HTTPS)

## 🚀 Deployment

### Build for Production

```bash
npm run build
```

### Deploy to Vercel (Recommended)

```bash
npm install -g vercel
vercel
```

### Environment Variables

Remember to add all environment variables to your hosting platform:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `VITE_OPENROUTER_API_KEY`

## 🐛 Known Issues & Limitations

1. **Browser Support**: Speech Recognition only works in Chrome, Edge, Safari
2. **Mobile**: Best experience on desktop (microphone handling)
3. **Accents**: Speech recognition accuracy varies by accent
4. **Network**: Requires stable internet for AI responses

## 🔮 Future Enhancements

- [ ] Multi-language support
- [ ] Video interview mode (camera on)
- [ ] Industry-specific question banks
- [ ] Practice with real interview questions from Glassdoor
- [ ] Team/peer review features
- [ ] Export feedback as PDF
- [ ] Mobile app version

## 📄 License

MIT License - feel free to use for learning and practice

## 🤝 Contributing

This is a demo project for Eightfold.ai assignment. Not accepting contributions at this time.

## 📧 Contact

For questions about this project, please contact [your-email@example.com]

---

**Built with ❤️ for Eightfold.ai AI Agent Building Assignment**
