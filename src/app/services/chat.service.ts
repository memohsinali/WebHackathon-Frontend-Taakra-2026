import api, { handleApiError } from './api';

export interface Message {
  _id: string;
  sender: {
    _id: string;
    name: string;
  } | string;
  receiver: {
    _id: string;
    name: string;
  } | string;
  content: string;
  read: boolean;
  createdAt: string;
}

export interface Conversation {
  user: {
    _id: string;
    name: string;
    email: string;
  };
  lastMessage: {
    content: string;
    createdAt: string;
  };
  unreadCount: number;
}

export interface ConversationsResponse {
  success: boolean;
  count: number;
  data: Conversation[];
}

export interface MessagesResponse {
  success: boolean;
  count: number;
  data: Message[];
}

const chatService = {
  // Get all conversations
  async getConversations(): Promise<Conversation[]> {
    try {
      const response = await api.get<ConversationsResponse>('http://localhost:5000/api/chat/conversations');
      return response.data.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  // Get chat history with a user
  async getChatHistory(userId: string): Promise<Message[]> {
    try {
      const response = await api.get<MessagesResponse>(`http://localhost:5000/api/chat/${userId}`);
      return response.data.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },
};

export default chatService;
