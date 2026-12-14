import { handleGenerateRequest } from './_lib/handler.js';

export const maxDuration = 60;

export default {
  async fetch(request: Request): Promise<Response> {
    return handleGenerateRequest(request, process.env);
  },
};
