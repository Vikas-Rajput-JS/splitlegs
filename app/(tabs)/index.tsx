// app/(tabs)/index.tsx
import React, { useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Plus, ArrowUp, ArrowDown, Users, TrendingUp, Calendar, LogOut } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useSplitStore } from '@/lib/store';

import { useFocusEffect } from 'expo-router';

export default function DashboardScreen() {
  const { user, expenses, fetchAllExpenses, logout, isLoading } = useSplitStore();
  const router = useRouter();

  useFocusEffect(
    React.useCallback(() => {
      fetchAllExpenses();
    }, [])
  );

  const totalOwed = expenses
    .filter(exp => !exp.isPaid && exp.paidBy?._id === user?.id)
    .reduce((acc, exp) => {
      // Amount owed to you is total expense minus your own share
      const myShare = exp.participants?.find(p => (p.user?._id || p.user) === user?.id)?.amount || 0;
      return acc + (exp.amount - myShare);
    }, 0);

  const totalOwe = expenses
    .filter(exp => !exp.isPaid && exp.paidBy?._id !== user?.id)
    .reduce((acc, exp) => {
      // Amount you owe is your specific share in someone else's expense
      const myShare = exp.participants?.find(p => (p.user?._id || p.user) === user?.id)?.amount || 0;
      return acc + myShare;
    }, 0);

  const netBalance = totalOwed - totalOwe;

  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="px-6 py-4 flex-row items-center justify-between">
        <View>
          <Text className="text-sm text-muted-foreground">Welcome back,</Text>
          <Text className="text-2xl font-bold text-foreground">{user?.name || 'User'}</Text>
        </View>
        <View className="flex-row items-center gap-4">
          <ThemeToggle />
          <TouchableOpacity onPress={() => logout()}>
            <LogOut size={24} className="text-muted-foreground" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 128 }}>
        <View className="px-6 mb-6">
          <LinearGradient
            colors={['#0d9488', '#14b8a6']}
            style={{ borderRadius: 20, padding: 24 }}
          >
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-white/80 text-sm font-medium">Total Balance</Text>
              <TrendingUp color="white" size={20} />
            </View>
            <Text className="text-white text-4xl font-bold mb-6">
              ₹{netBalance.toFixed(2)}
            </Text>
            <View className="flex-row items-center gap-4">
              <View className="flex-1 bg-white/20 rounded-xl p-3">
                <View className="flex-row items-center gap-2 mb-1">
                  <ArrowDown color="white" size={16} />
                  <Text className="text-white/80 text-xs">You Owe</Text>
                </View>
                <Text className="text-white text-lg font-bold">₹{totalOwe.toFixed(2)}</Text>
              </View>
              <View className="flex-1 bg-white/20 rounded-xl p-3">
                <View className="flex-row items-center gap-2 mb-1">
                  <ArrowUp color="white" size={16} />
                  <Text className="text-white/80 text-xs">Owed to You</Text>
                </View>
                <Text className="text-white text-lg font-bold">₹{totalOwed.toFixed(2)}</Text>
              </View>
            </View>
          </LinearGradient>
        </View>

        <View className="px-6 mb-6">
          <Text className="text-lg font-bold text-foreground mb-4">Quick Actions</Text>
          <View className="flex-row gap-3">
            <TouchableOpacity 
              className="flex-1 bg-card rounded-xl p-4 border border-border"
              onPress={() => router.push('/add-expense')}
            >
              <View className="bg-primary/10 w-10 h-10 rounded-full items-center justify-center mb-3">
                <Plus className="text-primary" size={20} />
              </View>
              <Text className="text-foreground font-semibold">Add Expense</Text>
              <Text className="text-muted-foreground text-xs mt-1">Split a bill</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              className="flex-1 bg-card rounded-xl p-4 border border-border"
              onPress={() => router.push('/create-group')}
            >
              <View className="bg-primary/10 w-10 h-10 rounded-full items-center justify-center mb-3">
                <Users className="text-primary" size={20} />
              </View>
              <Text className="text-foreground font-semibold">New Group</Text>
              <Text className="text-muted-foreground text-xs mt-1">Create group</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View className="px-6 mb-6">
          <Text className="text-lg font-bold text-foreground mb-4">Latest Activities</Text>
          {isLoading && expenses.length === 0 ? (
             <ActivityIndicator size="small" color="#0d9488" />
          ) : expenses.length === 0 ? (
            <View className="bg-muted p-8 rounded-2xl items-center">
              <Text className="text-muted-foreground text-center">No activity yet. Create a group to start splitting!</Text>
            </View>
          ) : (
            <View className="gap-3">
               {expenses.map((expense) => (
                 <View key={expense.id} className="bg-card flex-row items-center justify-between p-4 rounded-2xl border border-border">
                   <View className="flex-row items-center gap-3">
                     <View className="bg-primary/10 p-2 rounded-full">
                       <Calendar size={16} className="text-primary" />
                     </View>
                     <View>
                       <Text className="text-foreground font-bold">{expense.description}</Text>
                       <Text className="text-muted-foreground text-xs">{expense.groupName || 'No group'}</Text>
                     </View>
                   </View>
                   <Text className={`font-bold ${expense.paidBy?._id === user?.id ? 'text-primary' : 'text-destructive'}`}>
                     ₹{expense.amount.toFixed(2)}
                   </Text>
                 </View>
               ))}
            </View>
          )}
        </View>
      </ScrollView>

      <View className="absolute bottom-24 right-6">
        <TouchableOpacity 
          className="bg-primary w-16 h-16 rounded-full items-center justify-center shadow-lg shadow-primary/40"
          onPress={() => router.push('/add-expense')}
        >
          <Plus color="white" size={28} />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}