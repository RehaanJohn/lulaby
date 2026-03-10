import Sidebar from "../components/Sidebar";
import { useState } from "react";

function Chat() {

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");

  const sendMessage = () => {
    if (!input) return;

    const newMessages = [
      ...messages,
      { text: input, sender: "user" }
    ];

    setMessages(newMessages);
    setInput("");
  };

  return (
    <div className="flex">

      <Sidebar />

      <div className="flex-1 bg-gray-100 min-h-screen p-10 flex flex-col">

        <h1 className="text-3xl font-bold mb-6">
          Financial AI Assistant
        </h1>

        <div className="flex-1 bg-white rounded-xl shadow p-6 overflow-y-auto">

          {messages.map((msg, index) => (
            <div
              key={index}
              className={`mb-4 ${
                msg.sender === "user"
                  ? "text-right"
                  : "text-left"
              }`}
            >
              <span className="bg-gray-200 px-4 py-2 rounded-lg inline-block">
                {msg.text}
              </span>
            </div>
          ))}

        </div>

        <div className="mt-4 flex gap-2">

          <input
            className="flex-1 p-3 rounded-lg border"
            placeholder="Ask about your finances..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />

          <button
            className="bg-blue-600 text-white px-6 rounded-lg"
            onClick={sendMessage}
          >
            Send
          </button>

        </div>

      </div>

    </div>
  );
}

export default Chat;