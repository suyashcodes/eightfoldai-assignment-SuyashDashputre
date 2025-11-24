const OPENROUTER_API_KEY = import.meta.env.VITE_OPENROUTER_API_KEY;
const OPENAI_API_KEY = import.meta.env.VITE_OPENAI_API_KEY;
const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const SITE_URL = 'http://localhost:5173';
const SITE_NAME = 'Interview Practice Partner';

// ============================================
// MODEL CASCADE CONFIGURATION
// Try models from best to fallback
// Priority: Gemini Flash (free) -> Mistral -> Others
// ============================================

const INTERVIEW_MODELS = [
  { provider: 'gemini', model: 'gemini-1.5-flash', name: 'Gemini Flash' },
  { provider: 'openrouter', model: 'mistralai/mistral-7b-instruct:free', name: 'Mistral 7B' },
  { provider: 'openrouter', model: 'google/gemini-flash-1.5-8b', name: 'Gemini Flash 8B' },
  { provider: 'openrouter', model: 'openai/gpt-3.5-turbo', name: 'GPT-3.5 via OpenRouter' },
  { provider: 'openai', model: 'gpt-3.5-turbo', name: 'ChatGPT 3.5' }
];

const FEEDBACK_MODELS = [
  { provider: 'gemini', model: 'gemini-1.5-flash', name: 'Gemini Flash' },
  { provider: 'openrouter', model: 'mistralai/mistral-7b-instruct:free', name: 'Mistral 7B' },
  { provider: 'openrouter', model: 'google/gemini-flash-1.5-8b', name: 'Gemini Flash 8B' },
  { provider: 'openrouter', model: 'openai/gpt-3.5-turbo', name: 'GPT-3.5 via OpenRouter' },
  { provider: 'openai', model: 'gpt-3.5-turbo', name: 'ChatGPT 3.5' }
];

// ============================================
// MAIN FUNCTIONS
// ============================================

export async function generateResponse(messages, context) {
  if (!GEMINI_API_KEY && !OPENROUTER_API_KEY && !OPENAI_API_KEY) {
    console.warn('Missing API Keys');
    return { 
      role: 'assistant',
      content: "I'm sorry, no API keys are configured. Please add Gemini, OpenRouter or OpenAI API key to continue." 
    };
  }

  // Build detailed system prompt
  let systemPrompt = `You are an expert professional interviewer conducting a mock interview for a ${context.role} position in the ${context.industry} industry.
The candidate has ${context.experience} of experience.

${context.jobDescription ? `
JOB DESCRIPTION:
${context.jobDescription}

Based on this job description, tailor your questions to match the specific requirements, skills, and responsibilities mentioned.
` : ''}

IMPORTANT GUIDELINES:
1. Ask ONE clear, relevant question at a time
2. Listen carefully to responses and ask thoughtful follow-up questions
3. Keep your questions concise (1-2 sentences max for voice delivery)
4. Be professional but warm and encouraging
5. Adapt your difficulty based on the candidate's experience level
6. Cover behavioral, technical (if applicable), and situational questions
7. If the candidate seems confused or goes off-topic, gently guide them back
8. If the candidate gives short answers, probe deeper with follow-ups
9. If the candidate is chatty, acknowledge their points and move forward
10. After 5-7 question exchanges, start wrapping up the interview naturally

${context.jobDescription ? 'Focus on skills and requirements from the job description.' : 'Ask general industry-standard questions.'}

Current stage: ${context.stage || 'interview'}
Total questions asked so far: ${messages.filter(m => m.role === 'assistant').length}

Remember: You're having a conversation, not interrogating. Make it feel natural.`;

  // Try each model in cascade
  for (let i = 0; i < INTERVIEW_MODELS.length; i++) {
    const modelConfig = INTERVIEW_MODELS[i];
    
    try {
      console.log(`Trying model ${i + 1}/${INTERVIEW_MODELS.length}: ${modelConfig.name}`);
      
      const response = await tryModel(modelConfig, systemPrompt, messages, {
        temperature: 0.7,
        max_tokens: 200
      });
      
      if (response) {
        console.log(`✓ Success with ${modelConfig.name}`);
        return response;
      }
    } catch (error) {
      console.warn(`✗ ${modelConfig.name} failed:`, error.message);
      
      // If this is the last model, return error
      if (i === INTERVIEW_MODELS.length - 1) {
        return {
          role: 'assistant',
          content: "I'm having trouble connecting. Please check your internet and try again."
        };
      }
    }
  }
}

