import { useState, useEffect, useRef } from "react";
import { Send, ArrowLeft, Loader } from "lucide-react";
import { Link } from "react-router";
import { io, Socket } from "socket.io-client";
import Navbar from "../components/Navbar";
import { useAuth } from "../contexts/AuthContext";
import chatService, { Conversation, Message } from "../services/chat.service";
import { API_BASE_URL } from "../services/api";

export default function ChatInterface() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConvUser, setSelectedConvUser] = useState<Conversation["user"] | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [messageInput, setMessageInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [convsLoading, setConvsLoading] = useState(true);
  const [msgsLoading, setMsgsLoading] = useState(false);
  const [connected, setConnected] = useState(false);
  const socketRef = useRef<Socket | null>(null);
  const typingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  // Connect socket and fetch conversations
  useEffect(() => {
    const token = localStorage.getItem("accessToken");
    if (!token) return;

    const socket = io(API_BASE_URL, { transports: ["websocket"] });
    socketRef.current = socket;

    socket.on("connect", () => {
      socket.emit("authenticate", token);
    });

    socket.on("authenticated", () => {
      setConnected(true);
    });

    socket.on("receiveMessage", (msg: any) => {
      setMessages((prev) => [...prev, msg]);
    });

    socket.on("messageSent", (msg: any) => {
      setMessages((prev) => [...prev, msg]);
    });

    socket.on("userTyping", () => {
      setIsTyping(true);
    });

    socket.on("userStopTyping", () => {
      setIsTyping(false);
    });

    socket.on("error", (err: { message: string }) => {
      console.error("Socket error:", err.message);
    });

    // Load conversations
    chatService.getConversations()
      .then(setConversations)
      .catch(() => {})
      .finally(() => setConvsLoading(false));

    return () => {
      socket.disconnect();
    };
  }, []);

  // Load chat history when a conversation is selected
  useEffect(() => {
    if (!selectedConvUser) return;
    setMsgsLoading(true);
    chatService.getChatHistory(selectedConvUser._id)
      .then(setMessages)
      .catch(() => setMessages([]))
      .finally(() => setMsgsLoading(false));
  }, [selectedConvUser]);

  const handleSelectConversation = (conv: Conversation) => {
    setSelectedConvUser(conv.user);
  };

  const handleSendMessage = () => {
    if (!messageInput.trim() || !selectedConvUser || !socketRef.current) return;

    socketRef.current.emit("sendMessage", {
      receiverId: selectedConvUser._id,
      message: messageInput.trim(),
    });

    setMessageInput("");

    // Stop typing
    if (selectedConvUser) {
      socketRef.current.emit("stopTyping", { receiverId: selectedConvUser._id });
    }
  };

  const handleInputChange = (val: string) => {
    setMessageInput(val);

    if (!selectedConvUser || !socketRef.current) return;

    socketRef.current.emit("typing", { receiverId: selectedConvUser._id });

    if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    typingTimerRef.current = setTimeout(() => {
      socketRef.current?.emit("stopTyping", { receiverId: selectedConvUser._id });
    }, 2000);
  };

  const getSenderName = (msg: any): boolean => {
    if (msg.sender && typeof msg.sender === "object") {
      return msg.sender._id === user?._id;
    }
    return msg.sender === user?._id;
  };

  // Helper to get message text (backend uses 'message' field, service interface uses 'content')
  const getMsgText = (msg: any): string => msg.content || msg.message || "";
  // Helper to get message time
  const getMsgTime = (msg: any): string => {
    const t = msg.createdAt || msg.timestamp;
    return t ? new Date(t).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "";
  };
  // Helper to get conversation last message text
  const getConvLastMsg = (conv: any): string => conv.lastMessage?.content || conv.lastMessage?.message || "";
  // Helper to get conversation last message time
  const getConvTime = (conv: any): string => {
    const t = conv.lastMessage?.createdAt || conv.lastMessage?.timestamp;
    return t ? new Date(t).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "";
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden" style={{ height: "calc(100vh - 200px)" }}>
          <div className="grid lg:grid-cols-3 h-full">
            {/* Conversations List */}
            <div className="lg:col-span-1 border-r border-gray-200 flex flex-col">
              <div className="p-4 border-b border-gray-200 flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900">Messages</h2>
                {connected && <span className="w-2 h-2 bg-green-500 rounded-full"></span>}
              </div>
              <div className="flex-1 overflow-y-auto">
                {convsLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader className="w-6 h-6 text-blue-600 animate-spin" />
                  </div>
                ) : conversations.length === 0 ? (
                  <div className="p-4 text-center text-sm text-gray-500">
                    <p>No conversations yet.</p>
                    <p className="mt-2">Contact support from your dashboard.</p>
                  </div>
                ) : (
                  conversations.map((conv) => (
                    <button
                      key={conv.user._id}
                      onClick={() => handleSelectConversation(conv)}
                      className={`w-full p-4 flex items-start space-x-3 hover:bg-gray-50 transition-colors border-b border-gray-100 ${
                        selectedConvUser?._id === conv.user._id ? "bg-blue-50" : ""
                      }`}
                    >
                      <div className="relative flex-shrink-0">
                        <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-blue-400 rounded-full flex items-center justify-center text-white font-semibold">
                          {conv.user.name.charAt(0).toUpperCase()}
                        </div>
                      </div>
                      <div className="flex-1 text-left min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <h3 className="font-semibold text-gray-900 truncate">{conv.user.name}</h3>
                          <span className="text-xs text-gray-500">
                            {getConvTime(conv)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <p className="text-sm text-gray-600 truncate">{getConvLastMsg(conv)}</p>
                          {conv.unreadCount > 0 && (
                            <span className="ml-2 flex-shrink-0 w-5 h-5 bg-blue-600 text-white text-xs rounded-full flex items-center justify-center">
                              {conv.unreadCount}
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>

            {/* Chat Area */}
            <div className="lg:col-span-2 flex flex-col">
              {!selectedConvUser ? (
                <div className="flex-1 flex items-center justify-center">
                  <div className="text-center text-gray-500">
                    <p className="text-lg font-medium mb-2">Select a conversation</p>
                    <p className="text-sm">Choose a conversation from the left to start chatting</p>
                  </div>
                </div>
              ) : (
                <>
                  {/* Chat Header */}
                  <div className="p-4 border-b border-gray-200 flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Link to="/dashboard" className="lg:hidden">
                        <ArrowLeft className="w-5 h-5 text-gray-600" />
                      </Link>
                      <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-400 rounded-full flex items-center justify-center text-white font-semibold">
                        {selectedConvUser.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">{selectedConvUser.name}</h3>
                        <p className="text-xs text-gray-500">{selectedConvUser.email}</p>
                      </div>
                    </div>
                  </div>

                  {/* Messages */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {msgsLoading ? (
                      <div className="flex items-center justify-center py-8">
                        <Loader className="w-6 h-6 text-blue-600 animate-spin" />
                      </div>
                    ) : messages.length === 0 ? (
                      <div className="text-center text-gray-500 py-8">
                        <p className="text-sm">No messages yet. Start the conversation!</p>
                      </div>
                    ) : (
                      messages.map((message: any, idx: number) => {
                        const isOwn = getSenderName(message);
                        return (
                          <div
                            key={message._id || idx}
                            className={`flex ${isOwn ? "justify-end" : "justify-start"}`}
                          >
                            <div className={`max-w-xs lg:max-w-md ${isOwn ? "order-2" : "order-1"}`}>
                              <div
                                className={`px-4 py-3 rounded-2xl ${
                                  isOwn
                                    ? "bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-br-none"
                                    : "bg-gray-100 text-gray-900 rounded-bl-none"
                                }`}
                              >
                                <p className="text-sm">{getMsgText(message)}</p>
                              </div>
                              <p
                                className={`text-xs text-gray-500 mt-1 ${
                                  isOwn ? "text-right" : "text-left"
                                }`}
                              >
                                {getMsgTime(message)}
                              </p>
                            </div>
                          </div>
                        );
                      })
                    )}

                    {/* Typing Indicator */}
                    {isTyping && (
                      <div className="flex justify-start">
                        <div className="bg-gray-100 px-4 py-3 rounded-2xl rounded-bl-none">
                          <div className="flex space-x-2">
                            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }}></div>
                            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }}></div>
                            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }}></div>
                          </div>
                        </div>
                      </div>
                    )}
                    <div ref={messagesEndRef} />
                  </div>

                  {/* Input Area */}
                  <div className="p-4 border-t border-gray-200">
                    <div className="flex items-center space-x-3">
                      <input
                        type="text"
                        value={messageInput}
                        onChange={(e) => handleInputChange(e.target.value)}
                        onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
                        placeholder="Type a message..."
                        className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <button
                        onClick={handleSendMessage}
                        disabled={!messageInput.trim() || !connected}
                        className="p-3 bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-lg hover:from-blue-700 hover:to-blue-600 transition-all shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <Send className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
