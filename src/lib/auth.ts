import crypto from "crypto";

const SECRET = process.env.SESSION_SECRET || "harshang_portfolio_secret_session_key_change_me_in_prod";

export function signToken(payload: any): string {
  const data = Buffer.from(JSON.stringify(payload)).toString("base64");
  const signature = crypto.createHmac("sha256", SECRET).update(data).digest("base64");
  return `${data}.${signature}`;
}

export function verifyToken(token: string): any | null {
  try {
    const [data, signature] = token.split(".");
    if (!data || !signature) return null;
    const expectedSignature = crypto.createHmac("sha256", SECRET).update(data).digest("base64");
    if (signature !== expectedSignature) return null;
    
    const payload = JSON.parse(Buffer.from(data, "base64").toString("utf-8"));
    if (payload.expires && payload.expires < Date.now()) {
      return null; // Expired
    }
    return payload;
  } catch {
    return null;
  }
}
