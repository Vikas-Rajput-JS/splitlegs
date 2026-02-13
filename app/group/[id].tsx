// app/group/[id].tsx
import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Image, Alert, ActivityIndicator, RefreshControl } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Plus, Receipt, Trash2, Calendar, User as UserIcon, CheckCircle } from 'lucide-react-native';
import { useSplitStore, Group } from '@/lib/store';
import { format } from 'date-fns';

import { useFocusEffect } from 'expo-router';

export default function GroupDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { fetchGroupById, fetchExpenses, expenses, deleteExpense, settleExpense, isLoading, user: currentUser } = useSplitStore();
  const [group, setGroup] = useState<Group | null>(null);

  const loadData = async () => {
    if (id) {
      const groupData = await fetchGroupById(id);
      setGroup(groupData);
      await fetchExpenses(id);
    }
  };

  useFocusEffect(
    React.useCallback(() => {
      loadData();
    }, [id])
  );

  const handleDeleteExpense = (expenseId: string, description: string) => {
    Alert.alert(
      'Delete Expense',
      `Are you sure you want to delete "${description}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive', 
          onPress: async () => {
            await deleteExpense(expenseId);
          } 
        },
      ]
    );
  };

  if (!group && isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <ActivityIndicator size="large" color="#0d9488" />
      </View>
    );
  }

  if (!group) {
    return (
      <SafeAreaView className="flex-1 bg-background p-6 items-center justify-center">
        <Text className="text-foreground text-lg mb-4">Group not found</Text>
        <TouchableOpacity onPress={() => router.back()} className="bg-primary px-6 py-3 rounded-xl">
          <Text className="text-white font-bold">Go Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="flex-row items-center justify-between px-6 py-4 border-b border-border">
        <TouchableOpacity onPress={() => router.back()}>
          <ArrowLeft size={24} className="text-foreground" />
        </TouchableOpacity>
        <Text className="text-foreground text-xl font-bold flex-1 text-center" numberOfLines={1}>
          {group.name}
        </Text>
        <TouchableOpacity onPress={() => router.push({ pathname: '/add-expense', params: { groupId: group.id } })}>
          <Plus size={24} className="text-primary" />
        </TouchableOpacity>
      </View>

      <ScrollView 
        className="flex-1"
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={loadData} colors={['#0d9488']} />}
      >
        <View className="p-6">
          <View className="mb-8 overflow-hidden rounded-3xl border border-border bg-card">
            <View className="relative">
              <Image source={{ uri: group.image }} className="w-full h-48" resizeMode="cover" />
              <LinearGradient
                colors={['transparent', 'rgba(0,0,0,0.8)']}
                style={{ position: 'absolute', inset: 0 }}
              />
              <View className="absolute bottom-0 left-0 right-0 p-6">
                <Text className="text-white text-3xl font-bold mb-1">{group.name}</Text>
                <View className="flex-row items-center gap-2">
                  <View className="bg-white/20 px-3 py-1 rounded-full">
                    <Text className="text-white text-xs font-semibold">{group.members.length} Members</Text>
                  </View>
                  <View className="bg-primary px-3 py-1 rounded-full">
                    <Text className="text-white text-xs font-semibold">{expenses.length} Expenses</Text>
                  </View>
                </View>
              </View>
            </View>
          </View>

          <View className="mb-6">
            <Text className="text-lg font-bold text-foreground mb-4">Expenses</Text>
            {expenses.length === 0 ? (
              <View className="bg-card p-10 rounded-2xl items-center border border-border">
                <Receipt size={40} className="text-muted-foreground mb-4" />
                <Text className="text-muted-foreground text-center">No expenses in this group yet.</Text>
                <TouchableOpacity 
                  className="mt-4 bg-primary/10 px-6 py-2 rounded-full"
                  onPress={() => router.push({ pathname: '/add-expense', params: { groupId: group.id } })}
                >
                  <Text className="text-primary font-bold">Add First Expense</Text>
                </TouchableOpacity>
              </View>
            ) : (
              expenses.map((expense) => (
                <View key={expense.id} className="bg-card mb-3 p-4 rounded-2xl border border-border flex-row items-center justify-between">
                  <View className="flex-row items-center justify-between">
                    <View className="flex-row items-center gap-3 flex-1 mr-4">
                      <View className={`p-3 rounded-2xl ${expense.isPaid ? 'bg-muted' : 'bg-primary/10'}`}>
                        <Receipt size={22} className={expense.isPaid ? 'text-muted-foreground' : 'text-primary'} />
                      </View>
                      <View className="flex-1">
                        <Text 
                          className={`font-bold text-lg ${expense.isPaid ? 'text-muted-foreground line-through' : 'text-foreground'}`}
                          numberOfLines={1}
                        >
                          {expense.description}
                        </Text>
                        <View className="flex-row items-center mt-0.5">
                          <Text className="text-muted-foreground text-xs">
                             {expense.paidBy?.name || 'Unknown'} • {format(new Date(expense.date), 'MMM d')}
                          </Text>
                        </View>
                      </View>
                    </View>

                    <View className="items-end min-w-[100px]">
                      <Text className={`font-bold text-xl mb-2 ${expense.isPaid ? 'text-muted-foreground line-through' : 'text-foreground'}`}>
                        ₹{expense.amount.toFixed(2)}
                      </Text>
                      <View className="flex-row items-center gap-2">
                        {expense.isPaid ? (
                           <View className="bg-teal-500/10 px-2 py-1 rounded-lg flex-row items-center gap-1">
                             <CheckCircle size={12} className="text-teal-500" />
                             <Text className="text-teal-500 text-[10px] font-bold uppercase tracking-tighter">Settled</Text>
                           </View>
                        ) : (
                          expense.paidBy?._id === currentUser?.id && (
                            <TouchableOpacity 
                              onPress={() => settleExpense(expense.id)}
                              className="bg-primary px-3 py-1.5 rounded-lg active:opacity-70 shadow-sm shadow-primary/20"
                            >
                              <Text className="text-white text-[10px] font-bold uppercase tracking-wider">Settle</Text>
                            </TouchableOpacity>
                          )
                        )}
                        {expense.paidBy?._id === currentUser?.id && (
                          <TouchableOpacity 
                            onPress={() => handleDeleteExpense(expense.id, expense.description)}
                            className="bg-destructive/10 p-2 rounded-lg"
                          >
                            <Trash2 size={16} className="text-destructive" />
                          </TouchableOpacity>
                        )}
                      </View>
                    </View>
                  </View>
                </View>
              ))
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
