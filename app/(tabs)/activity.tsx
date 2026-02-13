import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ThemeToggle } from '@/components/ThemeToggle';
import { 
  ArrowDownCircle, 
  ArrowUpCircle, 
  CheckCircle, 
  Filter,
  Calendar,
  Users
} from 'lucide-react-native';
import { useFocusEffect } from 'expo-router';
import { useSplitStore } from '@/lib/store';

type ActivityType = 'expense' | 'payment' | 'settlement';

type Activity = {
  id: string;
  type: ActivityType;
  title: string;
  amount: number;
  date: string;
  group: string;
  paidBy: string;
  participants: string[];
  yourShare?: number;
  status: 'pending' | 'settled';
  description?: string;
};

const ActivityScreen = () => {
  const { expenses, user, fetchAllExpenses } = useSplitStore();
  const [filter, setFilter] = useState<'all' | ActivityType>('all');

  useFocusEffect(
    React.useCallback(() => {
      fetchAllExpenses();
    }, [])
  );

  const activities = (expenses || []).map(exp => ({
    id: exp.id,
    type: 'expense' as ActivityType,
    title: exp.description,
    amount: exp.amount,
    date: exp.date,
    group: exp.groupName || 'No Group',
    paidBy: exp.paidBy?.name || 'Someone',
    participants: exp.participants?.map(p => p.user?.name || 'Someone') || [],
    yourShare: exp.participants?.find(p => (p.user?._id || p.user) === user?.id)?.amount || 0,
    status: exp.isPaid ? 'settled' : 'pending' as 'pending' | 'settled',
    description: exp.category
  }));

  const filteredActivities = filter === 'all' 
    ? activities 
    : activities.filter(a => a.type === filter);

  const getActivityIcon = (type: ActivityType, status: string) => {
    if (status === 'settled') {
      return <CheckCircle className="text-teal-500" size={24} />;
    }
    
    switch (type) {
      case 'expense':
        return <Text className="text-primary text-xl font-bold">₹</Text>;
      case 'payment':
        return <ArrowUpCircle className="text-teal-500" size={24} />;
      case 'settlement':
        return <ArrowDownCircle className="text-emerald-500" size={24} />;
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
  };

  const getActivityDescription = (activity: Activity) => {
    const { type, paidBy, yourShare, amount } = activity;
    
    if (type === 'expense') {
      if (paidBy === 'You') {
        return `You paid ₹${amount.toFixed(2)}`;
      } else if (yourShare && yourShare > 0) {
        return `You owe ₹${yourShare.toFixed(2)}`;
      } else {
        return `${paidBy} owes you ₹${(amount / activity.participants.length).toFixed(2)}`;
      }
    } else if (type === 'payment') {
      return paidBy === 'You' ? 'You paid' : 'You received';
    } else {
      return 'Settled';
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      {/* Header */}
      <View className="px-6 py-4 flex-row items-center justify-between">
        <View>
          <Text className="text-2xl font-bold text-foreground">Activity</Text>
          <Text className="text-sm text-muted-foreground mt-1">
            {filteredActivities.length} {filter === 'all' ? 'transactions' : `${filter}s`}
          </Text>
        </View>
        <ThemeToggle />
      </View>

      {/* Filter Tabs */}
      <View className="px-6 mb-4">
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 8 }}
        >
          <TouchableOpacity
            onPress={() => setFilter('all')}
            className={`px-4 py-2 rounded-full ${
              filter === 'all' ? 'bg-primary' : 'bg-muted'
            }`}
          >
            <Text className={filter === 'all' ? 'text-primary-foreground font-medium' : 'text-muted-foreground'}>
              All
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setFilter('expense')}
            className={`px-4 py-2 rounded-full ${
              filter === 'expense' ? 'bg-primary' : 'bg-muted'
            }`}
          >
            <Text className={filter === 'expense' ? 'text-primary-foreground font-medium' : 'text-muted-foreground'}>
              Expenses
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setFilter('payment')}
            className={`px-4 py-2 rounded-full ${
              filter === 'payment' ? 'bg-primary' : 'bg-muted'
            }`}
          >
            <Text className={filter === 'payment' ? 'text-primary-foreground font-medium' : 'text-muted-foreground'}>
              Payments
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setFilter('settlement')}
            className={`px-4 py-2 rounded-full ${
              filter === 'settlement' ? 'bg-primary' : 'bg-muted'
            }`}
          >
            <Text className={filter === 'settlement' ? 'text-primary-foreground font-medium' : 'text-muted-foreground'}>
              Settlements
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </View>

      {/* Activity Feed */}
      <ScrollView contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 128, gap: 12 }}>
        {filteredActivities.map((activity) => (
          <TouchableOpacity key={activity.id}>
            <View className="bg-card rounded-xl p-4 border border-border">
              <View className="flex-row items-start gap-3">
                {/* Icon */}
                <View className="mt-1">
                  {getActivityIcon(activity.type, activity.status)}
                </View>

                {/* Content */}
                <View className="flex-1">
                  <Text className="text-base font-semibold text-foreground">
                    {activity.title}
                  </Text>
                  
                  <Text className="text-sm text-muted-foreground mt-1">
                    {getActivityDescription(activity)}
                  </Text>

                  {/* Meta Info */}
                  <View className="flex-row items-center gap-4 mt-2">
                    <View className="flex-row items-center gap-1">
                      <Calendar className="text-muted-foreground" size={14} />
                      <Text className="text-xs text-muted-foreground">
                        {formatDate(activity.date)}
                      </Text>
                    </View>

                    <View className="flex-row items-center gap-1">
                      <Users className="text-muted-foreground" size={14} />
                      <Text className="text-xs text-muted-foreground">
                        {activity.group}
                      </Text>
                    </View>
                  </View>

                  {/* Status Badge */}
                  {activity.status === 'settled' && (
                    <View className="mt-2">
                      <View className="self-start px-2 py-1 bg-teal-500/10 rounded-full">
                        <Text className="text-xs text-teal-600 dark:text-teal-400 font-medium">
                          Settled
                        </Text>
                      </View>
                    </View>
                  )}
                </View>

                {/* Amount */}
                <View className="items-end">
                  <Text className={`text-lg font-bold ${
                    activity.type === 'payment' && activity.paidBy === 'You'
                      ? 'text-rose-500'
                      : activity.type === 'settlement' || (activity.type === 'payment' && activity.paidBy !== 'You')
                      ? 'text-teal-500'
                      : activity.paidBy === 'You'
                      ? 'text-foreground'
                      : 'text-rose-500'
                  }`}>
                    {activity.type === 'payment' && activity.paidBy === 'You' ? '-' : 
                     activity.type === 'settlement' || (activity.type === 'payment' && activity.paidBy !== 'You') ? '+' : ''}
                    ₹{activity.type === 'expense' && activity.yourShare 
                      ? activity.yourShare.toFixed(2) 
                      : activity.amount.toFixed(2)}
                  </Text>
                  
                  {activity.type === 'expense' && activity.paidBy === 'You' && (
                    <Text className="text-xs text-muted-foreground mt-1">
                      of ₹{activity.amount.toFixed(2)}
                    </Text>
                  )}
                </View>
              </View>
            </View>
          </TouchableOpacity>
        ))}

        {filteredActivities.length === 0 && (
          <View className="items-center justify-center py-20">
            <Filter className="text-muted-foreground mb-4" size={48} />
            <Text className="text-xl font-bold text-foreground text-center">
              No {filter === 'all' ? 'activity' : `${filter}s`} found
            </Text>
            <Text className="text-muted-foreground text-center mt-2">
              Try changing your filter
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}