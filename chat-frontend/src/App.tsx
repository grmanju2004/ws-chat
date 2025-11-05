import { useEffect, useRef, useState } from "react";
import "./App.css";

function App() {
  const [messages, setMessages] = useState<string[]>(["Hi there ", "Welcome to the chat!"]);
  const [input, setInput] = useState("");
  const wsRef = useRef<WebSocket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const ws = new WebSocket("ws://localhost:8080");
    wsRef.current = ws;

    ws.onopen = () => {
      console.log("✅ Connected to WebSocket server");
      ws.send(
        JSON.stringify({
          type: "join",
          payload: { roomId: "room1" },
        })
      );
    };

    ws.onmessage = (event) => {
      setMessages((prev) => [...prev, event.data]);
    };

    ws.onclose = () => {
      console.log(" Disconnected from WebSocket server");
    };

    return () => ws.close();
  }, []);

  useEffect(() => {
    
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = () => {
    if (!input.trim()) return;

    const message = {
      type: "chat",
      payload: { message: input },
    };

    wsRef.current?.send(JSON.stringify(message));
    setMessages((prev) => [...prev, ` You: ${input}`]);
    setInput("");
  };

  return (
    <div className="h-screen flex flex-col bg-gradient-to-b from-gray-900 to-black text-white">
      <header className="py-4 text-center text-2xl font-semibold bg-purple-700 shadow-md">
         Real-time Chat Room
      </header>

      <main className="flex-1 overflow-y-auto px-6 py-4 space-y-4 scrollbar-thin scrollbar-thumb-gray-700">
        {messages.map((msg, i) => (
          <div key={i} className="flex">
            <div className="max-w-[70%] bg-gray-800 p-3 rounded-2xl shadow-md">
              {msg}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </main>

      <footer className="bg-gray-900 border-t border-gray-800 flex items-center p-4">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          placeholder="Type your message..."
          className="flex-1 p-3 rounded-xl bg-gray-800 text-white outline-none border border-gray-700 focus:border-purple-500"
        />
        <button
          onClick={sendMessage}
          className="ml-3 px-5 py-3 bg-purple-600 hover:bg-purple-500 active:scale-95 rounded-xl text-white font-medium transition-all"
        >
          Send
        </button>
      </footer>
    </div>
  );
}

export default App;
