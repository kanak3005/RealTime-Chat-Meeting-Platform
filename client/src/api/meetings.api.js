//Purpose: Meetings ke saare endpoints ek jagah. Components seedha axios nahi bulate, sirf meetingsApi bulate hain. Return shapes: list -> array, baaki -> ek meeting object, leave -> null. Errors axios.js mein normalize hote hain (message, status, errors).
import api, { unwrap } from "./axios";

export const meetingsApi = {
  list: (params) =>
  api.get("/meetings", { params }).then(unwrap("meetings")),
  getById: (id) => api.get(`/meetings/${id}`).then(unwrap("meeting")),
  create: (payload) => api.post("/meetings", payload).then(unwrap("meeting")),
  join: (code) => api.post("/meetings/join", { code }).then(unwrap("meeting")),
  leave: (id) => api.post(`/meetings/${id}/leave`).then(() => null),
  end: (id) => api.post(`/meetings/${id}/end`).then(unwrap("meeting")),
};