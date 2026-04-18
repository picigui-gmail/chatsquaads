import { IChatRepository } from '@/application/ports/repositories';
import { Message } from '@/types';
import { DLPService, EncryptionService } from '@/lib/security';

export class SendMessageUseCase {
  constructor(private repository: IChatRepository) {}

  async execute(params: {
    content: string;
    userId: string;
    channelId: string;
    parentId?: string | null;
  }): Promise<Message> {
    // 1. DLP Scan
    const dlp = DLPService.scan(params.content);
    if (dlp.blocked) {
      throw new Error(`DLP_BLOCK: ${dlp.reason}`);
    }

    // 2. Encryption
    const encryptedContent = EncryptionService.encrypt(params.content);

    // 3. Persistence
    return this.repository.sendMessage({
      content: encryptedContent,
      userId: params.userId,
      channelId: params.channelId,
      parentId: params.parentId || null,
      isEncrypted: true,
      isAiGenerated: false
    });
  }
}
