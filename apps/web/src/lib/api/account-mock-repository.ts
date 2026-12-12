import type { AccountRepository } from "./types";
import { sampleAccount } from "@/mocks/account";

export const mockAccountRepository: AccountRepository = {
  source: "mock",
  async getAccount() {
    return structuredClone(sampleAccount);
  },
};
