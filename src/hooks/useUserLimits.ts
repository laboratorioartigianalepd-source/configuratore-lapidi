import { doc, getDoc, setDoc, updateDoc, increment, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../firebase';

const TELEGRAM_TOKEN = '9047087215:AAHcGfRQR9sISfrKNRryy7f-TAF1oyA46Ao';
const TELEGRAM_CHAT_ID = '132353760';

export interface UserLimits {
  confermeParete: number;
  confermeTerra: number;
  isUnlocked: boolean;
}

const sendTelegramNotification = async (email: string) => {
  const message = `🆕 Nuovo utente registrato!\n\nEmail: ${email}\nTipo: Versione limitata (5+2)`;
  try {
    await fetch(`https://api.telegram.org/bot${TELEGRAM_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: TELEGRAM_CHAT_ID,
        text: message,
      }),
    });
  } catch (error) {
    console.error('Errore Telegram:', error);
  }
};

export const initUserIfNeeded = async (): Promise<UserLimits | null> => {
  const user = auth.currentUser;
  if (!user) return null;

  const userRef = doc(db, 'users', user.uid);
  const userDoc = await getDoc(userRef);

  if (!userDoc.exists()) {
    const newUser = {
      email: user.email,
      confermeParete: 5,
      confermeTerra: 2,
      isUnlocked: false,
      createdAt: serverTimestamp(),
    };
    await setDoc(userRef, newUser);
    
    if (user.email) {
      sendTelegramNotification(user.email);
    }
    
    return { confermeParete: 5, confermeTerra: 2, isUnlocked: false };
  }

  const data = userDoc.data();
  return {
    confermeParete: data.confermeParete ?? 5,
    confermeTerra: data.confermeTerra ?? 2,
    isUnlocked: data.isUnlocked ?? false,
  };
};

export const checkAndDecrementConferme = async (type: 'parete' | 'terra'): Promise<boolean> => {
  const user = auth.currentUser;
  if (!user) return false;

  const userRef = doc(db, 'users', user.uid);
  const userDoc = await getDoc(userRef);

  if (!userDoc.exists()) return false;

  const data = userDoc.data();
  
  if (data.isUnlocked) return true;

  const field = type === 'parete' ? 'confermeParete' : 'confermeTerra';
  const remaining = data[field] ?? 0;

  if (remaining <= 0) return false;

  await updateDoc(userRef, { [field]: increment(-1) });
  return true;
};