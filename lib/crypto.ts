import crypto from "crypto";

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 12; // GCM recommended IV length

/**
 * Encrypts a string using AES-256-GCM
 * @param text Plain text to encrypt
 * @param keyHex 32-byte hex key from environment variables
 */
export function encrypt(text: string, keyHex: string): string {
    const key = Buffer.from(keyHex, "hex");
    const iv = crypto.randomBytes(IV_LENGTH);
    const cipher = crypto.createCipheriv(ALGORITHM, key, iv);

    let encrypted = cipher.update(text, "utf8", "hex");
    encrypted += cipher.final("hex");

    const authTag = cipher.getAuthTag().toString("hex");

    // Format: iv:authTag:encryptedContent
    return `${iv.toString("hex")}:${authTag}:${encrypted}`;
}

/**
 * Decrypts a string using AES-256-GCM
 * @param encryptedData Formatted string "iv:authTag:encryptedContent"
 * @param keyHex 32-byte hex key from environment variables
 */
export function decrypt(encryptedData: string, keyHex: string): string {
    const key = Buffer.from(keyHex, "hex");
    const [ivHex, authTagHex, encryptedTextHex] = encryptedData.split(":");

    if (!ivHex || !authTagHex || !encryptedTextHex) {
        throw new Error("Invalid encrypted data format");
    }

    const iv = Buffer.from(ivHex, "hex");
    const authTag = Buffer.from(authTagHex, "hex");

    const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
    decipher.setAuthTag(authTag);

    let decrypted = decipher.update(encryptedTextHex, "hex", "utf8");
    decrypted += decipher.final("utf8");

    return decrypted;
}

/**
 * Generates a random 32-byte hex key for encryption
 */
export function generateEncryptionKey(): string {
    return crypto.randomBytes(32).toString("hex");
}
