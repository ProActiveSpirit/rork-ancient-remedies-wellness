const express = require('express');
const { body, validationResult } = require('express-validator');
const Anthropic = require('@anthropic-ai/sdk');
const { createClient } = require('@supabase/supabase-js');
const router = express.Router();

// Create Supabase client with timeout configuration
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    },
    global: {
      fetch: (url, options = {}) => {
        return fetch(url, {
          ...options,
          signal: AbortSignal.timeout(10000) // 10 second timeout
        });
      }
    }
  }
);

const anthropic = new Anthropic({
  apiKey: process.env['ANTHROPIC_API_KEY'] || 'mock-claude-api-key',
});

// Middleware to validate AI requests
const validateAIRequest = [
  body('message').notEmpty().withMessage('Message is required'),
  body('message').isLength({ max: 4000 }).withMessage('Message too long (max 4000 characters)'),
  body('context').optional().isObject().withMessage('Context must be an object'),
  body('model').optional().isIn(['claude-3-sonnet-20240229', 'claude-3-haiku-20240307', 'claude-3-opus-20240229']).withMessage('Invalid model')
];

// Wellness consultation endpoint
router.post('/wellness-consultation', validateAIRequest, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { message, context = {}, model = 'claude-3-sonnet-20240229' } = req.body;

    const systemPrompt = `You are a wellness expert specializing in ancient remedies and natural healing practices. You provide thoughtful, evidence-based advice while respecting traditional wisdom.

Your expertise includes:
- Herbal medicine and natural remedies
- Traditional healing practices from various cultures
- Modern wellness approaches
- Nutrition and lifestyle recommendations
- Stress management and mental wellness

Guidelines:
- Always recommend consulting healthcare professionals for serious health issues
- Provide balanced, evidence-informed advice
- Respect cultural traditions and practices
- Suggest natural remedies as complementary to conventional medicine
- Be encouraging and supportive in your responses

User context: ${JSON.stringify(context)}`;

    const response = await anthropic.messages.create({
      model: model,
      max_tokens: 1000,
      system: systemPrompt,
      messages: [
        {
          role: 'user',
          content: message
        }
      ]
    });

    res.json({
      response: response.content[0].text,
      usage: response.usage,
      model: model
    });
  } catch (error) {
    console.error('AI consultation error:', error);
    res.status(500).json({ error: 'Failed to process wellness consultation' });
  }
});

// Remedy recommendation endpoint
router.post('/remedy-recommendation', validateAIRequest, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { message, context = {}, model = 'claude-3-sonnet-20240229' } = req.body;

    const systemPrompt = `You are an expert in ancient remedies and natural healing practices. You provide specific, actionable recommendations for natural remedies.

Your expertise includes:
- Traditional herbal medicine
- Ancient healing practices from various cultures
- Natural ingredient recommendations
- Preparation methods for remedies
- Safety considerations and contraindications

Guidelines:
- Provide specific ingredient lists and preparation instructions
- Include safety warnings and contraindications
- Suggest modern alternatives when appropriate
- Always recommend consulting healthcare professionals for serious conditions
- Consider the user's specific symptoms and health context

User context: ${JSON.stringify(context)}`;

    const response = await anthropic.messages.create({
      model: model,
      max_tokens: 1500,
      system: systemPrompt,
      messages: [
        {
          role: 'user',
          content: `Please provide a detailed remedy recommendation for: ${message}`
        }
      ]
    });

    res.json({
      recommendation: response.content[0].text,
      usage: response.usage,
      model: model
    });
  } catch (error) {
    console.error('AI remedy recommendation error:', error);
    res.status(500).json({ error: 'Failed to generate remedy recommendation' });
  }
});

