import { useState, useEffect } from 'react';
import './index.css';

// The backend URL should be an environment variable in production
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

function App() {
  const [messages, setMessages] = useState([]);
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchMessages();
  }, []);

  const fetchMessages = async () => {
    try {
      const response = await fetch(`${API_URL}/messages`);
      if (!response.ok) {
        throw new Error('Failed to fetch messages');
      }
      const data = await response.json();
      // Only set data if it's an array (handles potential error objects from backend)
      if (Array.isArray(data)) {
        setMessages(data);
      } else if (data.error) {
        setError(`Backend error: ${data.error}`);
      }
    } catch (err) {
      setError('Could not connect to the backend. Is it running?');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !message.trim()) return;

    setIsSubmitting(true);
    setError('');

    try {
      const response = await fetch(`${API_URL}/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name, message }),
      });

      if (!response.ok) {
        throw new Error('Failed to submit message');
      }

      const newMessage = await response.json();
      
      if (newMessage.error) {
        setError(`Backend error: ${newMessage.error}`);
      } else {
        // Optimistically add to UI
        setMessages((prev) => [newMessage, ...prev]);
        setName('');
        setMessage('');
      }
    } catch (err) {
      setError('Failed to submit message. Please try again.');
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  return (
    <div className="app-container">
      <header>
        <h1>Guestbook</h1>
        <p>Leave a message for the workshop attendees!</p>
      </header>

      <section className="card form-section">
        <form onSubmit={handleSubmit} className="message-form">
          <div className="form-group">
            <label htmlFor="name">Your Name</label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. John Doe"
              disabled={isSubmitting}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="message">Message</label>
            <textarea
              id="message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="What's on your mind?"
              disabled={isSubmitting}
              required
            />
          </div>
          {error && <div className="error-message">{error}</div>}
          <button type="submit" className="submit-btn" disabled={isSubmitting || !name.trim() || !message.trim()}>
            {isSubmitting ? 'Posting...' : 'Sign Guestbook'}
          </button>
        </form>
      </section>

      <section className="card messages-section">
        {isLoading ? (
          <div className="loading">Loading messages...</div>
        ) : messages.length === 0 ? (
          <div className="empty-state">No messages yet. Be the first to sign!</div>
        ) : (
          <div className="messages-list">
            {messages.map((msg) => (
              <div key={msg.id} className="message-item">
                <div className="message-header">
                  <span className="message-name">{msg.name}</span>
                  <span className="message-date">{formatDate(msg.created_at)}</span>
                </div>
                <div className="message-body">{msg.message}</div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default App;