export async function generateFeedback(messages, context) {
  const systemPrompt = `You are an expert interview coach analyzing a CANDIDATE's (job seeker's) performance in a mock interview.

CANDIDATE BEING EVALUATED:
- Target Role: ${context.role}
- Industry: ${context.industry}
- Experience Level: ${context.experience}
${context.jobDescription ? `- Job Description: ${context.jobDescription}` : ''}

INTERVIEW STRUCTURE:
In the transcript below:
- "assistant" messages = INTERVIEWER (AI asking questions)
- "user" messages = CANDIDATE (the person being evaluated - THIS IS WHO YOU'RE ANALYZING)

YOUR TASK: Analyze ONLY the CANDIDATE's responses (user messages). Ignore interviewer quality.

EVALUATION CRITERIA FOR CANDIDATE:
1. **Communication Skills**: 
   - How clearly did the candidate explain their thoughts?
   - Did they structure answers well (STAR method, logical flow)?
   - Were responses concise or rambling?

2. **Technical Knowledge**: 
   - Did they demonstrate relevant skills for ${context.role}?
   - Did they provide specific examples from experience?
   - How deep was their technical understanding?

3. **Job Fit**:
   - Do their answers show they understand the role?
   - Did they relate experience to job requirements?
   ${context.jobDescription ? '- How well do they match the job description?' : ''}

4. **Response Quality**:
   - Did they answer questions directly?
   - Did they provide concrete examples?
   - Were responses professional and relevant?

SCORING RUBRIC (for CANDIDATE only):
- 9-10: Exceptional - Clear answers, strong examples, deep knowledge, perfect job fit
- 7-8: Strong - Good communication, relevant experience, solid technical knowledge
- 5-6: Average - Basic answers, some examples, adequate but not impressive
- 3-4: Below Average - Vague responses, weak examples, limited technical depth
- 0-2: Poor - Unclear answers, no examples, irrelevant or minimal responses

CRITICAL: You are analyzing the CANDIDATE (user), NOT the interviewer (assistant).

Output MUST be valid JSON:
{
  "overall_score": <number 0-10 based on candidate's overall performance>,
  "communication": <number 0-10 for candidate's clarity and articulation>,
  "technical": <number 0-10 for candidate's knowledge and skills>,
  "strengths": ["specific strength from candidate's answers", "another candidate strength", "third candidate strength"],
  "improvements": ["specific area where candidate needs improvement", "another improvement area", "third improvement"],
  "summary": "2-3 sentences about candidate's interview performance and readiness for the role"
}

${context.jobDescription ? 'Compare candidate responses against job requirements. Highlight gaps in their skills/experience.' : ''}

Be HONEST and SPECIFIC. Analyze the CANDIDATE (user messages), not the interviewer.`;

  // Try each feedback model in cascade
  for (let i = 0; i < FEEDBACK_MODELS.length; i++) {
    const modelConfig = FEEDBACK_MODELS[i];
    
    try {
      console.log(`Trying feedback model ${i + 1}/${FEEDBACK_MODELS.length}: ${modelConfig.name}`);
      
      // Pass interview messages directly without wrapping in another system prompt
      const response = await tryModelDirect(modelConfig, systemPrompt, messages, {
        temperature: 0.3,
        max_tokens: 1500,
        userPrompt: `INTERVIEW TRANSCRIPT - Analyze the CANDIDATE's performance (user messages only):

${JSON.stringify(messages, null, 2)}

Remember: 
- "assistant" = interviewer asking questions (IGNORE this)
- "user" = candidate answering (ANALYZE THIS)

Provide honest, specific feedback on the CANDIDATE's interview performance.`
      });
      
      if (!response) continue;
      
      let content = response.content;
      content = content.replace(/```json/g, '').replace(/```/g, '').trim();
      
      const feedback = JSON.parse(content);
      
      if (feedback.overall_score && feedback.strengths && feedback.improvements) {
        console.log(`✓ Feedback generated successfully with ${modelConfig.name}`);
        return feedback;
      }
    } catch (error) {
      console.warn(`✗ ${modelConfig.name} feedback failed:`, error.message);
    }
  }

  // If all models fail, return default feedback
  console.warn('All feedback models failed, returning default');
  return {
    overall_score: 7,
    communication: 7,
    technical: 6,
    strengths: [
      "Participated in the full interview",
      "Communicated clearly",
      "Remained professional throughout"
    ],
    improvements: [
      "Practice providing more detailed answers",
      "Prepare specific examples from your experience",
      "Research common interview questions for your role"
    ],
    summary: "You completed the interview successfully. With more practice and preparation, you'll see great improvement."
  };
}

