# 🚀 DEPLOYMENT & SETUP INSTRUCTIONS

## Complete Interview Practice Partner Implementation Guide

---

## 📋 STEP 1: Database Setup (Supabase)

### 1.1 Create Supabase Project
1. Go to https://supabase.com
2. Click "New Project"
3. Enter project details
4. Wait for project to initialize

### 1.2 Run Database Schemas

**IMPORTANT: Run in this exact order!**

#### First: Run `supabase_schema.sql`
1. Go to SQL Editor in Supabase Dashboard
2. Create new query
3. Copy entire content from `supabase_schema.sql`
4. Click "Run"
5. Verify tables created: `profiles`, `interviews` (old structure), `messages`

#### Second: Run `supabase_schema_v2.sql`
1. Create another new query
2. Copy entire content from `supabase_schema_v2.sql`
3. Click "Run"
4. This will:
   - Drop old `interviews` and `messages` tables
   - Create new `interviews` table with `transcript` JSONB column
   - Add helper functions for stats and message appending
   - Set up proper RLS policies

### 1.3 Verify Installation
Run this query to verify:
```sql
-- Check tables exist
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('profiles', 'interviews');

-- Should show: profiles, interviews

-- Check interviews structure
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'interviews';

-- Should show transcript column with jsonb type
```

---

## 📋 STEP 2: Get API Keys

### 2.1 Supabase Keys
1. In Supabase Dashboard → Settings → API
2. Copy:
   - **Project URL** (e.g., `https://xxxxx.supabase.co`)
   - **anon/public** key (long string starting with `eyJ...`)

### 2.2 OpenRouter API Key
1. Go to https://openrouter.ai
2. Sign up (free)
3. Go to Dashboard → API Keys
4. Create new key
5. Copy the key (starts with `sk-or-v1-...`)

**Models Available (Free Tier):**
- `meta-llama/llama-3.1-70b-instruct:free` - Primary
- `mistralai/mistral-7b-instruct:free` - Fallback

---

## 📋 STEP 3: Application Setup

### 3.1 Clone & Install
```powershell
# Clone repository
git clone <your-repo-url>
cd interview-practice-partner

# Install dependencies
npm install
```

### 3.2 Environment Configuration
Create `.env` file in root:
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGc...your-key
VITE_OPENROUTER_API_KEY=sk-or-v1-...your-key
```

### 3.3 Test Locally
```powershell
npm run dev
```
Open http://localhost:5173

---

## 📋 STEP 4: Updated Code Integration

### Key Files Modified/Created:

**New Files:**
1. `supabase_schema_v2.sql` - New database schema
2. `src/pages/Dashboard.jsx` - Main dashboard with stats
3. `src/pages/History.jsx` - Interview history list
4. `src/pages/InterviewDetail.jsx` - Full transcript view
5. `src/components/StatCard.jsx` - Dashboard stat cards
6. `DEPLOYMENT.md` - This file

**Modified Files:**
1. `src/services/ai.js` - Updated to save to new schema
2. `src/context/InterviewContext.jsx` - New actions for transcript
3. `src/App.jsx` - New routes
4. `src/pages/Login.jsx` - Redirect to dashboard
5. `src/pages/Feedback.jsx` - Navigate to dashboard
6. `src/pages/Home.jsx` - Clean black/gray theme

---

## 📋 STEP 5: How Interview Data is Stored

### Current Flow:

**1. Start Interview → Creates Record**
```javascript
const { data: interview } = await supabase
  .from('interviews')
  .insert({
    user_id: user.id,
    role: 'Frontend Developer',
    category: 'Software Engineering',
    experience: '3-5 years',
    status: 'active',
    transcript: [] // Empty array initially
  })
  .select()
  .single();
```

**2. Each Message → Appends to Transcript**
```javascript
// User speaks
await supabase.rpc('append_message_to_interview', {
  interview_uuid: interviewId,
  message_role: 'user',
  message_content: 'I have 5 years of React experience...'
});

// AI responds
await supabase.rpc('append_message_to_interview', {
  interview_uuid: interviewId,
  message_role: 'assistant',
  message_content: 'Can you tell me about a challenging project?'
});
```

**3. Transcript Structure in Database**
```json
[
  {
    "role": "assistant",
    "content": "Tell me about your experience with React.",
    "timestamp": "14:30:15"
  },
  {
    "role": "user",
    "content": "I have 3 years building React apps...",
    "timestamp": "14:30:45"
  },
  {
    "role": "assistant",
    "content": "Can you describe a challenging bug?",
    "timestamp": "14:31:20"
  }
]
```

**4. End Interview → Save Feedback**
```javascript
await supabase
  .from('interviews')
  .update({
    status: 'completed',
    ended_at: new Date().toISOString(),
    overall_score: 8,
    communication_score: 9,
    technical_score: 7,
    feedback: {
      strengths: ['Clear communication', 'Good examples'],
      improvements: ['More technical depth', 'Ask questions'],
      summary: 'Strong performance overall...'
    },
    duration_minutes: 12,
    question_count: 6
  })
  .eq('id', interviewId);
