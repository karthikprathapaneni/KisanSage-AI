import React, { useState, useEffect, useRef } from 'react';
import {
  Mic,
  MicOff,
  Send,
  Volume2,
  VolumeX,
  Sparkles,
  Bot,
  User,
  Globe,
  HelpCircle,
  ExternalLink,
  BookOpen,
  ArrowRight
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import { CitationItem } from '../types';

interface Message {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  simplifiedText?: string;
  audioText?: string;
  citations?: CitationItem[];
  timestamp: string;
}

export const VoiceAssistantPage: React.FC = () => {
  const { language, setLanguage, activeFarm, activeCrop, weather } = useApp();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      sender: 'assistant',
      text:
        language === 'te'
          ? `నమస్కారం రైతు సోదరా! నేను కిసాన్‌సేజ్ AI అసిస్టెంట్. మీ ${activeCrop?.crop_name || 'వరి'} పంటకు సంబంధించిన ఏవైనా సందేహాలుంటే నన్ను తెలుగులో అడగవచ్చు.`
          : `Hello Farmer! I am the KisanSage AI Assistant. Ask me anything about pest management, fertilizer timing, or weather protection for your ${activeCrop?.crop_name || 'Rice'} crop.`,
      simplifiedText:
        language === 'te'
          ? 'మీ పంట సమస్యల గురించి మాట్లాడండి లేదా టైప్ చేసి అడగండి.'
          : 'Feel free to speak or type your farming questions in English or Telugu.',
      audioText:
        language === 'te'
          ? 'నమస్కారం! మీ పంటకు సంబంధించిన సందేహాలుంటే అడగవచ్చు.'
          : 'Hello Farmer! Ask me anything about crop diseases or weather advisories.',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);

  const [inputText, setInputText] = useState<string>('');
  const [isListening, setIsListening] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [showSimpleMap, setShowSimpleMap] = useState<Record<string, boolean>>({});

  const chatEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  // Speech Recognition (Web Speech API)
  const toggleSpeechRecognition = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert('Speech Recognition is not supported by your current browser. Please type your message.');
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = language === 'te' ? 'te-IN' : 'en-IN';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInputText(transcript);
        setIsListening(false);
      };

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.start();
    } catch (err) {
      console.error(err);
      setIsListening(false);
    }
  };

  // Text-to-Speech (Web Speech Synthesis)
  const speakText = (text: string, msgId: string) => {
    if (!('speechSynthesis' in window)) {
      alert('Text-to-speech audio is not supported in this browser.');
      return;
    }

    if (isSpeaking && speakingMsgId === msgId) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      setSpeakingMsgId(null);
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language === 'te' ? 'te-IN' : 'en-IN';
    utterance.rate = 0.95;

    utterance.onstart = () => {
      setIsSpeaking(true);
      setSpeakingMsgId(msgId);
    };

    utterance.onend = () => {
      setIsSpeaking(false);
      setSpeakingMsgId(null);
    };

    utterance.onerror = () => {
      setIsSpeaking(false);
      setSpeakingMsgId(null);
    };

    window.speechSynthesis.speak(utterance);
  };

  const handleSendMessage = async (textToSend?: string) => {
    const text = textToSend || inputText;
    if (!text.trim() || loading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      sender: 'user',
      text: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setLoading(true);

    try {
      const history = messages.slice(-4).map((m) => ({
        role: m.sender === 'user' ? 'user' : 'assistant',
        content: m.text
      }));

      const res = await api.sendChatMessage({
        message: text,
        language: language,
        crop_id: activeCrop?.id,
        conversation_history: history
      });

      const assistantMsg: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'assistant',
        text: res.reply,
        simplifiedText: res.simplified_reply,
        audioText: res.audio_text,
        citations: res.citations,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      console.error(err);
      const fallbackMsg: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'assistant',
        text:
          language === 'te'
            ? 'క్షమించండి, సర్వర్‌లో సమస్య ఏర్పడింది. దయచేసి కాసేపటి తర్వాత మళ్ళీ ప్రయత్నించండి.'
            : 'Sorry, communication with the agricultural assistant encountered an error. Please try again.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setLoading(false);
    }
  };

  const sampleQuestions =
    language === 'te'
      ? [
          'వరి ఆకులు ఎందుకు పసుపు రంగులోకి మారుతున్నాయి?',
          'రేపటి వర్షం నా పంటపై ప్రభావం చూపుతుందా?',
          'ఈ దశలో ఏ ఎరువు వేయాలి?',
          'సహజ పద్ధతిలో తెగుళ్లను ఎలా నియంత్రించాలి?'
        ]
      : [
          'Why are my rice leaves turning yellow?',
          'Will tomorrow rain affect my pesticide spray?',
          'What fertilizer is suitable at this stage?',
          'How to control pests organically using neem?'
        ];

  return (
    <div className="space-y-6 max-w-4xl mx-auto flex flex-col h-[calc(100vh-8.5rem)]">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-cream-200 pb-4">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-forest-100 text-forest-800 px-3 py-1 text-xs font-bold mb-1">
            <Bot className="h-3.5 w-3.5 text-forest-700" />
            <span>KisanSage Bilingual Field Voice Assistant</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 font-serif">
            {language === 'te' ? 'రైతు మిత్ర AI సంభాషణ' : 'KisanSage Farmer Assistant'}
          </h1>
        </div>

        {/* Language & Context Badge */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setLanguage(language === 'en' ? 'te' : 'en')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-forest-300 bg-forest-50 px-3 py-1.5 text-xs font-bold text-forest-900 hover:bg-forest-100 transition shadow-sm"
          >
            <Globe className="h-3.5 w-3.5 text-forest-700" />
            <span>{language === 'en' ? 'తెలుగు సంభాషణ' : 'English Mode'}</span>
          </button>
        </div>
      </div>

      {/* Suggested Quick Prompts */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
        {sampleQuestions.map((q, idx) => (
          <button
            key={idx}
            onClick={() => handleSendMessage(q)}
            className="rounded-full bg-white border border-cream-300 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-forest-600 hover:bg-forest-50 transition shrink-0 shadow-sm"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Chat Messages Log */}
      <div className="flex-1 overflow-y-auto space-y-4 p-4 rounded-2xl bg-white border border-cream-300 shadow-sm">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex items-start gap-3 ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {m.sender === 'assistant' && (
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest-800 text-white shrink-0 mt-0.5 shadow-sm">
                <Bot className="h-5 w-5 text-forest-300" />
              </div>
            )}

            <div
              className={`max-w-[85%] sm:max-w-[75%] rounded-2xl p-4 text-xs sm:text-sm space-y-2 shadow-sm ${
                m.sender === 'user'
                  ? 'bg-forest-800 text-white'
                  : 'bg-cream-50/80 border border-cream-300 text-slate-800'
              }`}
            >
              {/* Message text */}
              <div className="whitespace-pre-line leading-relaxed font-sans">
                {showSimpleMap[m.id] && m.simplifiedText ? m.simplifiedText : m.text}
              </div>

              {/* Citations if available */}
              {m.citations && m.citations.length > 0 && (
                <div className="pt-2 border-t border-cream-200 text-[11px] text-slate-500 space-y-1">
                  <span className="font-bold text-forest-900 block flex items-center gap-1">
                    <BookOpen className="h-3 w-3" />
                    <span>Knowledge Grounding Sources:</span>
                  </span>
                  {m.citations.map((c, i) => (
                    <div key={i} className="flex items-center gap-1.5">
                      <span className="h-1 w-1 rounded-full bg-forest-700" />
                      <span>{c.source_title} ({c.organization})</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Assistant Message Actions */}
              {m.sender === 'assistant' && (
                <div className="flex items-center justify-between pt-2 border-t border-cream-200/60 text-[11px]">
                  <div className="flex items-center gap-2">
                    {/* Read Aloud button */}
                    <button
                      onClick={() => speakText(m.audioText || m.text, m.id)}
                      className="inline-flex items-center gap-1 rounded-lg px-2 py-1 bg-white border border-cream-300 text-forest-900 hover:bg-forest-50 font-semibold"
                    >
                      {isSpeaking && speakingMsgId === m.id ? (
                        <>
                          <VolumeX className="h-3.5 w-3.5 text-red-600" />
                          <span>Stop</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="h-3.5 w-3.5 text-forest-700" />
                          <span>Read Aloud</span>
                        </>
                      )}
                    </button>

                    {/* Explain Simply button */}
                    {m.simplifiedText && (
                      <button
                        onClick={() =>
                          setShowSimpleMap((prev) => ({ ...prev, [m.id]: !prev[m.id] }))
                        }
                        className="inline-flex items-center gap-1 rounded-lg px-2 py-1 bg-white border border-cream-300 text-slate-700 hover:bg-cream-100 font-semibold"
                      >
                        <HelpCircle className="h-3.5 w-3.5 text-slate-500" />
                        <span>{showSimpleMap[m.id] ? 'Show Full' : 'Explain Simply'}</span>
                      </button>
                    )}
                  </div>
                  <span className="text-[10px] text-slate-400">{m.timestamp}</span>
                </div>
              )}

              {m.sender === 'user' && (
                <div className="text-right text-[10px] text-forest-200">
                  <span>{m.timestamp}</span>
                </div>
              )}
            </div>

            {m.sender === 'user' && (
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest-100 text-forest-900 shrink-0 mt-0.5 shadow-sm">
                <User className="h-5 w-5" />
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-2 text-xs text-slate-500 p-2">
            <Bot className="h-4 w-4 animate-spin text-forest-700" />
            <span>KisanSage Assistant is consulting agricultural extension manual...</span>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Input Form with Voice Button */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage();
        }}
        className="flex items-center gap-2"
      >
        <div className="relative flex-1">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={
              language === 'te'
                ? 'మీ వ్యవసాయ ప్రశ్నను ఇక్కడ అడగండి...'
                : 'Ask your farming or crop disease question here...'
            }
            className="w-full rounded-2xl border border-cream-300 bg-white px-4 py-3 text-xs sm:text-sm focus:border-forest-700 focus:outline-none shadow-sm pr-12"
          />
          <button
            type="button"
            onClick={toggleSpeechRecognition}
            className={`absolute right-2.5 top-2.5 rounded-xl p-1.5 transition ${
              isListening ? 'bg-red-500 text-white animate-pulse' : 'text-slate-400 hover:text-forest-700'
            }`}
            title={isListening ? 'Listening...' : 'Speak Question'}
          >
            {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
          </button>
        </div>

        <button
          type="submit"
          disabled={!inputText.trim() || loading}
          className="rounded-2xl bg-forest-800 p-3 text-white hover:bg-forest-900 shadow-md transition disabled:opacity-50"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
};
