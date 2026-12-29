export interface ConversationParticipant {
  name: string;
  company: string;
  initials: string;
}

export interface Message {
  id: string;
  from: 'me' | 'them';
  text: string;
  date: string;
}

export interface Conversation {
  id: string;
  participant: ConversationParticipant;
  lastMessageDate: string;
  unread: boolean;
  messages: Message[];
}
