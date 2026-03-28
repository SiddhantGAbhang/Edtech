import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Bot, User, Sparkles, AlertCircle, Loader } from 'lucide-react';
import './SocraticTutor.css';

export default function SocraticTutor({ user }) {
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  useEffect(() => {
    async function loadChat() {
      try {
        const res = await fetch(`/api/students/${user.id}/chat`);
        const { history } = await res.json();
        if (history) {
          // Add formatted timestamp to each history item if not present
          const formatted = history.map(h => ({
            ...h,
            timestamp: new Date(h.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }));
          setMessages(formatted);
        }
        setLoadingHistory(false);
      } catch (err) {
        console.error("Failed to load chat history", err);
        setLoadingHistory(false);
      }
    }
    loadChat();
  }, [user.id]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const msgContent = inputValue;
    const optimisticMsg = {
      id: Date.now().toString(),
      role: 'user',
      content: msgContent,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, optimisticMsg]);
    setInputValue('');
    setIsTyping(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ studentId: user.id, message: msgContent })
      });
      const data = await res.json();
      
      const newTutorMsg = {
        ...data.message,
        timestamp: new Date(data.message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      
      setIsTyping(false);
      setMessages((prev) => [...prev, newTutorMsg]);
    } catch (err) {
      console.error(err);
      setIsTyping(false);
      // Fallback message visually
      setMessages((prev) => [...prev, {
         id: Date.now().toString(), 
         role: 'tutor', 
         content: 'Network error. Could not reach Neuropath.',
         timestamp: 'Now'
      }]);
    }
  };

  if (loadingHistory) {
    return (
      <div className="flex items-center justify-center p-20">
        <Loader className="animate-spin text-accent-primary" size={48} />
      </div>
    );
  }

  return (
    <div className="tutor-container animate-fade-in">
      <div className="tutor-sidebar glass-panel">
        <div className="sidebar-header">
           <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--accent-primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10"></circle>
            <circle cx="12" cy="12" r="6"></circle>
            <circle cx="12" cy="12" r="2"></circle>
          </svg>
          <h3>Current Goal</h3>
        </div>
        <div className="goal-card border-error">
          <div className="goal-status">
            <AlertCircle size={16} className="text-error" />
            <span>Struggling</span>
          </div>
          <h4>Center of Mass</h4>
          <p>Recognizing how to derive and position the Center of Mass for continuous and variable bodies.</p>
        </div>

        <div className="sidebar-header mt-6">
          <Sparkles />
          <h3>AI Strategies</h3>
        </div>
        <ul className="strategy-list">
          <li className="active">Questioning Assumptions</li>
          <li>Step-by-step breakdown</li>
          <li>Visual analogies</li>
        </ul>
      </div>

      <div className="chat-area glass-panel">
        <div className="chat-header">
          <div className="tutor-avatar">
            <Bot size={24} />
          </div>
          <div>
            <h2>Socratic Tutor</h2>
            <p className="status-text">
              <span className="pulse-dot"></span> Online & Guiding via Gemini
            </p>
          </div>
        </div>

        <div className="messages-container">
          <AnimatePresence>
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`message-wrapper ${msg.role === 'tutor' ? 'tutor' : 'user'}`}
              >
                {msg.role === 'tutor' && (
                  <div className="msg-avatar">
                    <Bot size={18} />
                  </div>
                )}
                <div className="message-content">
                  <div className="message-bubble">
                    {msg.content}
                  </div>
                  <div className="message-time">{msg.timestamp}</div>
                </div>
                {msg.role === 'user' && (
                  <div className="msg-avatar user-avatar">
                    <User size={18} />
                  </div>
                )}
              </motion.div>
            ))}
            {isTyping && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="message-wrapper tutor"
              >
                <div className="msg-avatar">
                  <Bot size={18} />
                </div>
                <div className="message-content">
                  <div className="message-bubble typing-indicator">
                    <span></span><span></span><span></span>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <div ref={messagesEndRef} />
        </div>

        <form className="chat-input-area" onSubmit={handleSend}>
          <input
            type="text"
            className="chat-input"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Type your answer here..."
          />
          <button type="submit" className="send-btn" disabled={!inputValue.trim() || isTyping}>
            <Send size={20} />
          </button>
        </form>
      </div>
    </div>
  );
}
