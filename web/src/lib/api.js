const DATA_BASE = "/data";

async function fetchJson(path) {
  const response = await fetch(`${DATA_BASE}/${path}`);
  if (!response.ok) {
    throw new Error(`Failed to load ${path}`);
  }
  return response.json();
}

export function getMeta() {
  return fetchJson("meta.json");
}

export function getConversations() {
  return fetchJson("conversations.json");
}

export function getConversation(uuid) {
  return fetchJson(`conversations/${uuid}.json`);
}

export function getMemory() {
  return fetchJson("memory.json");
}

export function getProjects() {
  return fetchJson("projects.json");
}

export function getProject(uuid) {
  return fetchJson(`projects/${uuid}.json`);
}

export function getDesignChats() {
  return fetchJson("design_chats.json");
}

export function getDesignChat(uuid) {
  return fetchJson(`design_chats/${uuid}.json`);
}

export function getSearchIndex() {
  return fetchJson("search.json");
}
