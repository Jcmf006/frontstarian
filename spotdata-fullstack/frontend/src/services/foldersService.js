import api from "./api.js";

function flattenTree(nodes, parentId = null, out = []) {
  if (!Array.isArray(nodes)) return out;
  for (const node of nodes) {
    out.push({
      id:         node.id,
      name:       node.name,
      parent_id:  node.parent_id ?? parentId,
      owner_id:   node.owner_id ?? null,
      created_at: node.created_at ?? null,
    });
    if (Array.isArray(node.children) && node.children.length) {
      flattenTree(node.children, node.id, out);
    }
  }
  return out;
}

export const foldersService = {
  async list() {
    const { data } = await api.get("/chat-folders");

    return flattenTree(data);
  },

  async create(payload) {
    const { name, parent_id = null } = payload;
    const { data } = await api.post("/chat-folders", { name, parent_id });

    return data;
  },

  async update(id, patch) {
    const { data } = await api.put(`/chat-folders/${id}`, patch);

    return data;
  },

  async remove(id) {
    const { data } = await api.delete(`/chat-folders/${id}`);

    return data;
  },
};
