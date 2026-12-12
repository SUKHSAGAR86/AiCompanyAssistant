import React, { useState, useEffect, useRef } from 'react';
import { 
  Bot, 
  Send, 
  Mic, 
  MicOff, 
  Sparkles, 
  Trash2, 
  RotateCcw, 
  Languages, 
  Volume2, 
  VolumeX,
  MessageSquare,
  Wrench,
  AlertCircle,
  Radio
} from 'lucide-react';
import { assistantService } from '../services/assistant.service';
import { ChatMessage } from '../components/chat/ChatMessage';
import { VoiceWave } from '../components/chat/VoiceWave';
import { useVoice } from '../hooks/useVoice';
import toast from 'react-hot-toast';

export const Assistant = () => {
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'assistant',
      content: `Namaste! Main aapka **AI Company Assistant** hoon.\n\nAap mujhse English, Hindi ya Hinglish mein company database records ke baare mein pooch sakte hain.\n\n🎙️ **Voice Feature:** Niche Mic button dabaiye aur boliye — **jo aap bolenge wo seedhe input box mein real-time type hoga!**`
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [conversationId, setConversationId] = useState(`conv-${Date.now()}`);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [autoSendOnStop, setAutoSendOnStop] = useState(false);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Voice Interaction Hook with LIVE TYPING
  const {
    isListening,
    isSpeaking,
    speechSupported,
    lang,
    setLang,
    transcript,
    startListening,
    stopListening,
    speak,
    stopSpeaking
  } = useVoice({
    initialLang: 'hi-IN', // Default to Hindi/Hinglish
    // Real-time live typing: As the user speaks, update the input field instantly!
    onTranscript: (liveText, isFinal) => {
      if (liveText) {
        setInput(liveText);
      }
    },
    onFinalResult: (finalText) => {
      if (finalText) {
        setInput(finalText);
        if (autoSendOnStop) {
          handleSendMessage(finalText);
        }
      }
    }
  });

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSendMessage = async (textToSend = input) => {
    const text = (textToSend || '').trim();
    if (!text || loading) return;

    // Stop listening if mic was on
    if (isListening) {
      stopListening();
    }

    const userMsg = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: text
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const data = await assistantService.chat(text, conversationId, messages);

      const botMsg = {
        id: `bot-${Date.now()}`,
        role: 'assistant',
        content: data.response.markdown,
        toolCalls: data.toolName ? { name: data.toolName, args: data.toolArgs } : null,
        structured: data.response
      };

      setMessages((prev) => [...prev, botMsg]);

      // Automatically speak concise summary if enabled
      if (autoSpeak && data.response?.spokenSummary) {
        speak(data.response.spokenSummary);
      }
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.message || 'Failed to process request.';
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          content: `> ❌ **Error**: ${errorMsg}`
        }
      ]);
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleClearChat = () => {
    stopSpeaking();
    if (isListening) stopListening();
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        role: 'assistant',
        content: `Chat cleared. Ask me any question in English, Hindi, or Hinglish!`
      }
    ]);
    setConversationId(`conv-${Date.now()}`);
  };

  const quickPrompts = [
    { label: 'Aaj Ramesh ne kitni sales ki?', text: 'Aaj Ramesh ne kitni sales ki?' },
    { label: 'Sales dept mein kitne employees hain?', text: 'Sales department mein kitne employees hain?' },
    { label: 'Who is the manager of IT?', text: 'Who is the manager of the IT department?' },
    { label: 'Ramesh ka designation kya hai?', text: 'Ramesh ka designation kya hai?' },
    { label: 'Total company sales this month?', text: 'What is the total sales amount of the company this month?' },
    { label: 'Compare this month with last month', text: "Compare this month's sales with last month." },
    { label: 'Aaj Purchase dept ne kya kharida?', text: 'Aaj Purchase department ne kya-kya purchase kiya?' },
    { label: 'Show pending tasks', text: 'Show pending tasks.' }
  ];

  return (
    <div className="flex flex-col h-[calc(100vh-6.5rem)] bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden transition-colors duration-200">
      {/* Top Controls Bar */}
      <div className="px-6 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Bot className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">AI Assistant Chat</h3>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400 font-mono hidden sm:inline">
            Live Tool Calling • Parameterized MSSQL
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Active Voice Waveform */}
          <VoiceWave isListening={isListening} isSpeaking={isSpeaking} />

          {/* Language Selector: Toggle Hindi / English */}
          <button
            onClick={() => {
              const newLang = lang === 'hi-IN' ? 'en-IN' : 'hi-IN';
              setLang(newLang);
              toast.success(newLang === 'hi-IN' ? 'Language switched to Hindi / Hinglish (hi-IN)' : 'Language switched to Indian English (en-IN)');
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
              lang === 'hi-IN'
                ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-300 dark:border-amber-700/50 text-amber-800 dark:text-amber-300'
                : 'bg-slate-100 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700/60 text-slate-700 dark:text-slate-300'
            }`}
            title="Switch Voice Input Language"
          >
            <Languages className="w-3.5 h-3.5" />
            <span>{lang === 'hi-IN' ? '🇮🇳 हिंदी / Hinglish' : '🇮🇳 English'}</span>
          </button>

          {/* Auto Speak Toggle */}
          <button
            onClick={() => {
              setAutoSpeak(!autoSpeak);
              if (isSpeaking) stopSpeaking();
            }}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs transition-colors ${
              autoSpeak 
                ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-300 dark:border-indigo-700/50 text-indigo-700 dark:text-indigo-300' 
                : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400'
            }`}
            title={autoSpeak ? 'Voice output enabled (AI will speak summaries)' : 'Voice output muted'}
          >
            {autoSpeak ? <Volume2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" /> : <VolumeX className="w-4 h-4" />}
            <span className="hidden md:inline">{autoSpeak ? 'Audio ON' : 'Muted'}</span>
          </button>

          {/* Clear Chat */}
          <button
            onClick={handleClearChat}
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-slate-100 dark:hover:text-rose-400 dark:hover:bg-slate-800 transition-colors"
            title="Clear Chat History"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/40 dark:bg-slate-900/40">
        {messages.map((msg) => (
          <ChatMessage
            key={msg.id}
            message={msg}
            onSpeak={(txt) => {
              if (isSpeaking) stopSpeaking();
              else speak(txt);
            }}
            isSpeaking={isSpeaking}
          />
        ))}

        {/* Loading Indicator */}
        {loading && (
          <div className="flex gap-3 items-center text-slate-500 dark:text-slate-400 text-xs py-2">
            <div className="w-8 h-8 rounded-xl bg-indigo-100 dark:bg-indigo-600/30 flex items-center justify-center animate-pulse">
              <Bot className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            </div>
            <div className="flex items-center gap-2 bg-white dark:bg-slate-800/60 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700/50 shadow-sm">
              <span className="inline-block w-2 h-2 rounded-full bg-indigo-500 dark:bg-indigo-400 animate-ping"></span>
              <span>Querying MS SQL Server database & compiling records...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Live Voice Indicator Banner when Mic is Active */}
      {isListening && (
        <div className="px-6 py-2 bg-gradient-to-r from-rose-50 via-indigo-50 to-slate-50 dark:from-rose-950/80 dark:via-indigo-950/70 dark:to-slate-900 border-t border-rose-200 dark:border-rose-500/40 flex items-center justify-between animate-fadeIn">
          <div className="flex items-center gap-2 text-xs text-rose-700 dark:text-rose-300">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping"></span>
            <span className="font-semibold">🎙️ Listening ({lang === 'hi-IN' ? 'Hindi / Hinglish' : 'English'}):</span>
            <span className="text-slate-600 dark:text-slate-300 italic">Boliye... live input field mein type ho raha hai!</span>
          </div>
          <button
            onClick={stopListening}
            className="px-2.5 py-0.5 rounded bg-rose-600 hover:bg-rose-700 dark:bg-rose-800/60 dark:hover:bg-rose-700 text-[11px] font-semibold text-white border border-rose-600/50 transition-colors"
          >
            Done Speaking
          </button>
        </div>
      )}

      {/* Quick Prompts Carousel */}
      
     { /* <div className="px-6 py-2 bg-slate-950/40 border-t border-slate-800/80 overflow-x-auto flex items-center gap-2 no-scrollbar">
        <span className="text-[11px] font-medium text-slate-400 flex items-center gap-1 flex-shrink-0">
          <Sparkles className="w-3 h-3 text-indigo-400" /> Quick:
        </span>
        {quickPrompts.map((qp, idx) => (
          <button
            key={idx}
            onClick={() => handleSendMessage(qp.text)}
            disabled={loading}
            className="flex-shrink-0 text-xs px-2.5 py-1 rounded-full bg-slate-800/70 hover:bg-indigo-950/60 border border-slate-700/60 hover:border-indigo-600/50 text-slate-300 hover:text-indigo-200 transition-all"
          >
            {qp.label}
          </button>
        ))}
      </div>*/}

      {/* Input Area */}
      <div className="p-4 bg-white dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="flex items-center gap-2 max-w-4xl mx-auto"
        >
          {/* Microphone Button with Tooltip and Glow */}
          <button
            type="button"
            onClick={isListening ? stopListening : startListening}
            className={`p-3 rounded-xl border transition-all relative group ${
              isListening
                ? 'bg-rose-600 border-rose-500 text-white animate-pulse shadow-lg shadow-rose-600/40 ring-2 ring-rose-400/50'
                : 'bg-slate-100 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-750 shadow-sm'
            }`}
            title={isListening ? 'Stop recording (Mic OFF)' : 'Click and speak in Hindi/English (Live Typing)'}
          >
            {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5 text-indigo-600 dark:text-indigo-400 group-hover:scale-110 transition-transform" />}
            {isListening && (
              <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-rose-400 animate-ping"></span>
            )}
          </button>

          {/* Text Input with Real-time Typed Content */}
          <div className="flex-1 relative">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                isListening 
                  ? '🎙️ Listening... Aap jo bol rahe hain wo type ho raha hai...' 
                  : 'Ask in English, Hindi, or Hinglish (e.g. Aaj Ramesh ne kitni sales ki?)...'
              }
              disabled={loading}
              className={`w-full bg-slate-50 dark:bg-slate-900 border rounded-xl px-4 py-3 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none transition-all ${
                isListening 
                  ? 'border-rose-500 ring-2 ring-rose-500/20 bg-white dark:bg-slate-900/95' 
                  : 'border-slate-200 dark:border-slate-800 focus:bg-white dark:focus:bg-slate-900 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500'
              }`}
            />
            {isListening && (
              <span className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1 text-[11px] text-rose-500 font-mono animate-pulse">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span> Live Typing
              </span>
            )}
          </div>

          {/* Send Button */}
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="p-3 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white rounded-xl shadow-md shadow-indigo-600/30 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            title="Send Message"
          >
            <Send className="w-5 h-5" />
          </button>
        </form>
      </div>
    </div>
  );
};
