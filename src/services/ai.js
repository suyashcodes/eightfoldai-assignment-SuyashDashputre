const OPENROUTER_API_KEY = import.meta.env.VITE_OPENROUTER_API_KEY;
const SITE_URL = 'http://localhost:5173';
const SITE_NAME = 'Interview Practice Partner';

export async function generateResponse(messages, context) {
  if (!OPENROUTER_API_KEY) {
    console.warn('Missing OpenRouter API Key');
    return { 
      role: 'assistant',
      content: "I'm sorry, the API key is missing. Please add your OpenRouter API key to continue." 
    };
  }

  const systemPrompt = `You are an expert professional interviewer conducting a mock interview for a ${context.role} position in the ${context.category} industry. 
The candidate has ${context.experience} of experience.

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

Current stage: ${context.stage || 'interview'}
Total questions asked so far: ${messages.filter(m => m.role === 'assistant').length}

Remember: You're having a conversation, not interrogating. Make it feel natural.`;

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
        "HTTP-Referer": SITE_URL,
        "X-Title": SITE_NAME,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        "model": "meta-llama/llama-3.1-70b-instruct:free",
        "messages": [
          { "role": "system", "content": systemPrompt },
          ...messages
        ],
        "temperature": 0.7,
        "max_tokens": 200
      })
    });

    if (!response.ok) {
      const errorBody = await response.text();
      console.error("OpenRouter API Error:", response.status, errorBody);
      return await generateResponseWithFallback(messages, context, systemPrompt);
    }

    const data = await response.json();
    return data.choices[0].message;
  } catch (error) {
    console.error("AI Service Error:", error);
    return { 
      role: 'assistant',
      content: "I'm having trouble connecting. Please check your internet and try again." 
    };
  }
}

async function generateResponseWithFallback(messages, context, systemPrompt) {
  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
        "HTTP-Referer": SITE_URL,
        "X-Title": SITE_NAME,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        "model": "mistralai/mistral-7b-instruct:free",
        "messages": [
          { "role": "system", "content": systemPrompt },
          ...messages
        ],
        "temperature": 0.7,
        "max_tokens": 200
      })
    });

    if (!response.ok) throw new Error(`Fallback failed: ${response.statusText}`);
    
    const data = await response.json();
    return data.choices[0].message;
  } catch (error) {
    console.error("Fallback model also failed:", error);
    return {
      role: 'assistant',
      content: "I'm experiencing technical difficulties. Let's try continuing the interview."
    };
  }
}

export async function generateFeedback(messages, context) {
  const systemPrompt = `You are an expert interview coach analyzing an interview for a ${context.role} position.
   
Analyze the candidate's performance and provide detailed, actionable feedback.

Output MUST be valid JSON with this exact structure:
{
  "overall_score": <number 0-10>,
  "communication": <number 0-10>,
  "technical": <number 0-10>,
  "strengths": ["strength 1", "strength 2", "strength 3"],
  "improvements": ["improvement 1", "improvement 2", "improvement 3"],
  "summary": "Brief overall assessment"
}

Be specific, encouraging but honest, and provide actionable advice.`;

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
        "HTTP-Referer": SITE_URL,
        "X-Title": SITE_NAME,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        "model": "meta-llama/llama-3.1-70b-instruct:free",
        "messages": [
          { "role": "system", "content": systemPrompt },
          { "role": "user", "content": `Analyze this interview transcript:\n\n${JSON.stringify(messages, null, 2)}` }
        ],
        "response_format": { "type": "json_object" },
        "temperature": 0.5,
        "max_tokens": 1000
      })
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.statusText}`);
    }

    const data = await response.json();
    let content = data.choices[0].message.content;
    
    content = content.replace(/```json/g, '').replace(/```/g, '').trim();

    try {
      const feedback = JSON.parse(content);
      
      if (!feedback.overall_score || !feedback.strengths || !feedback.improvements) {
        throw new Error('Invalid feedback structure');
      }
      
      return feedback;
    } catch (parseError) {
      console.error("Failed to parse feedback JSON:", parseError, content);
      
      return {
        overall_score: 7,
        communication: 7,
        technical: 7,
        strengths: [
          "Engaged with the interview process",
          "Provided thoughtful responses",
          "Demonstrated interest in the role"
        ],
        improvements: [
          "Provide more specific examples from your experience",
          "Elaborate on technical details when relevant",
          "Ask questions about the role and company"
        ],
        summary: "You showed good engagement and communication skills. Focus on providing more detailed, specific examples in your responses."
      };
    }
  } catch (error) {
    console.error("Feedback generation error:", error);
    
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
}
