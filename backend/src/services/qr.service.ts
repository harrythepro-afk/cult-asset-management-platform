import QRCode from 'qrcode';

export class QRService {
  async generateDataURI(text: string): Promise<string> {
    try {
      return await QRCode.toDataURL(text);
    } catch (error) {
      throw new Error(`Failed to generate QR Code: ${(error as Error).message}`);
    }
  }
}
