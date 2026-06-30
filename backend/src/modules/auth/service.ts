import type { LoginInput, RegisterInput } from "./schemas.js";

export const authService = {
  async login(_input: LoginInput) {
    throw new Error("Not implemented");
  },

  async register(_input: RegisterInput) {
    throw new Error("Not implemented");
  },

  async getMe(_userId: string) {
    throw new Error("Not implemented");
  },
};
