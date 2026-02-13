// app/add-expense.tsx
import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { X, Receipt, Tag, Users as UsersIcon } from 'lucide-react-native';
import { useSplitStore } from '@/lib/store';

const CATEGORIES = ['General', 'Food', 'Transport', 'Entertainment', 'Shopping', 'Others'];

export default function AddExpenseScreen() {
  const router = useRouter();
  const { groups, addExpense, fetchGroups, isLoading } = useSplitStore();
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [selectedGroup, setSelectedGroup] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('General');
  const { user: currentUser } = useSplitStore();
  const [paidBy, setPaidBy] = useState('');
  const [saving, setSaving] = useState(false);

  const selectedGroupData = groups.find(g => g.id === selectedGroup);
  const rawMembers = selectedGroupData?.members || [];
  
  // De-duplicate members for UI safety
  const members = rawMembers.filter((m, index, self) => 
    index === self.findIndex((t) => (t._id?.toString() || t.toString()) === (m._id?.toString() || m.toString()))
  );

  useEffect(() => {
    if (currentUser && !paidBy) {
      setPaidBy(currentUser.id);
    }
  }, [currentUser]);

  useEffect(() => {
    fetchGroups();
  }, []);

  useEffect(() => {
    if (groups.length > 0 && !selectedGroup) {
      setSelectedGroup(groups[0].id);
    }
  }, [groups]);

  const handleSave = async () => {
    if (!description || !amount || !selectedGroup) return;
    
    setSaving(true);
    await addExpense({
      description,
      amount: parseFloat(amount),
      groupId: selectedGroup,
      category: selectedCategory,
      paidBy: paidBy,
      splitType: 'all'
    });
    setSaving(false);
    router.back();
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="flex-row items-center justify-between px-6 py-4 border-b border-border">
        <TouchableOpacity onPress={() => router.back()}>
          <X size={24} className="text-foreground" />
        </TouchableOpacity>
        <Text className="text-foreground text-xl font-bold">Add Expense</Text>
        <TouchableOpacity onPress={handleSave} disabled={saving || !description || !amount}>
          {saving ? (
            <ActivityIndicator size="small" color="#0d9488" />
          ) : (
            <Text className={`font-bold text-lg ${(description && amount) ? 'text-primary' : 'text-muted-foreground'}`}>
              Save
            </Text>
          )}
        </TouchableOpacity>
      </View>

      <ScrollView className="flex-1 p-6">
        <View className="bg-card rounded-2xl p-6 border border-border mb-6">
          <View className="flex-row items-center gap-4 mb-6">
            <View className="bg-primary/10 p-3 rounded-full">
              <Receipt className="text-primary" size={24} />
            </View>
            <TextInput
              placeholder="What was it for?"
              placeholderTextColor="#78716c"
              className="flex-1 text-foreground text-xl font-medium"
              value={description}
              onChangeText={setDescription}
            />
          </View>

          <View className="flex-row items-center gap-4">
            <View className="bg-primary/10 p-3 rounded-full">
              <Text className="text-primary text-xl font-bold">₹</Text>
            </View>
            <TextInput
              placeholder="0.00"
              placeholderTextColor="#78716c"
              className="flex-1 text-foreground text-3xl font-bold"
              keyboardType="decimal-pad"
              value={amount}
              onChangeText={setAmount}
            />
          </View>
        </View>

        {parseFloat(amount) > 0 && selectedGroupData && (
          <View className="bg-primary/5 p-4 rounded-2xl mb-6 border border-primary/10">
            <View className="flex-row items-center justify-between">
              <Text className="text-muted-foreground font-medium">Split equally</Text>
              <Text className="text-primary font-bold">
                ₹{(parseFloat(amount) / members.length).toFixed(2)} / person
              </Text>
            </View>
            <Text className="text-xs text-muted-foreground mt-1">
              Divided between all {members.length} group members
            </Text>
          </View>
        )}

        <Text className="text-muted-foreground mb-4 font-medium uppercase text-xs tracking-widest">
          Group
        </Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-6">
          {groups.map((group) => (
            <TouchableOpacity
              key={group.id}
              className={`mr-3 px-4 py-3 rounded-xl border flex-row items-center gap-2 ${selectedGroup === group.id ? 'bg-primary border-primary' : 'bg-card border-border'}`}
              onPress={() => setSelectedGroup(group.id)}
            >
              <UsersIcon size={16} color={selectedGroup === group.id ? 'white' : '#78716c'} />
              <Text className={`font-medium ${selectedGroup === group.id ? 'text-white' : 'text-foreground'}`}>
                {group.name}
              </Text>
            </TouchableOpacity>
          ))}
          {groups.length === 0 && !isLoading && (
            <Text className="text-muted-foreground italic">No groups found. Create one first!</Text>
          )}
        </ScrollView>

        <Text className="text-muted-foreground mb-4 font-medium uppercase text-xs tracking-widest">
          Who Paid?
        </Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-6">
          {members.map((member: any) => (
            <TouchableOpacity
              key={member._id}
              className={`mr-3 px-4 py-3 rounded-xl border flex-row items-center gap-2 ${paidBy === member._id ? 'bg-primary border-primary' : 'bg-card border-border'}`}
              onPress={() => setPaidBy(member._id)}
            >
              <View className="w-6 h-6 rounded-full bg-primary/20 items-center justify-center">
                 <Text className="text-[10px] font-bold text-primary">
                   {(member.name || 'U').charAt(0).toUpperCase()}
                 </Text>
              </View>
              <Text className={`font-medium ${paidBy === member._id ? 'text-white' : 'text-foreground'}`}>
                {member._id === currentUser?.id ? 'You' : member.name}
              </Text>
            </TouchableOpacity>
          ))}
          {members.length === 0 && (
            <Text className="text-muted-foreground italic">Select a group to see members</Text>
          )}
        </ScrollView>

        <Text className="text-muted-foreground mb-4 font-medium uppercase text-xs tracking-widest">
          Category
        </Text>
        <View className="flex-row flex-wrap gap-3 mb-20">
          {CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat}
              className={`px-4 py-2 rounded-full border ${selectedCategory === cat ? 'bg-primary/20 border-primary' : 'bg-card border-border'}`}
              onPress={() => setSelectedCategory(cat)}
            >
              <Text className={`text-sm ${selectedCategory === cat ? 'text-primary font-bold' : 'text-muted-foreground'}`}>
                {cat}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
