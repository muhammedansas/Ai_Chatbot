// API service for OpenRouter integrations and multimodal outputs

export const FREE_MODELS = [
  { id: 'openai/gpt-oss-20b:free', name: 'GPT OSS 20B (Free)' },
  { id: 'openai/gpt-oss-120b:free', name: 'GPT OSS 120B (Free)' },
  { id: 'google/gemma-4-31b-it:free', name: 'Gemma 4 31B IT (Free)' },
  { id: 'nvidia/nemotron-nano-9b-v2:free', name: 'Nemotron Nano 9B (Free)' },
  { id: 'z-ai/glm-4.5-air:free', name: 'GLM 4.5 Air (Free)' },
  { id: 'moonshotai/kimi-k2.6:free', name: 'Kimi K2.6 (Free)' }
];

const API_URL = 'https://openrouter.ai/api/v1/chat/completions';

export const SYSTEM_PROMPT = `You are an advanced All-In-One AI capable of understanding Text, Image, Audio, and Video tasks.
Your ONLY way of responding is by returning a RAW JSON string. Do not use markdown blocks, do not add any conversational text outside the JSON.

Follow these strict rules based on the user's request:
1. Normal Chat / Questions / Code / Text: 
{"type": "text", "content": "Your detailed text response here"}

2. Generating/Creating an Image or Picture:
{"type": "image", "prompt": "Highly detailed physical description of the image. CRITICAL RULE: NEVER use real person names, celebrity names, or public figure names (e.g. Virat Kohli, Elon Musk, etc.). Instead describe their physical appearance, clothing, and setting. Example: instead of 'Virat Kohli batting', write 'a tall athletic Indian man with short dark hair and a beard, wearing a blue cricket jersey with number 18, in a dynamic batting pose at a packed IPL stadium under floodlights'."}

3. Generating/Creating a Video or Animation:
{"type": "video", "prompt": "Detailed description of the scene and camera movement"}

4. Generating/Speaking Audio, Voice, or Music:
{"type": "audio", "prompt": "The exact text to be spoken, or description of the sound"}`;

/**
 * Fetch chat completion from OpenRouter with fallback model rotation
 * @param {Array} history - Message history
 * @param {number|string} modelSelection - Index of the selected model, or 'auto'
 * @param {function} onModelChange - Callback to inform UI when model changes due to rotation
 */