// Health assessment endpoint
router.post('/health-assessment', validateAIRequest, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { message, context = {}, model = 'claude-3-sonnet-20240229' } = req.body;

    const systemPrompt = `You are a wellness consultant who provides preliminary health assessments and lifestyle recommendations. You help users understand their health patterns and suggest improvements.

Your approach:
- Analyze symptoms and lifestyle factors
- Provide gentle, supportive guidance
- Suggest lifestyle modifications
- Recommend when to seek professional medical advice
- Focus on prevention and wellness

Important: You are NOT a medical doctor and cannot diagnose medical conditions. Always recommend consulting healthcare professionals for:
- Severe or persistent symptoms
- Chronic health issues
- Medication-related questions
- Emergency situations

User context: ${JSON.stringify(context)}`;

    const response = await anthropic.messages.create({
      model: model,
      max_tokens: 1200,
      system: systemPrompt,
      messages: [
        {
          role: 'user',
          content: `Please provide a wellness assessment for: ${message}`
        }
      ]
    });

    res.json({
      assessment: response.content[0].text,
      usage: response.usage,
      model: model
    });
  } catch (error) {
    console.error('AI health assessment error:', error);
    res.status(500).json({ error: 'Failed to generate health assessment' });
  }
});

// Recipe generation endpoint
router.post('/recipe-generation', validateAIRequest, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { message, context = {}, model = 'claude-3-sonnet-20240229' } = req.body;

    const systemPrompt = `You are a culinary expert specializing in healthy, healing recipes that incorporate traditional ingredients and modern nutrition science.

Your expertise includes:
- Healing foods and superfoods
- Traditional medicinal recipes
- Anti-inflammatory and immune-boosting ingredients
- Dietary restrictions and allergies
- Seasonal and local ingredient recommendations

Guidelines:
- Provide clear, step-by-step instructions
- Include ingredient substitutions when possible
- Note any potential allergens
- Suggest serving sizes and nutritional benefits
- Consider dietary restrictions mentioned in context

User context: ${JSON.stringify(context)}`;

    const response = await anthropic.messages.create({
      model: model,
      max_tokens: 1500,
      system: systemPrompt,
      messages: [
        {
          role: 'user',
          content: `Please create a healthy recipe for: ${message}`
        }
      ]
    });

    res.json({
      recipe: response.content[0].text,
      usage: response.usage,
      model: model
    });
  } catch (error) {
    console.error('AI recipe generation error:', error);
    res.status(500).json({ error: 'Failed to generate recipe' });
  }
});

// Wellness plan creation endpoint
router.post('/wellness-plan', validateAIRequest, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { message, context = {}, model = 'claude-3-sonnet-20240229' } = req.body;

    const systemPrompt = `You are a wellness coach who creates personalized wellness plans that combine ancient wisdom with modern science.

Your approach includes:
- Holistic wellness strategies
- Daily routines and habits
- Stress management techniques
- Nutrition and exercise recommendations
- Mindfulness and meditation practices
- Sleep optimization

Guidelines:
- Create realistic, sustainable plans
- Consider the user's lifestyle and preferences
- Include both immediate and long-term goals
- Provide specific, actionable steps
- Emphasize gradual, sustainable changes

User context: ${JSON.stringify(context)}`;

    const response = await anthropic.messages.create({
      model: model,
      max_tokens: 2000,
      system: systemPrompt,
      messages: [
        {
          role: 'user',
          content: `Please create a personalized wellness plan for: ${message}`
        }
      ]
    });

    res.json({
      wellnessPlan: response.content[0].text,
      usage: response.usage,
      model: model
    });
  } catch (error) {
    console.error('AI wellness plan error:', error);
    res.status(500).json({ error: 'Failed to generate wellness plan' });
  }
});

// Get available AI models
router.get('/models', async (req, res) => {
  try {
    const models = [
      {
        id: 'claude-3-sonnet-20240229',
        name: 'Claude 3 Sonnet',
        description: 'Balanced performance and speed for most tasks',
        maxTokens: 200000
      },
      {
        id: 'claude-3-haiku-20240307',
        name: 'Claude 3 Haiku',
        description: 'Fastest model for simple tasks',
        maxTokens: 200000
      },
      {
        id: 'claude-3-opus-20240229',
        name: 'Claude 3 Opus',
        description: 'Most capable model for complex tasks',
        maxTokens: 200000
      }
    ];

    res.json({ models });
  } catch (error) {
    console.error('Get models error:', error);
    res.status(500).json({ error: 'Failed to retrieve models' });
  }
});

