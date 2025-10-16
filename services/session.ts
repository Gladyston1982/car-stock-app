// services/session.ts
import { auth } from "./firebase";
import { onAuthStateChanged, signOut, User } from "firebase/auth";

// Retorna o usuário atual (ouve uma vez e resolve)
export async function getSession(): Promise<User | null> {
  return new Promise((resolve) => {
    const unsub = onAuthStateChanged(auth, (user) => {
      unsub();
      resolve(user ?? null);
    });
  });
}

// Finaliza a sessão
export async function clearSession() {
  await signOut(auth);
}

// Mantido apenas por compatibilidade (não é mais usado com Firebase)
export async function saveSession(_: any) {
  // noop
}
