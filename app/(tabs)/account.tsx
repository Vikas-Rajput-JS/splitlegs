import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ThemeToggle } from '@/components/ThemeToggle';
import {
  User,
  CreditCard,
  Bell,
  Shield,
  HelpCircle,
  FileText,
  LogOut,
  ChevronRight,
  Mail,
  Edit,
  Settings,
} from 'lucide-react-native';
import { useSplitStore } from '@/lib/store';
import { useFocusEffect } from 'expo-router';

type MenuItem = {
  id: string;
  icon: any;
  label: string;
  value?: string;
  action: () => void;
};

type MenuSection = {
  title: string;
  items: MenuItem[];
};

export default function AccountScreen() {
  const { user, groups, expenses, logout, fetchGroups, fetchAllExpenses } = useSplitStore();

  useFocusEffect(
    React.useCallback(() => {
      fetchGroups();
      fetchAllExpenses();
    }, [])
  );

  const menuSections: MenuSection[] = [
    {
      title: 'Account Information',
      items: [
        {
          id: 'email',
          icon: Mail,
          label: 'Email',
          value: user?.email || '',
          action: () => console.log('Edit email'),
        },
        {
          id: 'name',
          icon: User,
          label: 'Name',
          value: user?.name || '',
          action: () => console.log('Edit name'),
        },
      ],
    },
    {
      title: 'Payment & Security',
      items: [
        {
          id: 'payment-methods',
          icon: CreditCard,
          label: 'Payment Methods',
          value: '0 cards',
          action: () => console.log('Payment methods'),
        },
        {
          id: 'security',
          icon: Shield,
          label: 'Security & Privacy',
          action: () => console.log('Security'),
        },
      ],
    },
    {
      title: 'Preferences',
      items: [
        {
          id: 'notifications',
          icon: Bell,
          label: 'Notifications',
          action: () => console.log('Notifications'),
        },
        {
          id: 'settings',
          icon: Settings,
          label: 'App Settings',
          action: () => console.log('Settings'),
        },
      ],
    },
    {
      title: 'Support',
      items: [
        {
          id: 'help',
          icon: HelpCircle,
          label: 'Help Center',
          action: () => console.log('Help'),
        },
        {
          id: 'terms',
          icon: FileText,
          label: 'Terms & Privacy',
          action: () => console.log('Terms'),
        },
      ],
    },
  ];

  return (
    <SafeAreaView className="flex-1 bg-background">
      <ScrollView contentContainerStyle={{ paddingBottom: 128 }}>
        {/* Header */}
        <View className="flex-row items-center justify-between px-6 py-4">
          <Text className="text-2xl font-bold text-foreground">Account</Text>
          <ThemeToggle />
        </View>

        {/* Profile Card */}
        <View className="px-6 mb-6">
          <View className="bg-card rounded-2xl p-6 border border-border">
            <View className="items-center">
              {/* Avatar */}
              <View className="relative mb-4">
                <Image
                  source={{ uri: user?.avatar || 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=900&auto=format&fit=crop&q=60' }}
                  className="w-24 h-24 rounded-full"
                />
                <TouchableOpacity 
                  className="absolute bottom-0 right-0 bg-primary rounded-full p-2"
                  onPress={() => console.log('Change avatar')}
                >
                  <Edit size={16} color="white" />
                </TouchableOpacity>
              </View>

              {/* User Info */}
              <Text className="text-2xl font-bold text-foreground mb-1">
                {user?.name}
              </Text>
              <Text className="text-muted-foreground text-sm mb-4">
                Active Member
              </Text>

              {/* Stats */}
              <View className="flex-row gap-8 mt-2">
                <View className="items-center">
                  <Text className="text-2xl font-bold text-foreground">{groups.length}</Text>
                  <Text className="text-xs text-muted-foreground">Groups</Text>
                </View>
                <View className="items-center">
                  <Text className="text-2xl font-bold text-foreground">{expenses.length}</Text>
                  <Text className="text-xs text-muted-foreground">Expenses</Text>
                </View>
                <View className="items-center" style={{ opacity: 0.5 }}>
                  <Text className="text-2xl font-bold text-foreground">0</Text>
                  <Text className="text-xs text-muted-foreground">Friends</Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* Menu Sections */}
        {menuSections.map((section, index) => (
          <View key={section.title} className="mb-6">
            <Text className="text-sm font-semibold text-muted-foreground px-6 mb-3">
              {section.title}
            </Text>
            <View className="px-6 gap-2">
              {section.items.map((item) => {
                const IconComponent = item.icon;
                return (
                  <TouchableOpacity
                    key={item.id}
                    onPress={item.action}
                    className="bg-card rounded-xl border border-border"
                  >
                    <View className="flex-row items-center justify-between p-4">
                      <View className="flex-row items-center gap-3 flex-1">
                        <View className="bg-muted rounded-full p-2">
                          <IconComponent className="text-foreground" size={20} />
                        </View>
                        <View className="flex-1">
                          <Text className="text-foreground font-medium">
                            {item.label}
                          </Text>
                          {item.value && (
                            <Text className="text-muted-foreground text-sm mt-0.5">
                              {item.value}
                            </Text>
                          )}
                        </View>
                      </View>
                      <ChevronRight className="text-muted-foreground" size={20} />
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        ))}

        {/* Logout Button */}
        <View className="px-6 mt-2">
          <TouchableOpacity
            onPress={() => logout()}
            className="bg-destructive/10 rounded-xl border border-destructive/20"
          >
            <View className="flex-row items-center justify-center gap-2 p-4">
              <LogOut className="text-destructive" size={20} />
              <Text className="text-destructive font-semibold">Log Out</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* App Version */}
        <View className="items-center mt-8 mb-4">
          <Text className="text-muted-foreground text-xs">
            SplitEase v1.0.0
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}