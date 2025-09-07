import React, { useState, useRef, useEffect } from 'react';

function App() {
  const [chatHistory, setChatHistory] = useState([
    { id: 1, title: "Working Hours Query", lastMessage: "What are the standard working hours?", timestamp: "Today", messages: [] },
    { id: 2, title: "Vacation Rights", lastMessage: "How many vacation days am I entitled to?", timestamp: "Yesterday", messages: [] }
  ]);

  const [currentChatId, setCurrentChatId] = useState(chatHistory[0].id);
  const currentChat = chatHistory.find(chat => chat.id === currentChatId);
  const [messages, setMessages] = useState(currentChat?.messages || []);
  const [message, setMessage] = useState('');

  const [loading, setLoading] = useState(false); // For “thinking” indicator

  const messagesEndRef = useRef(null); // For auto-scroll

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;

    const userMessage = {
      id: Date.now(),
      text: message,
      sender: 'user',
      timestamp: new Date()
    };

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setMessage('');

    setChatHistory(prev => prev.map(chat => {
      if (chat.id === currentChatId) {
        let newTitle = chat.title;
        if (!chat.messages.length) {
          newTitle = message.split(" ").slice(0, 6).join(" ") + (message.split(" ").length > 6 ? "..." : "");
        }
        return { ...chat, messages: newMessages, lastMessage: message, timestamp: "Now", title: newTitle };
      }
      return chat;
    }));

    setLoading(true); // Start loading indicator

    try {
      const response = await fetch('http://localhost:7500/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: message })
      });

      const data = await response.json();
      const botMessage = {
        id: Date.now() + 1,
        text: data.answer || "Sorry, I didn't understand that.",
        sender: 'bot',
        timestamp: new Date()
      };

      const updatedMessages = [...newMessages, botMessage];
      setMessages(updatedMessages);

      setChatHistory(prev => prev.map(chat => 
        chat.id === currentChatId
          ? { ...chat, messages: updatedMessages, lastMessage: botMessage.text, timestamp: "Now" }
          : chat
      ));
    } catch (error) {
      console.error(error);
      const errorMessage = {
        id: Date.now() + 2,
        text: "⚠️ Failed to get response from server.",
        sender: 'bot',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false); // Stop loading indicator
    }
  };

  const handleNewChat = () => {
    const newChat = {
      id: Date.now(),
      title: "New Chat",
      lastMessage: "",
      timestamp: "Now",
      messages: []
    };
    setChatHistory(prev => [newChat, ...prev]);
    setCurrentChatId(newChat.id);
    setMessages([]);
  };

  const handleSwitchChat = (id) => {
    setCurrentChatId(id);
    const selectedChat = chatHistory.find(c => c.id === id);
    setMessages(selectedChat?.messages || []);
  };

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Left Sidebar */}
      <div className="w-64 bg-gray-900 text-white flex flex-col">
        <div className="p-4 border-b border-gray-700">
          <button 
            onClick={handleNewChat}
            className="w-full flex items-center justify-center gap-2 p-3 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors"
          >
            <span className="text-lg">+</span>
            <span>New Chat</span>
          </button>
        </div>

        {/* Chat History */}
        <div className="flex-1 overflow-y-auto p-2">
          <div className="space-y-2">
            {chatHistory.map(chat => (
              <div 
                key={chat.id}
                onClick={() => handleSwitchChat(chat.id)}
                className={`p-3 rounded-lg cursor-pointer transition-colors group ${chat.id === currentChatId ? 'bg-gray-800' : 'hover:bg-gray-800'}`}
              >
                <div className="font-medium text-sm truncate mb-1">{chat.title}</div>
                <div className="text-xs text-gray-400 truncate">{chat.lastMessage}</div>
                <div className="text-xs text-gray-500 mt-1">{chat.timestamp}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="p-4 border-t border-gray-700 text-xs text-gray-400 text-center">
          🇸🇦 Saudi Labor Law Bot
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Top Header */}
        <div className="bg-white border-b border-gray-200 p-4 flex justify-between items-center">
          <div>
            <h1 className="text-xl font-semibold text-gray-800">Hikma</h1>
            <p className="text-sm text-gray-600">An AI-powered legal guidance for Saudi Arabia</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <div className="text-sm font-medium text-gray-800">User Profile</div>
              <div className="text-xs text-gray-600">Premium Account</div>
            </div>
            <div className="w-10 h-10 bg-green-600 rounded-full flex items-center justify-center">
              <span className="text-white font-medium">U</span>
            </div>
          </div>
        </div>

        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.map(msg => (
            <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-2xl px-4 py-3 rounded-lg ${msg.sender === 'user' ? 'bg-green-600 text-white' : 'bg-white border border-gray-200 text-gray-800'}`}>
                <p className="whitespace-pre-wrap">{msg.text}</p>
                <div className={`text-xs mt-2 ${msg.sender === 'user' ? 'text-green-100' : 'text-gray-500'}`}>
                  {msg.timestamp.toLocaleTimeString()}
                </div>
              </div>
            </div>
          ))}

          {/* Loading / Thinking Indicator */}
          {loading && (
            <div className="flex justify-start">
              <div className="animate-pulse px-4 py-2 bg-gray-200 rounded-lg text-gray-600">
                🤖 Thinking...
              </div>
            </div>
          )}

          {/* Auto-scroll ref */}
          <div ref={messagesEndRef}></div>
        </div>

        {/* Message Input */}
        <div className="bg-white border-t border-gray-200 p-4">
          <div className="max-w-4xl mx-auto flex gap-3 items-end">
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Ask me anything about Saudi Labor Law..."
              className="w-full p-3 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              rows="1"
              style={{ minHeight: '44px', maxHeight: '120px' }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage(e);
                }
              }}
              disabled={loading} // prevent typing while bot is thinking
            />
            <button
              onClick={handleSendMessage}
              disabled={!message.trim() || loading}
              className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors font-medium"
            >
              Send
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;





// import React, { useState } from 'react';

// function App() {
//   const [message, setMessage] = useState('');
//   const [messages, setMessages] = useState([
//     {
//       id: 1,
//       text: "Welcome! I'm your Saudi Labor Law assistant. How can I help you today?",
//       sender: 'bot',
//       timestamp: new Date()
//     }
//   ]);
  
//   // Mock chat history
//   const chatHistory = [
//     { id: 1, title: "Working Hours Query", lastMessage: "What are the standard working hours?", timestamp: "Today" },
//     { id: 2, title: "Vacation Rights", lastMessage: "How many vacation days am I entitled to?", timestamp: "Yesterday" },
//     { id: 3, title: "Overtime Calculation", lastMessage: "How is overtime pay calculated?", timestamp: "2 days ago" },
//     { id: 4, title: "Employment Contract", lastMessage: "What should be in my contract?", timestamp: "1 week ago" }
//   ];

//   const handleSendMessage = async (e) => {
//     e.preventDefault();
//     if (!message.trim()) return;

//     // Add user message locally
//     const userMessage = {
//       id: Date.now(),
//       text: message,
//       sender: 'user',
//       timestamp: new Date()
//     };
    
//     setMessages(prev => [...prev, userMessage]);
//     setMessage('');

//     try {
//       // Call your FastAPI endpoint
//       const response = await fetch('http://localhost:7500/ask', {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json'
//         },
//         body: JSON.stringify({ question: message })  // send user message
//       });

//       const data = await response.json();

//       // Expecting your API to return something like { answer: "..." }
//       const botMessage = {
//         id: Date.now() + 1,
//         text: data.answer || "Sorry, I didn't understand that.",
//         sender: 'bot',
//         timestamp: new Date()
//       };

//       setMessages(prev => [...prev, botMessage]);
//     } catch (error) {
//       console.error('Error fetching bot response:', error);

//       const errorMessage = {
//         id: Date.now() + 2,
//         text: "⚠️ Failed to get response from server.",
//         sender: 'bot',
//         timestamp: new Date()
//       };

//       setMessages(prev => [...prev, errorMessage]);
//     }
//   };


//   return (
//     <div className="flex h-screen bg-gray-100">
//       {/* Left Sidebar - Chat History */}
//       <div className="w-64 bg-gray-900 text-white flex flex-col">
//         {/* New Chat Button */}
//         <div className="p-4 border-b border-gray-700">
//           <button className="w-full flex items-center justify-center gap-2 p-3 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors">
//             <span className="text-lg">+</span>
//             <span>New Chat</span>
//           </button>
//         </div>
        
//         {/* Chat History */}
//         <div className="flex-1 overflow-y-auto p-2">
//           <div className="space-y-2">
//             {chatHistory.map((chat) => (
//               <div 
//                 key={chat.id}
//                 className="p-3 rounded-lg hover:bg-gray-800 cursor-pointer transition-colors group"
//               >
//                 <div className="font-medium text-sm truncate mb-1">
//                   {chat.title}
//                 </div>
//                 <div className="text-xs text-gray-400 truncate">
//                   {chat.lastMessage}
//                 </div>
//                 <div className="text-xs text-gray-500 mt-1">
//                   {chat.timestamp}
//                 </div>
//               </div>
//             ))}
//           </div>
//         </div>
        
//         {/* Bottom Section */}
//         <div className="p-4 border-t border-gray-700">
//           <div className="text-xs text-gray-400 text-center">
//             🇸🇦 Saudi Labor Law Bot
//           </div>
//         </div>
//       </div>

//       {/* Main Content */}
//       <div className="flex-1 flex flex-col">
//         {/* Top Header with User Profile */}
//         <div className="bg-white border-b border-gray-200 p-4 flex justify-between items-center">
//           <div>
//             <h1 className="text-xl font-semibold text-gray-800">
//               Hikma
//             </h1>
//             <p className="text-sm text-gray-600">
//               An AI-powered legal guidance for Saudi Arabia
//             </p>
//           </div>
          
//           {/* User Profile Section */}
//           <div className="flex items-center gap-3">
//             <div className="text-right">
//               <div className="text-sm font-medium text-gray-800">User Profile</div>
//               <div className="text-xs text-gray-600">Premium Account</div>
//             </div>
//             <div className="w-10 h-10 bg-green-600 rounded-full flex items-center justify-center">
//               <span className="text-white font-medium">U</span>
//             </div>
//           </div>
//         </div>

//         {/* Chat Messages Area */}
//         <div className="flex-1 overflow-y-auto p-6 space-y-4">
//           {messages.map((msg) => (
//             <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
//               <div className={`max-w-2xl px-4 py-3 rounded-lg ${
//                 msg.sender === 'user' 
//                   ? 'bg-green-600 text-white' 
//                   : 'bg-white border border-gray-200 text-gray-800'
//               }`}>
//                 <p className="whitespace-pre-wrap">{msg.text}</p>
//                 <div className={`text-xs mt-2 ${
//                   msg.sender === 'user' ? 'text-green-100' : 'text-gray-500'
//                 }`}>
//                   {msg.timestamp.toLocaleTimeString()}
//                 </div>
//               </div>
//             </div>
//           ))}
//         </div>

//         {/* Message Input Area */}
//         <div className="bg-white border-t border-gray-200 p-4">
//           <div className="max-w-4xl mx-auto">
//             <div className="flex gap-3 items-end">
//               <div className="flex-1">
//                 <textarea
//                   value={message}
//                   onChange={(e) => setMessage(e.target.value)}
//                   placeholder="Ask me anything about Saudi Labor Law..."
//                   className="w-full p-3 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
//                   rows="1"
//                   style={{ minHeight: '44px', maxHeight: '120px' }}
//                   onKeyDown={(e) => {
//                     if (e.key === 'Enter' && !e.shiftKey) {
//                       e.preventDefault();
//                       handleSendMessage(e);
//                     }
//                   }}
//                 />
//               </div>
//               <button
//                 onClick={handleSendMessage}
//                 disabled={!message.trim()}
//                 className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors font-medium"
//               >
//                 Send
//               </button>
//             </div>
//             <div className="text-xs text-gray-500 mt-2 text-center">
//               Press Enter to send, Shift+Enter for new line
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

// export default App;