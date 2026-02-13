// lib/store.ts
import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from './api';

export interface User {
    id: string;
    name: string;
    email: string;
    avatar: string;
}

export interface Group {
    id: string;
    name: string;
    image: string;
    members: string[] | any[]; // ids or populated objects
    createdBy?: string;
}

export interface Expense {
    id: string;
    groupId: string;
    description: string;
    amount: number;
    paidBy: string | any;
    participants: { user: string | any; amount: number }[];
    date: string;
    category: string;
    isPaid: boolean;
    groupName?: string;
}

interface SplitState {
    user: User | null;
    token: string | null;
    groups: Group[];
    expenses: Expense[];
    isLoading: boolean;
    isInitialized: boolean;
    error: string | null;

    // Auth Actions
    setAuth: (user: User, token: string) => Promise<void>;
    logout: () => Promise<void>;

    // Group Actions
    fetchGroups: () => Promise<void>;
    fetchGroupById: (id: string) => Promise<Group | null>;
    addGroup: (name: string, image?: string, members?: string[]) => Promise<void>;
    deleteGroup: (id: string) => Promise<void>;

    // Expense Actions
    fetchAllExpenses: () => Promise<void>;
    fetchExpenses: (groupId: string) => Promise<void>;
    addExpense: (expense: any) => Promise<void>;
    deleteExpense: (id: string) => Promise<void>;
    settleExpense: (id: string) => Promise<void>;

    // Initialization
    init: () => Promise<void>;
}

export const useSplitStore = create<SplitState>((set, get) => ({
    user: null,
    token: null,
    groups: [],
    expenses: [],
    isLoading: false,
    isInitialized: false,
    error: null,

    init: async () => {
        const token = await AsyncStorage.getItem('token');
        const userStr = await AsyncStorage.getItem('user');
        if (token && userStr) {
            set({ token, user: JSON.parse(userStr) });
            get().fetchGroups();
        }
        set({ isInitialized: true });
    },

    setAuth: async (user, token) => {
        await AsyncStorage.setItem('token', token);
        await AsyncStorage.setItem('user', JSON.stringify(user));
        set({ user, token });
        get().fetchGroups();
    },

    logout: async () => {
        await AsyncStorage.removeItem('token');
        await AsyncStorage.removeItem('user');
        set({ user: null, token: null, groups: [], expenses: [] });
    },

    fetchGroups: async () => {
        set({ isLoading: true });
        try {
            const response = await api.get('/groups');
            const formattedGroups = response.data.map((g: any) => ({
                id: g._id,
                name: g.name,
                image: g.image,
                members: g.members,
                createdBy: g.createdBy
            }));
            set({ groups: formattedGroups, isLoading: false });
        } catch (err: any) {
            set({ error: err.message, isLoading: false });
        }
    },

    fetchGroupById: async (id) => {
        set({ isLoading: true });
        try {
            const response = await api.get(`/groups/${id}`);
            set({ isLoading: false });
            return {
                id: response.data._id,
                name: response.data.name,
                image: response.data.image,
                members: response.data.members,
                createdBy: response.data.createdBy
            };
        } catch (err: any) {
            set({ error: err.message, isLoading: false });
            return null;
        }
    },

    addGroup: async (name, image, members) => {
        set({ isLoading: true });
        try {
            const response = await api.post('/groups', { name, image, members });
            set((state) => ({
                groups: [...state.groups, {
                    id: response.data._id,
                    name: response.data.name,
                    image: response.data.image,
                    members: response.data.members,
                }],
                isLoading: false
            }));
        } catch (err: any) {
            set({ error: err.message, isLoading: false });
        }
    },

    deleteGroup: async (id) => {
        set({ isLoading: true });
        try {
            await api.delete(`/groups/${id}`);
            set((state) => ({
                groups: state.groups.filter((g) => g.id !== id),
                expenses: state.expenses.filter((e) => e.groupId !== id),
                isLoading: false
            }));
        } catch (err: any) {
            set({ error: err.message, isLoading: false });
        }
    },

    fetchAllExpenses: async () => {
        set({ isLoading: true });
        try {
            const response = await api.get('/expenses');
            const formattedExpenses = response.data.map((e: any) => ({
                id: e._id,
                groupId: e.groupId?._id || e.groupId,
                description: e.description,
                amount: e.amount,
                paidBy: e.paidBy,
                date: e.date,
                category: e.category,
                isPaid: e.isPaid,
                groupName: e.groupId?.name,
                participants: e.participants
            }));
            set({ expenses: formattedExpenses, isLoading: false });
        } catch (err: any) {
            set({ error: err.message, isLoading: false });
        }
    },

    fetchExpenses: async (groupId) => {
        set({ isLoading: true });
        try {
            const response = await api.get(`/expenses/group/${groupId}`);
            const formattedExpenses = response.data.map((e: any) => ({
                id: e._id,
                groupId: e.groupId,
                description: e.description,
                amount: e.amount,
                paidBy: e.paidBy,
                date: e.date,
                category: e.category,
                isPaid: e.isPaid,
                participants: e.participants
            }));
            set({ expenses: formattedExpenses, isLoading: false });
        } catch (err: any) {
            set({ error: err.message, isLoading: false });
        }
    },

    addExpense: async (expenseData) => {
        set({ isLoading: true });
        try {
            const response = await api.post('/expenses', expenseData);
            set((state) => ({
                expenses: [
                    {
                        id: response.data._id,
                        groupId: response.data.groupId,
                        description: response.data.description,
                        amount: response.data.amount,
                        paidBy: response.data.paidBy,
                        date: response.data.date,
                        category: response.data.category,
                        isPaid: response.data.isPaid,
                        participants: response.data.participants
                    },
                    ...state.expenses
                ],
                isLoading: false
            }));
        } catch (err: any) {
            set({ error: err.message, isLoading: false });
        }
    },

    deleteExpense: async (id) => {
        set({ isLoading: true });
        try {
            await api.delete(`/expenses/${id}`);
            set((state) => ({
                expenses: state.expenses.filter((e) => e.id !== id),
                isLoading: false
            }));
        } catch (err: any) {
            set({ error: err.message, isLoading: false });
        }
    },

    settleExpense: async (id) => {
        set({ isLoading: true });
        try {
            const response = await api.put(`/expenses/${id}/settle`);
            set((state) => ({
                expenses: state.expenses.map((e) =>
                    e.id === id ? { ...e, isPaid: response.data.isPaid } : e
                ),
                isLoading: false,
            }));
        } catch (err: any) {
            set({ error: err.message, isLoading: false });
        }
    },
}));
