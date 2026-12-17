import { Injectable } from "@nestjs/common";
import { Algorithm, hash, verify } from "@node-rs/argon2";

@Injectable()
export class PasswordService {
  private timingHash: Promise<string> | null = null;

  hash(password: string): Promise<string> {
    return hash(password, { algorithm: Algorithm.Argon2id });
  }

  verify(password: string, hashValue: string): Promise<boolean> {
    return verify(hashValue, password);
  }

  // Verifies against a throwaway hash so unknown emails take as long as wrong passwords.
  async burnVerifyTime(password: string): Promise<void> {
    this.timingHash ??= this.hash("timing-equalizer-password");
    await verify(await this.timingHash, password);
  }
}
