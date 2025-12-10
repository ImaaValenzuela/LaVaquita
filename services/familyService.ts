import { db } from './firebase';
import { doc, setDoc, getDoc, collection, query, where, getDocs, updateDoc } from 'firebase/firestore';
import { Family } from '../types';

export const createFamily = async (name: string, adminId: string): Promise<Family> => {
    const familyId = doc(collection(db, 'families')).id;
    const joinCode = Math.random().toString(36).substring(2, 8).toUpperCase();

    const newFamily: Family = {
        id: familyId,
        name,
        joinCode,
        adminId
    };

    await setDoc(doc(db, 'families', familyId), newFamily);
    return newFamily;
};

export const getFamily = async (familyId: string): Promise<Family | null> => {
    const snap = await getDoc(doc(db, 'families', familyId));
    if (snap.exists()) return snap.data() as Family;
    return null;
};

export const joinFamilyByCode = async (code: string): Promise<Family | null> => {
    const q = query(collection(db, 'families'), where('joinCode', '==', code));
    const snap = await getDocs(q);
    if (!snap.empty) {
        return snap.docs[0].data() as Family;
    }
    return null;
};