```

---

## 📋 STEP 6: Testing the Complete Flow

### Test Scenario:
1. **Home Page** → Click "Get Started Free"
2. **Sign Up** → Create account
3. **Auto-redirect** → Dashboard (shows 0 interviews)
4. **Click "Start New Interview"** → Goes to Setup
5. **Configure** → Select role, category, experience
6. **Interview** → Speak with AI (5-7 questions)
7. **End Interview** → Get feedback
8. **Dashboard** → See stats updated
9. **View History** → Click on past interview
10. **Full Transcript** → Read entire conversation

---

## 📋 STEP 7: UI/UX Updates

### New Color Scheme:
- **Background**: Black/Dark Gray (#0f172a, #1e293b)
- **Primary**: Blue (#3b82f6)
- **Accent**: Cyan (#06b6d4)
- **Success**: Emerald (#10b981)
- **Text**: White/Gray

### Button Improvements:
- Clear gradients (Blue → Cyan)
- Hover effects with scale
- Icon + text combinations
- Better spacing

### Dashboard Layout:
```
┌─────────────────────────────────────┐
│  Welcome back, [Name]!              │
├─────────┬─────────┬─────────┬───────┤
│ Total   │ Average │ Best    │ Trend │
│ Interv. │ Score   │ Score   │  ↑↓   │
├─────────────────────────────────────┤
│  Recent Interviews                  │
│  [Card] [Card] [Card]               │
├─────────────────────────────────────┤
│  [Start New Interview]              │
└─────────────────────────────────────┘
```

---

## 📋 STEP 8: Features Checklist

### Core Features:
- [x] Voice-based interview
- [x] Real-time transcript
- [x] Waveform visualization
- [x] AI feedback generation
- [x] Complete transcript storage
- [x] Interview history
- [x] Dashboard with stats
- [x] Detailed interview view

### Edge Cases Handled:
- [x] Confused user (AI guides)
- [x] Efficient user (AI probes deeper)
- [x] Chatty user (AI summarizes)
- [x] No speech detected
- [x] Network issues
- [x] API failures (fallback model)

---

## 📋 STEP 9: Production Deployment

### Vercel (Recommended):
```powershell
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Add environment variables in Vercel dashboard
# Settings → Environment Variables
```

### Environment Variables for Production:
```
VITE_SUPABASE_URL=<your-url>
VITE_SUPABASE_ANON_KEY=<your-key>
VITE_OPENROUTER_API_KEY=<your-key>
```

---

## 📋 STEP 10: Demo Video Recording

### What to Show (8-10 minutes):

**Minute 0-1: Landing Page**
- Show clean design
- Click "Get Started Free"

**Minute 1-2: Sign Up & Dashboard**
- Quick signup
- Dashboard with 0 interviews
- Explain stats cards

**Minute 2-5: Live Interview**
- Click "Start New Interview"
- Configure role
- Conduct interview (3-4 Q&A)
- Show waveform, transcript panel
- End interview

**Minute 5-6: Feedback & Storage**
- Show detailed feedback
- Scores breakdown
- Explain data is saved

**Minute 6-7: History & Transcript**
- Go to dashboard
- See updated stats
- Click on interview
- Show full transcript

**Minute 7-9: Edge Cases**
- Quick demo of confused user
- Show AI adaptation
- Error handling

**Minute 9-10: Architecture**
- Show database structure
- Explain JSONB storage
- Mention AI models used

---

## 🐛 Troubleshooting

### Issue: Interviews not saving
**Solution**: Verify RLS policies, check Supabase logs

### Issue: Transcript empty
**Solution**: Ensure `append_message_to_interview` function exists

### Issue: Dashboard shows NaN
**Solution**: No interviews yet, create one to see stats

### Issue: Speech not working
**Solution**: Check browser (use Chrome), microphone permissions

---

## 📞 Support

For issues, check:
1. Browser console for errors
2. Supabase dashboard → Logs
3. Network tab for API calls
4. Database table contents

---

**Everything is ready! Just run the SQL files in order and test! 🚀**
