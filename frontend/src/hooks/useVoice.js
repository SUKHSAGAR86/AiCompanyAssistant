import { useState, useEffect, useRef, useCallback } from 'react';
import toast from 'react-hot-toast';
import { transliterateToHinglish } from '../utils/hinglishTransliterator';

export const useVoice = ({ 
  onTranscript = null, 
  onFinalResult = null,
  initialLang = 'hi-IN' // Default to Hindi/Hinglish since user is speaking Hindi!
} = {}) => {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [ttsSupported, setTtsSupported] = useState(false);
  const [lang, setLang] = useState(initialLang); // 'hi-IN' or 'en-IN'
  const [transcript, setTranscript] = useState('');
  const [voices, setVoices] = useState([]);

  // Store callbacks in refs to prevent useEffect from re-running on every render
  const onTranscriptRef = useRef(onTranscript);
  const onFinalResultRef = useRef(onFinalResult);
  const recognitionRef = useRef(null);
  const isListeningRef = useRef(false);

  useEffect(() => {
    onTranscriptRef.current = onTranscript;
  }, [onTranscript]);

  useEffect(() => {
    onFinalResultRef.current = onFinalResult;
  }, [onFinalResult]);

  // Load TTS voices safely with async event handling
  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      setTtsSupported(true);

      const updateVoices = () => {
        const availableVoices = window.speechSynthesis.getVoices();
        if (availableVoices && availableVoices.length > 0) {
          setVoices(availableVoices);
        }
      };

      updateVoices();
      window.speechSynthesis.onvoiceschanged = updateVoices;
    }
  }, []);

  // Initialize SpeechRecognition once
  useEffect(() => {
    const SpeechRecognition = typeof window !== 'undefined' 
      ? (window.SpeechRecognition || window.webkitSpeechRecognition) 
      : null;

    if (SpeechRecognition) {
      setSpeechSupported(true);
      const recognition = new SpeechRecognition();
      recognition.continuous = true; // Keep listening so user speech is not cut off
      recognition.interimResults = true; // Live typing as the user speaks!
      recognition.maxAlternatives = 1;
      // Use hi-IN recognizer even in en-IN mode so speaking Hindi/Hinglish is
      // captured accurately and then transliterated to Romanized Hinglish.
      recognition.lang = lang === 'en-IN' ? 'hi-IN' : lang;

      recognition.onstart = () => {
        setIsListening(true);
        isListeningRef.current = true;
      };

      recognition.onresult = (event) => {
        let fullTranscript = '';
        let hasFinal = false;

        for (let i = 0; i < event.results.length; i++) {
          const piece = event.results[i][0].transcript;
          if (fullTranscript && piece && !/\s$/.test(fullTranscript) && !/^\s/.test(piece)) {
            fullTranscript += ' ';
          }
          fullTranscript += piece;
          if (event.results[i].isFinal) {
            hasFinal = true;
          }
        }

        const rawTrimmed = fullTranscript.trim();
        const outputTranscript = lang === 'en-IN' ? transliterateToHinglish(rawTrimmed) : rawTrimmed;
        setTranscript(outputTranscript);

        // REAL-TIME TYPING: Call onTranscript immediately so input field updates live!
        if (onTranscriptRef.current) {
          onTranscriptRef.current(outputTranscript, hasFinal);
        }

        if (hasFinal && onFinalResultRef.current) {
          onFinalResultRef.current(outputTranscript);
        }
      };

      recognition.onerror = (event) => {
        console.warn('Speech recognition status/error:', event.error);
        if (event.error === 'not-allowed') {
          toast.error('Microphone access denied. Please click the microphone icon in your browser URL bar and allow permissions.');
          setIsListening(false);
          isListeningRef.current = false;
        } else if (event.error === 'no-speech') {
          // Normal timeout when quiet, do not show error
        } else if (event.error !== 'aborted') {
          toast.error(`Voice: ${event.error}`);
          setIsListening(false);
          isListeningRef.current = false;
        }
      };

      recognition.onend = () => {
        setIsListening(false);
        isListeningRef.current = false;
      };

      recognitionRef.current = recognition;
    } else {
      setSpeechSupported(false);
    }

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch (e) {}
      }
    };
  }, [lang]); // Only recreate recognition when language changes

  // Start listening (Speech to Text)
  const startListening = useCallback(() => {
    if (!speechSupported || !recognitionRef.current) {
      toast.error('Voice input is not supported in this browser. Please use Google Chrome or Microsoft Edge.');
      return;
    }

    // Stop TTS if currently speaking
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }

    try {
      recognitionRef.current.lang = lang === 'en-IN' ? 'hi-IN' : lang;
      setTranscript('');
      recognitionRef.current.start();
      toast.success(lang === 'hi-IN' ? '🎙️ Mic active: Boliye, live type hoga...' : '🎙️ Mic active: Speak now, typing live...');
    } catch (err) {
      // If already started, ignore or restart
      if (err.name === 'InvalidStateError') {
        try {
          recognitionRef.current.stop();
          setTimeout(() => {
            try { recognitionRef.current.start(); } catch (e) {}
          }, 150);
        } catch (e) {}
      } else {
        console.warn('Recognition start exception:', err);
      }
    }
  }, [speechSupported, lang]);

  // Stop listening
  const stopListening = useCallback(() => {
    if (recognitionRef.current && isListeningRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {}
      setIsListening(false);
      isListeningRef.current = false;
      toast('🎙️ Microphone stopped.', { icon: '⏹️' });
    }
  }, []);

  // Text to Speech
  const speak = useCallback((text) => {
    if (!ttsSupported || !text) return;

    window.speechSynthesis.cancel(); // Stop any ongoing speech

    // Clean text: strip markdown syntax, table columns, bullet formatting
    const cleanText = text
      .replace(/\|.*\|/g, '') // remove markdown tables
      .replace(/[#*`_~]/g, '') // remove formatting symbols
      .replace(/₹/g, 'Rupees ') // speak currency clearly
      .replace(/>/g, '')
      .replace(/\s+/g, ' ')
      .trim();

    if (!cleanText) return;

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;

    // Pick best Hindi or Indian English voice from loaded voices
    const available = voices.length > 0 ? voices : window.speechSynthesis.getVoices();
    let preferredVoice = null;

    if (lang === 'hi-IN') {
      preferredVoice = available.find(v => v.lang.toLowerCase().includes('hi')) ||
        available.find(v => v.name.toLowerCase().includes('hindi')) ||
        available.find(v => v.lang.toLowerCase().includes('in'));
    } else {
      preferredVoice = available.find(v => v.lang.toLowerCase().includes('en-in')) ||
        available.find(v => v.lang.toLowerCase().includes('en-gb')) ||
        available.find(v => v.name.toLowerCase().includes('natural'));
    }

    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = (e) => {
      console.warn('TTS error:', e);
      setIsSpeaking(false);
    };

    window.speechSynthesis.speak(utterance);
  }, [ttsSupported, lang, voices]);

  // Stop speaking
  const stopSpeaking = useCallback(() => {
    if (ttsSupported && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  }, [ttsSupported]);

  return {
    isListening,
    isSpeaking,
    speechSupported,
    ttsSupported,
    lang,
    setLang,
    transcript,
    startListening,
    stopListening,
    speak,
    stopSpeaking
  };
};
