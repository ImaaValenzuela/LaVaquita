import { db } from './firebase';
import { doc, setDoc, getDoc, updateDoc } from 'firebase/firestore';
import { User, Role } from '../types';

export const createUserProfile = async (user: User) => {
    const userRef = doc(db, 'users', user.id);
    await setDoc(userRef, user);
};

export const getUserProfile = async (uid: string): Promise<User | null> => {
    const userRef = doc(db, 'users', uid);
    const snap = await getDoc(userRef);
    if (snap.exists()) {
        return snap.data() as User;
    }
    return null;
};

export const updateUserFamily = async (uid: string, familyId: string) => {
    const userRef = doc(db, 'users', uid);
    await updateDoc(userRef, { familyId });
};
