// app/(auth)/register.tsx
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { useRouter, Link } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { UserPlus, Mail, Lock, User, ArrowRight } from 'lucide-react-native';
import { useSplitStore } from '@/lib/store';
import api from '@/lib/api';

export default function RegisterScreen() {
  const router = useRouter();
  const setAuth = useSplitStore((state) => state.setAuth);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!name || !email || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      const response = await api.post('/auth/register', { name, email, password });
      const { token, ...user } = response.data;
      const formattedUser = {
        id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar
      };
      await setAuth(formattedUser, token);
      router.replace('/(tabs)');
    } catch (err: any) {
      Alert.alert('Registration Failed', err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1 px-8 justify-center"
      >
        <View className="items-center mb-12">
          <View className="bg-primary w-20 h-20 rounded-3xl items-center justify-center mb-6 shadow-xl shadow-primary/20">
            <UserPlus color="white" size={40} />
          </View>
          <Text className="text-3xl font-bold text-foreground">Create Account</Text>
          <Text className="text-muted-foreground mt-2">Join SplitLegs to split bills easily</Text>
        </View>

        <View className="gap-4">
          <View className="relative">
            <View className="absolute left-4 top-4 z-10">
              <User className="text-muted-foreground" size={20} />
            </View>
            <TextInput
              placeholder="Full Name"
              placeholderTextColor="#78716c"
              className="bg-card text-foreground px-12 py-4 rounded-2xl border border-border"
              value={name}
              onChangeText={setName}
            />
          </View>

          <View className="relative">
            <View className="absolute left-4 top-4 z-10">
              <Mail className="text-muted-foreground" size={20} />
            </View>
            <TextInput
              placeholder="Email Address"
              placeholderTextColor="#78716c"
              className="bg-card text-foreground px-12 py-4 rounded-2xl border border-border"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
            />
          </View>

          <View className="relative">
            <View className="absolute left-4 top-4 z-10">
              <Lock className="text-muted-foreground" size={20} />
            </View>
            <TextInput
              placeholder="Password"
              placeholderTextColor="#78716c"
              className="bg-card text-foreground px-12 py-4 rounded-2xl border border-border"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />
          </View>

          <TouchableOpacity 
            className="bg-primary py-4 rounded-2xl flex-row items-center justify-center mt-4 shadow-lg shadow-primary/20"
            onPress={handleRegister}
            disabled={loading}
          >
            <Text className="text-white font-bold text-lg mr-2">
              {loading ? 'Creating Account...' : 'Sign Up'}
            </Text>
            {!loading && <ArrowRight color="white" size={20} />}
          </TouchableOpacity>
        </View>

        <View className="flex-row justify-center mt-10">
          <Text className="text-muted-foreground">Already have an account? </Text>
          <Link href="/(auth)/login" asChild>
            <TouchableOpacity>
              <Text className="text-primary font-bold">Login</Text>
            </TouchableOpacity>
          </Link>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
