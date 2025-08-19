import crypto from 'crypto';

// https://core.telegram.org/bots/webapps#validating-data-received-via-the-web-app
export function verifyInitData(initData: string, botToken: string): { ok: boolean; data?: any; error?: string } {
  try {
    const url = new URLSearchParams(initData);
    const hash = url.get('hash');
    url.delete('hash');
    const dataCheckArray: string[] = [];
    for (const [key, value] of Array.from(url.entries()).sort()) {
      dataCheckArray.push(`${key}=${value}`);
    }
    const dataCheckString = dataCheckArray.join('\n');

    const secretKey = crypto.createHmac('sha256', 'WebAppData').update(botToken).digest();
    const hmac = crypto.createHmac('sha256', secretKey).update(dataCheckString).digest('hex');

    if (hmac !== hash) return { ok: false, error: 'Bad hash' };

    // Parse user payload
    const userStr = url.get('user');
    const user = userStr ? JSON.parse(userStr) : undefined;
    return { ok: true, data: { user } };
  } catch (e:any) {
    return { ok: false, error: e?.message || 'verify error' };
  }
}
