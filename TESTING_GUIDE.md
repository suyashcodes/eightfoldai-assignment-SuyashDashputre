# 🧪 Testing Guide - Interview Practice Partner

This guide helps you test all features and user personas for the demo video.

## Pre-Testing Checklist

- [ ] Environment variables configured in `.env`
- [ ] Dependencies installed (`npm install`)
- [ ] Dev server running (`npm run dev`)
- [ ] Microphone connected and tested
- [ ] Browser permissions granted (microphone access)
- [ ] Supabase database schema loaded

## Test Scenarios for Demo Video

### Scenario 1: The Efficient Professional (Happy Path)

**Setup:**
- Role: "Software Engineer"
- Category: "Software Engineering"
- Experience: "3-5 years (Mid)"

**Script:**
1. Sign up / Login
2. Start interview setup
3. Click microphone and give concise answers:
   - "I have 4 years of experience in React and Node.js"
   - "I built an e-commerce platform for a startup"
   - "I used Redux for state management"
4. AI should probe deeper with follow-up questions
5. Answer 5-7 questions total
6. End interview
7. Review comprehensive feedback

**Expected Behavior:**
- AI asks for more details
- Probing questions about specific technologies
- Feedback mentions "Could provide more examples"

---

### Scenario 2: The Confused Candidate

**Setup:**
- Role: "Retail Sales Associate"
- Category: "Retail"
- Experience: "0-2 years (Entry)"

**Script:**
1. Give vague or uncertain responses:
   - "Um... I'm not sure what you mean..."
   - "I don't really know how to answer that..."
   - "Can you explain the question?"
2. Go off-topic:
   - Talk about unrelated hobbies when asked about work experience

**Expected Behavior:**
- AI rephrases questions more simply
- Provides examples or context
- Gently redirects to relevant topics
- Remains encouraging and supportive

---

### Scenario 3: The Chatty Candidate

**Setup:**
- Role: "Product Manager"
- Category: "Product Management"
- Experience: "5+ years (Senior)"

**Script:**
1. Give very long, detailed responses:
   - Talk about multiple projects in one answer
   - Include lots of background context
   - Mention many team members and technologies
2. Go on tangents about company culture, personal growth, etc.

**Expected Behavior:**
- AI acknowledges key points
- Summarizes understanding
- Politely moves forward to next question
- Doesn't interrupt but guides conversation

---

### Scenario 4: Edge Cases & Error Handling

#### Test 4A: Silence / No Speech
1. Click microphone but don't speak
2. Wait 5-10 seconds

**Expected:**
- No errors shown
- Interim transcript empty
- Can try speaking again

#### Test 4B: Background Noise
1. Play music or TV in background
2. Try speaking over noise

**Expected:**
- Speech recognition picks up actual speech
- Interim transcript shows what was detected
- User can verify before submission

#### Test 4C: Quick Mic Toggle
1. Click mic on/off rapidly several times

**Expected:**
- No crashes
- State updates correctly
- Audio level visualizer responds

#### Test 4D: Network Issues
1. Disconnect internet briefly
2. Try to submit response

**Expected:**
- Clear error message
- Suggests checking connection
- Can retry when back online

---

## UI/UX Testing Checklist

### Visual Elements
- [ ] Waveform animates when speaking
- [ ] Audio level bars respond to voice volume
- [ ] Microphone button changes color (blue → red)
- [ ] Pulsing animation when listening
- [ ] Transcript panel auto-scrolls
- [ ] Messages appear with smooth animation
- [ ] Loading dots during AI processing
- [ ] Background gradients animate subtly

### Interaction Flow
- [ ] Microphone button is responsive
- [ ] Can toggle audio on/off
- [ ] Can toggle transcript panel
- [ ] "End Interview" button works
- [ ] Navigation between pages smooth
- [ ] Form validation on Setup page
- [ ] Error messages are helpful

### Speech Recognition
- [ ] Continuous listening works
- [ ] Auto-restarts after silence
- [ ] Detects when user finishes speaking
- [ ] Interim transcript shows in real-time
- [ ] Final transcript triggers AI response
- [ ] No double-processing of same response

### AI Responses
- [ ] Questions are role-appropriate
- [ ] Follow-up questions make sense
- [ ] Responses are concise (voice-friendly)
- [ ] Handles context from previous answers
- [ ] Wraps up naturally after 5-7 questions
- [ ] Fallback model works if primary fails

