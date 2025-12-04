import React, { useState } from 'react';
import { aiService } from '../services';
import { toast } from 'react-toastify';
import './HelpSupport.css';

const HelpSupport = () => {
  const [chatMessages, setChatMessages] = useState([
    {
      type: 'bot',
      message: 'Hello! I\'m your library assistant. How can I help you today?'
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const faqs = [
    {
      question: 'What are the library hours?',
      answer: 'Our library is open Monday to Friday from 9 AM to 6 PM, and Saturday from 10 AM to 4 PM. We are closed on Sundays.'
    },
    {
      question: 'How many books can I borrow?',
      answer: 'You can borrow up to 5 books at a time. Each book can be borrowed for 14 days.'
    },
    {
      question: 'Can I renew a book?',
      answer: 'Yes, you can renew a book up to 2 times if there are no pending reservations. Each renewal extends the due date by 14 days.'
    },
    {
      question: 'What are the fines for overdue books?',
      answer: 'The fine for overdue books is $1 per day. Please return books on time to avoid fines.'
    },
    {
      question: 'How do I reserve a book?',
      answer: 'You can reserve books that are currently checked out. When the book becomes available, you will be notified via email and in-app notification.'
    },
    {
      question: 'How do I pay fines?',
      answer: 'You can pay fines online through your account or at the library counter. Fines can be paid using cash, card, or online payment methods.'
    }
  ];

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputMessage.trim()) return;

    const userMessage = {
      type: 'user',
      message: inputMessage
    };

    setChatMessages([...chatMessages, userMessage]);
    setInputMessage('');
    setLoading(true);

    try {
      const response = await aiService.chat(inputMessage);
      const botMessage = {
        type: 'bot',
        message: response.response
      };
      setChatMessages(prev => [...prev, botMessage]);
    } catch (error) {
      toast.error('Failed to get response from chatbot');
      const errorMessage = {
        type: 'bot',
        message: 'I apologize, but I\'m having trouble responding right now. Please try again later or contact support.'
      };
      setChatMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="help-support">
      <h1>Help & Support</h1>

      <div className="help-content">
        <div className="faq-section">
          <h2>Frequently Asked Questions</h2>
          <div className="faq-list">
            {faqs.map((faq, index) => (
              <div key={index} className="faq-item">
                <h3>{faq.question}</h3>
                <p>{faq.answer}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="chatbot-section">
          <h2>Chat with Assistant</h2>
          <div className="chat-container">
            <div className="chat-messages">
              {chatMessages.map((msg, index) => (
                <div key={index} className={`chat-message ${msg.type}`}>
                  <div className="message-content">
                    {msg.message}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="chat-message bot">
                  <div className="message-content">
                    <span className="typing-indicator">Typing...</span>
                  </div>
                </div>
              )}
            </div>
            <form onSubmit={handleSendMessage} className="chat-input-form">
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                placeholder="Ask a question..."
                disabled={loading}
              />
              <button type="submit" disabled={loading || !inputMessage.trim()}>
                Send
              </button>
            </form>
          </div>
        </div>
      </div>

      <div className="contact-section">
        <h2>Contact Support</h2>
        <div className="contact-info">
          <p><strong>Email:</strong> support@library.com</p>
          <p><strong>Phone:</strong> +1 (555) 123-4567</p>
          <p><strong>Address:</strong> 123 Library Street, City, State 12345</p>
        </div>
      </div>
    </div>
  );
};

export default HelpSupport;

