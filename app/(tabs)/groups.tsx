// app/(tabs)/groups.tsx
import React, { useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Image, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Users, Plus, ChevronRight, Trash2, TrendingUp } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useSplitStore, Group } from '@/lib/store';

import { useFocusEffect } from 'expo-router';

export default function GroupsScreen() {
  const { groups, fetchGroups, deleteGroup, isLoading, error } = useSplitStore();
  const router = useRouter();

  useFocusEffect(
    React.useCallback(() => {
      fetchGroups();
    }, [])
  );

  const handleAddGroup = () => {
    router.push('/create-group');
  };

  const handleDeleteGroup = (id: string, name: string) => {
    Alert.alert(
      'Delete Group',
      `Are you sure you want to delete "${name}"? This will also delete all associated expenses.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive', 
          onPress: () => deleteGroup(id) 
        },
      ]
    );
  };

  const renderGroupCard = (group: Group) => {
    return (
      <TouchableOpacity 
        key={group.id} 
        activeOpacity={0.7}
        onPress={() => router.push(`/group/${group.id}`)}
      >
        <View className="bg-card rounded-3xl overflow-hidden mb-6 border border-border/50 shadow-sm shadow-black/5">
          <View className="relative">
            <Image 
              source={{ uri: group.image }}
              className="w-full h-40"
              resizeMode="cover"
            />
            <LinearGradient
              colors={['transparent', 'rgba(0,0,0,0.7)']}
              style={{ position: 'absolute', inset: 0 }}
            />
            
            <View className="absolute top-4 left-4">
               <View className="bg-primary px-3 py-1 rounded-full shadow-lg shadow-primary/30">
                 <Text className="text-white text-[10px] font-bold uppercase tracking-widest">Active Group</Text>
               </View>
            </View>

            <TouchableOpacity 
              className="absolute top-4 right-4 bg-black/30 p-2.5 rounded-2xl border border-white/20"
              onPress={() => handleDeleteGroup(group.id, group.name)}
            >
              <Trash2 size={16} color="white" />
            </TouchableOpacity>

            <View className="absolute bottom-0 left-0 right-0 p-5">
              <Text className="text-white text-2xl font-bold tracking-tight">{group.name}</Text>
              <View className="flex-row items-center mt-1.5 gap-3">
                <View className="flex-row items-center bg-white/20 px-2 py-0.5 rounded-lg border border-white/10">
                  <Users size={12} color="white" />
                  <Text className="text-white text-xs font-semibold ml-1.5">
                    {group.members.length} Members
                  </Text>
                </View>
                <View className="flex-row items-center bg-white/20 px-2 py-0.5 rounded-lg border border-white/10">
                  <TrendingUp size={12} color="white" />
                  <Text className="text-white text-xs font-semibold ml-1.5">
                    Live Balance
                  </Text>
                </View>
              </View>
            </View>
          </View>

          <View className="p-4 bg-card">
            <TouchableOpacity 
              className="flex-row items-center justify-between px-5 py-4 bg-primary/5 rounded-2xl border border-primary/10"
              onPress={() => router.push(`/group/${group.id}`)}
              activeOpacity={0.6}
            >
              <Text className="text-primary font-bold text-base">Explore Dashboard</Text>
              <View className="bg-primary p-1 rounded-full">
                <ChevronRight size={16} color="white" />
              </View>
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="flex-row items-center justify-between px-6 py-4 border-b border-border">
        <View>
          <Text className="text-3xl font-bold text-foreground">Groups</Text>
          <Text className="text-muted-foreground mt-1">
            {groups.length} total groups
          </Text>
        </View>
        <ThemeToggle />
      </View>

      <ScrollView 
        contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 20, paddingBottom: 128 }}
        showsVerticalScrollIndicator={false}
      >
        <TouchableOpacity activeOpacity={0.8} className="mb-8" onPress={handleAddGroup}>
          <LinearGradient
            colors={['#0d9488', '#0f766e']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            className="rounded-3xl p-6 shadow-lg shadow-primary/30"
          >
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center gap-4">
                <View className="bg-white/20 rounded-2xl p-3 border border-white/20">
                  <Plus size={28} color="white" />
                </View>
                <View>
                  <Text className="text-white font-bold text-xl tracking-tight">Create New Group</Text>
                  <Text className="text-teal-50/80 text-sm mt-0.5">Split bills effortlessly with friends</Text>
                </View>
              </View>
              <View className="bg-white/10 p-2 rounded-full">
                <ChevronRight size={20} color="white" />
              </View>
            </View>
          </LinearGradient>
        </TouchableOpacity>

        <View className="mb-6">
          <Text className="text-lg font-bold text-foreground mb-4">Your Groups</Text>
          {isLoading && groups.length === 0 ? (
            <ActivityIndicator size="large" color="#0d9488" className="mt-10" />
          ) : groups.length === 0 ? (
            <View className="items-center justify-center py-20">
              <Text className="text-muted-foreground">No groups yet. Create one!</Text>
            </View>
          ) : (
            groups.map(renderGroupCard)
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}