// ============================================
// HELPER FUNCTIONS
// ============================================

async function tryModel(modelConfig, systemPrompt, messages, options = {}) {
  const { provider, model } = modelConfig;
  
  if (provider === 'gemini') {
    if (!GEMINI_API_KEY) return null;
    
    // Combine system prompt with first user message for Gemini
    const geminiMessages = messages.map(msg => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: msg.content }]
    }));
    
    // Add system prompt as first user message
    geminiMessages.unshift({
      role: 'user',
      parts: [{ text: systemPrompt + "\n\nPlease start the interview now." }]
    });
    
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GEMINI_API_KEY}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        contents: geminiMessages,
        generationConfig: {
          temperature: options.temperature || 0.7,
          maxOutputTokens: options.max_tokens || 200
        }
      })
    });

    if (!response.ok) {
      const errorBody = await response.text();
      throw new Error(`Gemini Error: ${response.status} - ${errorBody}`);
    }

    const data = await response.json();
    return {
      role: 'assistant',
      content: data.candidates[0].content.parts[0].text
    };
    
  } else if (provider === 'openrouter') {
    if (!OPENROUTER_API_KEY) return null;
    
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
        "HTTP-Referer": SITE_URL,
        "X-Title": SITE_NAME,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model,
        messages: [
          { "role": "system", "content": systemPrompt },
          ...messages
        ],
        temperature: options.temperature || 0.7,
        max_tokens: options.max_tokens || 200
      })
    });

    if (!response.ok) {
      const errorBody = await response.text();
      throw new Error(`OpenRouter Error: ${response.status} - ${errorBody}`);
    }

    const data = await response.json();
    return data.choices[0].message;
    
  } else if (provider === 'openai') {
    if (!OPENAI_API_KEY || OPENAI_API_KEY === 'your_openai_api_key_here') {
      console.warn('OpenAI API key not configured');
      return null;
    }
    
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${OPENAI_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model,
        messages: [
          { "role": "system", "content": systemPrompt },
          ...messages
        ],
        temperature: options.temperature || 0.7,
        max_tokens: options.max_tokens || 200
      })
    });

    if (!response.ok) {
      const errorBody = await response.text();
      throw new Error(`OpenAI Error: ${response.status} - ${errorBody}`);
    }

    const data = await response.json();
    return data.choices[0].message;
  }
  
  return null;
}

async function tryModelDirect(modelConfig, systemPrompt, messages, options = {}) {
  const { provider, model } = modelConfig;
  const userPrompt = options.userPrompt || '';
  
  if (provider === 'gemini') {
    if (!GEMINI_API_KEY) return null;
    
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GEMINI_API_KEY}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        contents: [{
          role: 'user',
          parts: [{ text: systemPrompt + "\n\n" + userPrompt }]
        }],
        generationConfig: {
          temperature: options.temperature || 0.3,
          maxOutputTokens: options.max_tokens || 1500
        }
      })
    });

    if (!response.ok) {
      const errorBody = await response.text();
      throw new Error(`Gemini Error: ${response.status}`);
    }

    const data = await response.json();
    return {
      role: 'assistant',
      content: data.candidates[0].content.parts[0].text
    };
    
  } else if (provider === 'openrouter') {
    if (!OPENROUTER_API_KEY) return null;
    
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
        "HTTP-Referer": SITE_URL,
        "X-Title": SITE_NAME,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model,
        messages: [
          { "role": "system", "content": systemPrompt },
          { "role": "user", "content": userPrompt }
        ],
        temperature: options.temperature || 0.7,
        max_tokens: options.max_tokens || 1500
      })
    });

    if (!response.ok) {
      const errorBody = await response.text();
      throw new Error(`OpenRouter Error: ${response.status}`);
    }

    const data = await response.json();
    return data.choices[0].message;
    
  } else if (provider === 'openai') {
    if (!OPENAI_API_KEY || OPENAI_API_KEY === 'your_openai_api_key_here') {
      console.warn('OpenAI API key not configured');
      return null;
    }
    
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${OPENAI_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model,
        messages: [
          { "role": "system", "content": systemPrompt },
          { "role": "user", "content": userPrompt }
        ],
        temperature: options.temperature || 0.7,
        max_tokens: options.max_tokens || 1500
      })
    });

    if (!response.ok) {
      const errorBody = await response.text();
      throw new Error(`OpenAI Error: ${response.status}`);
    }

    const data = await response.json();
    return data.choices[0].message;
  }
  
  return null;
}