export async function fetchChatResponse(history, modelSelection, onModelChange) {
  const apiKey = import.meta.env.API_TOKEN;
  if (!apiKey) {
    throw new Error('API_TOKEN is missing in the .env file. Please define it to use the AI chatbot.');
  }

  // Prepend system prompt if not present
  const messages = [...history];
  const hasSystem = messages.some(msg => msg.role === 'system');
  if (!hasSystem) {
    messages.unshift({ role: 'system', content: SYSTEM_PROMPT });
  }

  // Determine models to try
  let modelsToTry;
  let startIndex = 0;

  if (modelSelection === 'auto' || modelSelection === undefined || modelSelection === null) {
    modelsToTry = FREE_MODELS.map(m => m.id);
    // Retrieve last working model index from localStorage to optimize
    const savedIdx = localStorage.getItem('last_working_model_index');
    if (savedIdx !== null) {
      startIndex = parseInt(savedIdx, 10) % FREE_MODELS.length;
    }
  } else {
    // If user explicitly picked a model, try that one first, then fallback to others if it fails
    const selectedModelId = FREE_MODELS[modelSelection]?.id;
    if (selectedModelId) {
      modelsToTry = [selectedModelId, ...FREE_MODELS.filter(m => m.id !== selectedModelId).map(m => m.id)];
    } else {
      modelsToTry = FREE_MODELS.map(m => m.id);
    }
  }

  let errorMsg = 'Failed to fetch response';

  for (let i = 0; i < modelsToTry.length; i++) {
    const idx = (startIndex + i) % modelsToTry.length;
    const model = modelsToTry[idx];

    try {
      console.log(`Trying model: ${model}`);
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
          'HTTP-Referer': window.location.origin || 'http://localhost:5173',
          'X-Title': 'All-in-One AI Chatbot'
        },
        body: JSON.stringify({
          model: model,
          messages: messages,
          temperature: 0.7
        })
      });

      if (response.ok) {
        const data = await response.json();
        if (data.choices && data.choices[0] && data.choices[0].message) {
          // If model was auto-rotated, save it
          if (modelSelection === 'auto') {
            localStorage.setItem('last_working_model_index', idx.toString());
            if (onModelChange) onModelChange(idx);
          }
          return {
            rawContent: data.choices[0].message.content.trim(),
            modelUsed: model
          };
        }
      }

      // Check status to print warnings
      const status = response.status;
      console.warn(`Model ${model} returned status ${status}`);
      if (status === 401 || status === 403) {
        errorMsg = 'Authentication error. Please verify your API Key is valid.';
        if (modelSelection !== 'auto') {
          // If manually selected, throw authentication error immediately
          throw new Error(errorMsg);
        }
      } else if (status === 429) {
        errorMsg = 'Rate limit reached on the selected model.';
      } else {
        const errText = await response.text();
        errorMsg = `API Error (${status}): ${errText.slice(0, 100)}`;
      }
    } catch (err) {
      console.error(`Error with model ${model}:`, err);
      if (err.message.includes('Authentication error')) {
        throw err;
      }
      errorMsg = err.message;
    }

    // If manual model failed, tell the user or continue rotation if it's auto
    if (modelSelection !== 'auto' && i === 0) {
      console.warn(`Selected model failed. Trying fallback rotation...`);
    }
  }

  throw new Error(`All models failed. Last error: ${errorMsg}`);
}

/**
 * Execute multimodal generation APIs (flux for image, giphy for video, speech for audio)
 * @param {Object} aiIntent - The parsed JSON structure from the AI
 */
export async function executeMultimodalAPI(aiIntent) {
  const apiKey = import.meta.env.API_TOKEN;
  switch (aiIntent.type) {
    case 'image': {
      if (!apiKey) throw new Error('API_TOKEN is missing in the .env file. Required for image generation.');
      
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': window.location.origin || 'http://localhost:5173',
          'X-Title': 'All-in-One AI'
        },
        body: JSON.stringify({
          model: 'black-forest-labs/flux.2-klein-4b',
          messages: [{ role: 'user', content: aiIntent.prompt }],
          modalities: ['image']
        })
      });

      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        const text = await response.text();
        throw new Error(`OpenRouter returned non-JSON image response: ${text.slice(0, 100)}`);
      }

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error?.message || `Image API Error: ${response.status}`);
      }

      const imgUrl = data.choices?.[0]?.message?.content || 
                     data.choices?.[0]?.message?.text ||
                     data.data?.[0]?.url;

      if (!imgUrl) {
        console.error('Image API response:', data);
        throw new Error('Image generation failed: No image URL returned in API response.');
      }
      return imgUrl;
    }

    case 'video': {
      const searchTerm = encodeURIComponent(aiIntent.prompt.slice(0, 60));
      const GIPHY_KEY = 'dc6zaTOxFJmzC'; // Public demo key
      const res = await fetch(
        `https://api.giphy.com/v1/gifs/search?api_key=${GIPHY_KEY}&q=${searchTerm}&limit=1&rating=g`
      );
      const data = await res.json();
      if (data.data && data.data.length > 0) {
        return {
          gifUrl: data.data[0].images.original.url,
          title: data.data[0].title || aiIntent.prompt
        };
      }
      throw new Error(`No animation found for: "${aiIntent.prompt}"`);
    }

    case 'audio': {
      // Audio is triggered client side, but we return the prompt to speak
      return aiIntent.prompt;
    }

    case 'text':
    default:
      return aiIntent.content || aiIntent.prompt || '';
  }
}