### Feedback Page
- [ ] Scores displayed correctly (0-10)
- [ ] Strengths listed clearly
- [ ] Improvements actionable
- [ ] Summary is coherent
- [ ] Data saved to Supabase
- [ ] Can navigate home

---

## Performance Testing

### Load Time
- [ ] Initial page load < 2 seconds
- [ ] Interview page loads immediately
- [ ] No lag when clicking microphone
- [ ] Transcript updates in real-time

### Memory
- [ ] No memory leaks after 10+ questions
- [ ] Audio context properly cleaned up
- [ ] Recognition instances properly stopped

### API Calls
- [ ] Responses arrive within 3-5 seconds
- [ ] Fallback triggers if primary model fails
- [ ] No duplicate API calls
- [ ] Error handling doesn't break flow

---

## Browser Compatibility

### Chrome (Recommended)
- [ ] All features work
- [ ] Speech recognition accurate
- [ ] No console errors

### Edge
- [ ] All features work
- [ ] Voice quality good
- [ ] UI renders correctly

### Safari
- [ ] Speech recognition works
- [ ] Animations smooth
- [ ] No webkit-specific issues

### Firefox (Limited Support)
- [ ] Shows warning about speech support
- [ ] Can still use text fallback
- [ ] Graceful degradation

---

## Demo Video Outline

**Duration: 8-10 minutes**

### Part 1: Introduction (1 min)
- Show landing page
- Explain purpose: AI mock interview practice
- Quick feature overview

### Part 2: Setup & Configuration (1 min)
- Walk through role selection
- Show industry categories
- Experience level options

### Part 3: Happy Path Interview (2-3 min)
- Demonstrate voice interaction
- Show waveform visualization
- Point out transcript panel
- Answer 3-4 questions naturally
- End interview

### Part 4: Feedback Review (1 min)
- Show detailed scores
- Read through strengths
- Review improvements
- Explain saving to profile

### Part 5: Edge Cases (2-3 min)
- **Confused User**: Show AI guidance
- **Chatty User**: Show AI summarizing
- **Error Handling**: Demonstrate recovery

### Part 6: Architecture Deep-Dive (2 min)
- Show code structure
- Explain speech recognition implementation
- Discuss AI model selection (Llama 3.1)
- Mention key design decisions

### Part 7: Conclusion (30 sec)
- Recap features
- Mention future enhancements
- Thank you

---

## Recording Tips

### Technical Setup
- **Resolution**: 1920x1080 (Full HD)
- **Frame Rate**: 30fps minimum
- **Audio**: Clear microphone, test levels
- **Screen Recording**: OBS Studio or similar
- **Browser Window**: Zoom to 100%

### Presentation Tips
1. **Speak Clearly**: Explain what you're doing
2. **Go Slow**: Give viewers time to see UI
3. **Highlight**: Use cursor to point out features
4. **Smooth Transitions**: Don't jump between sections
5. **No Mistakes**: Rehearse before final recording

### What to Emphasize
- ✅ Smooth voice interaction
- ✅ Real-time visual feedback
- ✅ AI intelligence (follow-ups, context awareness)
- ✅ Professional UI/UX design
- ✅ Edge case handling
- ✅ Technical implementation quality

### What to Avoid
- ❌ Long silences
- ❌ Reading code line-by-line
- ❌ Going over 10 minutes
- ❌ Poor audio quality
- ❌ Showing API keys or credentials

---

## Post-Testing Checklist

Before submitting:
- [ ] All features tested and working
- [ ] No console errors
- [ ] Code is clean and commented
- [ ] README is comprehensive
- [ ] Demo video recorded and edited
- [ ] GitHub repository public
- [ ] .env.example file created (without actual keys)
- [ ] Submission form filled out

---

## Troubleshooting Common Issues

### Speech Recognition Not Working
1. Check browser (use Chrome/Edge/Safari)
2. Verify microphone permissions
3. Test microphone in system settings
4. Try refreshing page
5. Check console for errors

### AI Not Responding
1. Verify OpenRouter API key
2. Check internet connection
3. Look for error messages
4. Try fallback model manually
5. Check API quota/limits

### Visual Issues
1. Clear browser cache
2. Disable browser extensions
3. Try incognito mode
4. Update browser to latest version
5. Check Tailwind CSS is loading

### Database Issues
1. Verify Supabase URL and key
2. Check schema is loaded
3. Test authentication manually
4. Look at Supabase logs
5. Check RLS policies

---

**Good luck with your demo! 🚀**
