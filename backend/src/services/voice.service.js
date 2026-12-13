import OpenAI from 'openai';
import dotenv from 'dotenv';
dotenv.config();

const apiKey = process.env.OPENAI_API_KEY;
let openai = null;
if (apiKey && apiKey.trim().length > 10 && !apiKey.includes('your-key')) {
  try {
    openai = new OpenAI({ apiKey: apiKey.trim() });
  } catch (err) {
    console.warn('[Voice Service] OpenAI initialization warning:', err.message);
  }
}

export const voiceService = {
  /**
   * Cleans text for speech synthesis (strips markdown syntax, pipes, hashes)
   */
  sanitizeForSpeech: (text) => {
    if (!text) return '';
    return text
      .replace(/\|.*\|/g, '') // remove markdown table lines
      .replace(/[#*`_~]/g, '') // remove formatting symbols
      .replace(/₹/g, 'Rupees ') // speak Rupees
      .replace(/\s+/g, ' ')
      .trim();
  },

  /**
   * OpenAI TTS synthesis if enabled, otherwise signals client Web Speech API
   */
  generateSpeech: async (text, voice = 'alloy') => {
    const cleanText = voiceService.sanitizeForSpeech(text);

    if (openai) {
      try {
        const mp3 = await openai.audio.speech.create({
          model: 'tts-1',
          voice: voice,
          input: cleanText
        });
        const buffer = Buffer.from(await mp3.arrayBuffer());
        return {
          useClientTts: false,
          audioBase64: buffer.toString('base64'),
          text: cleanText
        };
      } catch (err) {
        console.warn('[Voice Service] OpenAI TTS failed, fallback to client speech:', err.message);
      }
    }

    return {
      useClientTts: true,
      text: cleanText
    };
  }
};
