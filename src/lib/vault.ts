import type { ProductionState } from "./production";

export type Envelope = { format: "cosmic-vault-1"; salt: string; iv: string; ciphertext: string };
const iterations = 310000;
export function validatePassword(password: string) {
  if (password.length < 12)
    throw new Error("Use at least 12 characters for your vault passphrase.");
}
function encode(bytes: Uint8Array): string {
  let text = "";
  for (const byte of bytes) text += String.fromCharCode(byte);
  return btoa(text);
}
function decode(text: string): Uint8Array<ArrayBuffer> {
  return Uint8Array.from(atob(text), (c) => c.charCodeAt(0));
}
export async function deriveKey(
  password: string,
  salt: Uint8Array<ArrayBuffer>,
): Promise<CryptoKey> {
  const material = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveKey"],
  );
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations, hash: "SHA-256" },
    material,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}
export async function encryptState(
  state: ProductionState,
  key: CryptoKey,
  salt: string,
): Promise<Envelope> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ciphertext = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    new TextEncoder().encode(JSON.stringify(state)),
  );
  return {
    format: "cosmic-vault-1",
    salt,
    iv: encode(iv),
    ciphertext: encode(new Uint8Array(ciphertext)),
  };
}
export async function createVault(
  password: string,
): Promise<{ key: CryptoKey; envelope: Envelope }> {
  validatePassword(password);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await deriveKey(password, salt);
  return { key, envelope: await encryptState({ projects: [] }, key, encode(salt)) };
}
export async function unlockVault(
  envelope: Envelope,
  password: string,
): Promise<{ key: CryptoKey; state: ProductionState }> {
  if (envelope.format !== "cosmic-vault-1") throw new Error("Unsupported vault backup.");
  const key = await deriveKey(password, decode(envelope.salt));
  const plain = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: decode(envelope.iv) },
    key,
    decode(envelope.ciphertext),
  );
  const state: ProductionState = JSON.parse(new TextDecoder().decode(plain));
  if (!Array.isArray(state.projects)) throw new Error("Invalid vault data.");
  return { key, state };
}
function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("cosmic-production-vault", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("vault");
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(new Error("Local storage is unavailable. Use a browser that allows IndexedDB."));
  });
}
export async function readVault(): Promise<Envelope | undefined> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("vault", "readonly");
    const req = tx.objectStore("vault").get("owner");
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
    tx.oncomplete = () => db.close();
  });
}
export async function writeVault(envelope: Envelope): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("vault", "readwrite");
    tx.objectStore("vault").put(envelope, "owner");
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onabort = () => {
      db.close();
      reject(
        new Error(
          "Vault was not saved. Browser storage may be full. Export a backup before importing more footage.",
        ),
      );
    };
    tx.onerror = () => reject(tx.error);
  });
}
