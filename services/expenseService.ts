import { db } from './firebase';
import { collection, addDoc, deleteDoc, doc, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { Expense } from '../types';

export const addExpense = async (expense: Omit<Expense, 'id'>) => {
    await addDoc(collection(db, 'expenses'), expense);
};

export const deleteExpense = async (expenseId: string) => {
    await deleteDoc(doc(db, 'expenses', expenseId));
};

export const subscribeToExpenses = (familyId: string, callback: (expenses: Expense[]) => void) => {
    const q = query(
        collection(db, 'expenses'),
        where('familyId', '==', familyId),
        orderBy('date', 'desc')
    );

    return onSnapshot(q, (snapshot) => {
        const expenses = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        } as Expense));
        callback(expenses);
    });
};
