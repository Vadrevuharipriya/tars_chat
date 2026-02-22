"use client";

import { useState, useEffect } from "react";
import { useAuth, useUser } from "@clerk/nextjs";
import { SignOutButton } from "@clerk/nextjs";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { MessageCircle, Search, LogOut, Loader, Send } from "lucide-react";

export default function Home() {
  const { isSignedIn, isLoaded } = useAuth();
  const { user: clerkUser } = useUser();
  const [isMobileView, setIsMobileView] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [messageText, setMessageText] = useState("");

  // Queries
  const currentUser = useQuery(api.users.getCurrentUser, currentUserId ? { 
    clerkId: currentUserId 
  } : "skip");
  const conversations = useQuery(api.conversations.getUserConversations, currentUser ? {
    userId: currentUser._id
  } : "skip");
  const messages = useQuery(api.messages.getConversationMessages, selectedConversation ? {
    conversationId: selectedConversation as any
  } : "skip");
  const searchUsersResults = useQuery(api.users.searchUsers, searchQuery && currentUser ? {
    query: searchQuery,
    currentUserId: currentUser._id
  } : "skip");

  // Mutations
  const createOrUpdateUser = useMutation(api.users.createOrUpdateUser);
  const getOrCreateConversation = useMutation(api.conversations.getOrCreateConversation);
  const sendMessage = useMutation(api.messages.sendMessage);
  const updatePresence = useMutation(api.presence.updatePresence);

  // Local state
  const [showUserList, setShowUserList] = useState(true);

  useEffect(() => {
    const handleResize = () => setIsMobileView(window.innerWidth < 768);
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Sync user with Convex
  useEffect(() => {
    if (clerkUser && isLoaded && isSignedIn) {
      setCurrentUserId(clerkUser.id);
      createOrUpdateUser({
        clerkId: clerkUser.id,
        email: clerkUser.emailAddresses[0]?.emailAddress || "",
        name: clerkUser.fullName || clerkUser.username || "Anonymous",
        imageUrl: clerkUser.imageUrl,
      }).catch(console.error);

      // Update presence every 30 seconds
      const interval = setInterval(() => {
        if (currentUser) {
          updatePresence({ userId: currentUser._id }).catch(() => {});
        }
      }, 30000);

      return () => clearInterval(interval);
    }
  }, [clerkUser, isLoaded, isSignedIn]);

  const handleSearch = async (query: string) => {
    setSearchQuery(query);
  };

  const handleStartConversation = async (userId: string) => {
    if (!currentUser) return;
    try {
      const conversation = await getOrCreateConversation({
        currentUserId: currentUser._id,
        participantId: userId as any,
      });
      setSelectedConversation(conversation._id);
      setSearchQuery("");
      if (isMobileView) {
        setShowUserList(false);
      }
    } catch (error) {
      console.error("Failed to create conversation:", error);
    }
  };

  const handleSendMessage = async () => {
    if (!messageText.trim() || !selectedConversation || !currentUser) return;

    try {
      await sendMessage({
        conversationId: selectedConversation as any,
        senderId: currentUser._id,
        content: messageText,
      });
      setMessageText("");
    } catch (error) {
      console.error("Failed to send message:", error);
    }
  };

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-100">
        <Loader className="animate-spin" size={32} />
      </div>
    );
  }

  if (!isSignedIn) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-gradient-to-br from-blue-500 to-purple-600">
        <div className="text-center text-white">
          <MessageCircle size={64} className="mx-auto mb-4" />
          <h1 className="text-4xl font-bold mb-2">Tars Chat</h1>
          <p className="text-lg mb-8">Real-time messaging for everyone</p>
          <a href="/sign-in" className="inline-block bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition">
            Sign In
          </a>
        </div>
      </div>
    );
  }

  const selectedConv = conversations?.find((c: any) => c._id === selectedConversation);
  const otherUser = selectedConv?.otherUser;

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      {(!isMobileView || showUserList) && (
        <div className="w-full md:w-80 bg-white border-r border-gray-200 flex flex-col">
          {/* Header */}
          <div className="p-4 border-b border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <img src={clerkUser?.imageUrl} alt="Avatar" className="w-10 h-10 rounded-full" />
                <div>
                  <p className="font-semibold text-sm">{clerkUser?.fullName}</p>
                  <p className="text-xs text-green-600">● Online</p>
                </div>
              </div>
              <SignOutButton>
                <button className="p-2 hover:bg-gray-100 rounded-lg transition">
                  <LogOut size={18} />
                </button>
              </SignOutButton>
            </div>

            {/* Search */}
            <div className="relative">
              <Search size={18} className="absolute left-3 top-3 text-gray-400" />
              <input
                type="text"
                placeholder="Search users..."
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Results or Conversations */}
          <div className="flex-1 overflow-y-auto">
            {searchUsersResults && searchUsersResults.length > 0 ? (
              <div>
                <p className="px-4 py-2 text-sm text-gray-600 font-semibold">
                  Search Results ({searchUsersResults.length})
                </p>
                {searchUsersResults.map((user) => (
                  <button
                    key={user._id}
                    onClick={() => handleStartConversation(user._id)}
                    className="w-full px-4 py-3 hover:bg-gray-100 transition text-left border-b border-gray-100 flex items-center space-x-3"
                  >
                    <img src={user.imageUrl} alt={user.name} className="w-10 h-10 rounded-full" />
                    <div className="flex-1">
                      <p className="font-medium text-sm">{user.name}</p>
                      <p className="text-xs text-gray-500">{user.email}</p>
                    </div>
                  </button>
                ))}
              </div>
            ) : conversations && conversations.length > 0 ? (
              <div>
                <p className="px-4 py-2 text-sm text-gray-600 font-semibold">
                  Conversations
                </p>
                {conversations.map((conv: any) => (
                  <button
                    key={conv._id}
                    onClick={() => {
                      setSelectedConversation(conv._id);
                      if (isMobileView) setShowUserList(false);
                    }}
                    className={`w-full px-4 py-3 transition text-left border-b border-gray-100 ${
                      selectedConversation === conv._id
                        ? "bg-blue-50 border-l-4 border-l-blue-500"
                        : "hover:bg-gray-50"
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <img src={conv.otherUser?.imageUrl} alt={conv.otherUser?.name} className="w-10 h-10 rounded-full" />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm truncate">
                          {conv.otherUser?.name || "Unknown"}
                        </p>
                        <p className="text-xs text-gray-500 truncate">
                          {conv.lastMessage || "No messages yet"}
                        </p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-center text-gray-500 p-4">
                <MessageCircle size={48} className="mb-4 opacity-50" />
                <p className="font-semibold">No conversations</p>
                <p className="text-sm">Search for users to start chatting</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Chat Area */}
      {selectedConversation ? (
        <div className="flex-1 flex flex-col bg-white">
          {/* Header */}
          <div className="border-b border-gray-200 p-4 bg-white flex items-center justify-between">
            {isMobileView && (
              <button
                onClick={() => setShowUserList(true)}
                className="mr-4 p-2 hover:bg-gray-100 rounded-lg"
              >
                ←
              </button>
            )}
            <div className="flex items-center space-x-3 flex-1">
              <img src={otherUser?.imageUrl} alt={otherUser?.name} className="w-10 h-10 rounded-full" />
              <div>
                <p className="font-semibold">{otherUser?.name}</p>
                <p className="text-xs text-green-600">● Online</p>
              </div>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
            {messages && messages.length > 0 ? (
              messages.map((msg) => (
                <div key={msg._id} className={`flex ${msg.senderId === currentUser?._id ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-xs px-4 py-2 rounded-lg ${
                    msg.senderId === currentUser?._id
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-300 text-black'
                  }`}>
                    <p className="break-words">{msg.content}</p>
                    <p className="text-xs mt-1 opacity-70">
                      {new Date(msg.createdAt).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center text-gray-500 py-8">
                <MessageCircle size={48} className="mx-auto mb-4 opacity-50" />
                <p className="font-semibold">Start the conversation</p>
                <p className="text-sm">Send a message to {otherUser?.name}</p>
              </div>
            )}
          </div>

          {/* Input */}
          <div className="border-t border-gray-200 p-4 bg-white">
            <div className="flex space-x-3">
              <input
                type="text"
                placeholder="Type a message..."
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === "Enter" && messageText.trim()) {
                    handleSendMessage();
                  }
                }}
                className="flex-1 px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                onClick={handleSendMessage}
                disabled={!messageText.trim()}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
              >
                <Send size={18} />
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center bg-gray-50 text-center text-gray-500">
          <MessageCircle size={64} className="mb-4 opacity-50" />
          <p className="font-semibold text-lg">Select a conversation</p>
          <p className="text-sm">Choose a user to start messaging</p>
        </div>
      )}
    </div>
  );
}