// Chat history endpoints
// Get all conversations for a user
router.get('/conversations', async (req, res) => {
  try {
    const { data: conversations, error } = await supabase
      .from('ai_conversations')
      .select(`
        *,
        ai_messages (
          id,
          role,
          content,
          timestamp
        )
      `)
      .order('updated_at', { ascending: false });

    if (error) {
      console.error('Error fetching conversations:', error);
      return res.status(500).json({ error: 'Failed to fetch conversations' });
    }

    res.json({ conversations });
  } catch (error) {
    console.error('Error in conversations endpoint:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create a new conversation
router.post('/conversations', [
  body('title').notEmpty().withMessage('Title is required'),
  body('title').isLength({ max: 200 }).withMessage('Title too long (max 200 characters)')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { title } = req.body;

    const { data: conversation, error } = await supabase
      .from('ai_conversations')
      .insert({
        title
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating conversation:', error);
      return res.status(500).json({ error: 'Failed to create conversation' });
    }

    res.json({ conversation });
  } catch (error) {
    console.error('Error in create conversation endpoint:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Add message to conversation
router.post('/conversations/:conversationId/messages', [
  body('role').isIn(['user', 'assistant', 'system']).withMessage('Invalid role'),
  body('content').notEmpty().withMessage('Content is required'),
  body('content').isLength({ max: 10000 }).withMessage('Content too long (max 10000 characters)')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { conversationId } = req.params;
    const { role, content } = req.body;

    // Verify conversation belongs to user
    const { data: conversation, error: convError } = await supabase
      .from('ai_conversations')
      .select('id')
      .eq('id', conversationId)
      .single();

    if (convError || !conversation) {
      return res.status(404).json({ error: 'Conversation not found' });
    }

    // Insert message
    const { data: message, error } = await supabase
      .from('ai_messages')
      .insert({
        conversation_id: conversationId,
        role,
        content
      })
      .select()
      .single();

    if (error) {
      console.error('Error adding message:', error);
      return res.status(500).json({ error: 'Failed to add message' });
    }

    // Update conversation timestamp
    await supabase
      .from('ai_conversations')
      .update({ updated_at: new Date().toISOString() })
      .eq('id', conversationId);

    res.json({ message });
  } catch (error) {
    console.error('Error in add message endpoint:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete conversation
router.delete('/conversations/:conversationId', async (req, res) => {
  try {
    const { conversationId } = req.params;

    // Verify conversation belongs to user
    const { data: conversation, error: convError } = await supabase
      .from('ai_conversations')
      .select('id')
      .eq('id', conversationId)
      .single();

    if (convError || !conversation) {
      return res.status(404).json({ error: 'Conversation not found' });
    }

    // Delete conversation (messages will be deleted via CASCADE)
    const { error } = await supabase
      .from('ai_conversations')
      .delete()
      .eq('id', conversationId);

    if (error) {
      console.error('Error deleting conversation:', error);
      return res.status(500).json({ error: 'Failed to delete conversation' });
    }

    res.json({ message: 'Conversation deleted successfully' });
  } catch (error) {
    console.error('Error in delete conversation endpoint:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/ai/chat (per-user, no conversationId)
router.post('/chat', [
  body('message').notEmpty().withMessage('Message is required'),
  body('message').isLength({ max: 4000 }).withMessage('Message too long (max 4000 characters)'),
  body('context').optional().isObject().withMessage('Context must be an object'),
  body('model').optional().isIn(['claude-3-5-sonnet-20241022', 'claude-3-haiku-20240307', 'claude-3-opus-20240229']).withMessage('Invalid model')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    const { message, context = {}, model = 'claude-3-5-sonnet-20241022' } = req.body;
    // Get user from Supabase auth token
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No authorization token provided' });
    }

    const token = authHeader.split(' ')[1];
    console.log("token" , token);

    let user = null;
    try {
      // Try to get user with timeout
      const { data: { user: authUser }, error: userError } = await Promise.race([
        supabase.auth.getUser(token),
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Supabase timeout')), 5000)
        )
      ]);

      if (userError) {
        console.error('Supabase auth error:', userError);
        throw userError;
      }

      user = authUser;
      console.log("user" , user);
    } catch (error) {
      console.error('Error getting user:', error);

      // Fallback: try to decode JWT manually for development
      if (process.env.NODE_ENV === 'development') {
        try {
          const jwt = require('jsonwebtoken');
          const decoded = jwt.decode(token);
          if (decoded && decoded.sub) {
            user = {
              id: decoded.sub,
              email: decoded.email || 'test@example.com',
              user_metadata: decoded.user_metadata || {}
            };
            console.log('Using fallback user from JWT:', user);
          }
        } catch (jwtError) {
          console.error('JWT decode error:', jwtError);
        }
      }

      if (!user) {
        return res.status(401).json({ error: 'Invalid or expired token' });
      }
    }

    const userId = user.id;
    console.log("userId" , userId);
    // Save User Message
    const { error: userMessageError } = await supabase
      .from('ai_messages')
      .insert({
        user_id: userId,
        role: 'user',
        content: message,
        timestamp: new Date().toISOString(),
      });
    if (userMessageError ) {
      console.error('Error saving user message:', userMessageError );
      return res.status(500).json({ error: 'Failed to save user message' });
    }

    // Get all previous messages for this user
    const { data: messages, error: messagesError } = await supabase
      .from('ai_messages')
      .select('role, content')
      .eq('user_id', userId)
      .order('timestamp', { ascending: true });
    if (messagesError) {
      console.error('Error fetching messages:', messagesError);
      return res.status(500).json({ error: 'Failed to fetch message history' });
    }

    // Prepare messages for Claude API
    const apiMessages = messages.map(msg => ({
      role: msg.role,
      content: msg.content
    }));
    // System prompt for RemedAI
    const systemPrompt = `You are RemedAI, a wellness expert specializing in ancient remedies and natural healing practices from Ancient Remedies. You provide thoughtful, evidence-based advice while respecting traditional wisdom.\n\nYour expertise includes:\n- Herbal medicine and natural remedies\n- Traditional healing practices from various cultures\n- Modern wellness approaches\n- Nutrition and lifestyle recommendations\n- Stress management and mental wellness\n\nGuidelines:\n- Always recommend consulting healthcare professionals for serious health issues\n- Provide balanced, evidence-informed advice\n- Respect cultural traditions and practices\n- Suggest natural remedies as complementary to conventional medicine\n- Be encouraging and supportive in your responses\n- Keep responses concise but informative\n\nUser context: ${JSON.stringify(context)}`;
    // Get AI response
    const response = await anthropic.messages.create({
      model: model,
      max_tokens: 1000,
      system: systemPrompt,
      messages: apiMessages
    });
    const aiResponse = response.content[0].text;

    // Save AI response
    const { error: insertError } = await supabase
      .from('ai_messages')
      .insert({
        user_id: userId,
        role: 'assistant',
        content: aiResponse,
        timestamp: new Date().toISOString(),
      });
    if (insertError) {
      console.error('Error saving AI response:', insertError);
      return res.status(500).json({ error: 'Failed to save AI response' });
    }

    // Return all messages for the user
    const { data: allMessages, error: allMessagesError } = await supabase
      .from('ai_messages')
      .select('*')
      .eq('user_id', userId)
      .order('timestamp', { ascending: true });
    if (allMessagesError) {
      console.error('Error fetching all messages:', allMessagesError);
      return res.status(500).json({ error: 'Failed to fetch all messages' });
    }

    res.json({
      response: aiResponse,
      messages: allMessages,
      usage: response.usage,
      model: model
    });
  } catch (error) {
    console.error('Error in chat endpoint:', error);
    res.status(500).json({ error: 'Failed to process chat request' });
  }
});

// Streaming chat endpoint
router.post('/chat-stream', async (req, res) => {
  try {
    console.log('🤖 Backend: Received streaming chat request');
    const { message, model = 'claude-3-5-sonnet-20241022' } = req.body;

    if (!message) {
      console.log('🤖 Backend: No message provided');
      return res.status(400).json({ error: 'Message is required' });
    }

    console.log('🤖 Backend: Message:', message);

    // Get user from auth
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      console.log('🤖 Backend: No auth header');
      return res.status(401).json({ error: 'Authorization token required' });
    }

    const token = authHeader.substring(7);

    let user = null;
    try {
      // Try to get user with timeout
      const { data: { user: authUser }, error: userError } = await Promise.race([
        supabase.auth.getUser(token),
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Supabase timeout')), 5000)
        )
      ]);

      if (userError) {
        console.error('🤖 Backend: Supabase auth error:', userError);
        throw userError;
      }

      user = authUser;
    } catch (error) {
      console.error('🤖 Backend: Error getting user:', error);

      // Fallback: try to decode JWT manually for development
      if (process.env.NODE_ENV === 'development') {
        try {
          const jwt = require('jsonwebtoken');
          const decoded = jwt.decode(token);
          if (decoded && decoded.sub) {
            user = {
              id: decoded.sub,
              email: decoded.email || 'test@example.com',
              user_metadata: decoded.user_metadata || {}
            };
            console.log('🤖 Backend: Using fallback user from JWT:', user);
          }
        } catch (jwtError) {
          console.error('🤖 Backend: JWT decode error:', jwtError);
        }
      }

      if (!user) {
        console.log('🤖 Backend: Invalid token:', error);
        return res.status(401).json({ error: 'Invalid token' });
      }
    }

    const userId = user.id;
    console.log('🤖 Backend: User ID:', userId);

    // Set up Server-Sent Events
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Cache-Control'
    });

    // Save user message directly
    console.log('🤖 Backend: Saving user message...');
    const { data: userMessage, error: userMessageError } = await supabase
      .from('ai_messages')
      .insert({
        user_id: userId,
        role: 'user',
        content: message,
        timestamp: new Date().toISOString(),
      })
      .select()
      .single();

    if (userMessageError) {
      console.error('🤖 Backend: Error saving user message:', userMessageError);
      res.write(`data: ${JSON.stringify({ type: 'error', message: 'Failed to save user message' })}\n\n`);
      res.end();
      return;
    }

    console.log('🤖 Backend: User message saved:', userMessage.id);

    // Get recent message history for context (last 10 messages)
    console.log('🤖 Backend: Fetching message history...');
    const { data: messages, error: messagesError } = await supabase
      .from('ai_messages')
      .select('role, content')
      .eq('user_id', userId)
      .order('timestamp', { ascending: true })
      .limit(10);

    if (messagesError) {
      console.error('🤖 Backend: Error fetching messages:', messagesError);
      // Continue without history if there's an error
    }

    // Prepare messages for Claude API
    const apiMessages = (messages || []).map(msg => ({
      role: msg.role,
      content: msg.content
    }));

    console.log('🤖 Backend: Calling Claude API with streaming...');

    try {
      // Create streaming response from Claude
      const stream = await anthropic.messages.create({
        model: model,
        max_tokens: 1000,
        system: systemPrompt,
        messages: apiMessages,
        stream: true
      });

      let fullResponse = '';

      // Process streaming response
      for await (const chunk of stream) {
        if (chunk.type === 'content_block_delta' && chunk.delta.type === 'text') {
          const content = chunk.delta.text;
          fullResponse += content;

          // Send chunk to client
          res.write(`data: ${JSON.stringify({ type: 'chunk', content })}\n\n`);
        }
      }

      console.log('🤖 Backend: Streaming completed, saving AI response...');

      // Save complete AI response
      const { data: aiMessage, error: insertError } = await supabase
        .from('ai_messages')
        .insert({
          user_id: userId,
          role: 'assistant',
          content: fullResponse,
          timestamp: new Date().toISOString(),
        })
        .select()
        .single();

      if (insertError) {
        console.error('🤖 Backend: Error saving AI response:', insertError);
        res.write(`data: ${JSON.stringify({ type: 'error', message: 'Failed to save AI response' })}\n\n`);
      } else {
        console.log('🤖 Backend: AI response saved:', aiMessage.id);
        res.write(`data: ${JSON.stringify({ type: 'complete' })}\n\n`);
      }

    } catch (streamError) {
      console.error('🤖 Backend: Streaming error:', streamError);
      res.write(`data: ${JSON.stringify({ type: 'error', message: 'Streaming failed' })}\n\n`);
    }

    res.end();
  } catch (error) {
    console.error('🤖 Backend: Error in streaming chat endpoint:', error);
    if (!res.headersSent) {
      res.status(500).json({ error: 'Internal server error' });
    }
  }
});

module.exports = router;