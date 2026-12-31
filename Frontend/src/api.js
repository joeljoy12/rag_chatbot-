export const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";

const CONVERSATION_KEY = "cd_conversation_id";

export function getConversationId() {
  let id = localStorage.getItem(CONVERSATION_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(CONVERSATION_KEY, id);
  }
  return id;
}

export function setConversationId(id) {
  if (!id) return;
  localStorage.setItem(CONVERSATION_KEY, id);
}

export function resetConversationId() {
  const id = crypto.randomUUID();
  localStorage.setItem(CONVERSATION_KEY, id);
  return id;
}
