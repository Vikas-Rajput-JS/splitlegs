// app/create-group.tsx
import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Image, ActivityIndicator, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { X, Camera, Check, Search } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import { useSplitStore } from '@/lib/store';
import api, { uploadImage } from '@/lib/api';

export default function CreateGroupScreen() {
  const router = useRouter();
  const { addGroup, user: currentUser } = useSplitStore();
  const [name, setName] = useState('');
  const [image, setImage] = useState('https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&auto=format&fit=crop&q=60');
  const [search, setSearch] = useState('');
  const [users, setUsers] = useState<any[]>([]);
  const [selectedMembers, setSelectedMembers] = useState<string[]>(currentUser ? [currentUser.id] : []);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    const fetchUsers = async () => {
      setLoading(true);
      try {
        const response = await api.get(`/users?search=${search}`);
        setUsers(response.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    const timeoutId = setTimeout(fetchUsers, 500);
    return () => clearTimeout(timeoutId);
  }, [search]);

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.8,
    });

    if (!result.canceled) {
      setUploading(true);
      try {
        const path = await uploadImage(result.assets[0].uri);
        const apiUrl = api.defaults.baseURL || '';
        const baseUrl = apiUrl.replace('/api', '');
        setImage(`${baseUrl}${path}`);
      } catch (err) {
        Alert.alert('Upload Failed', 'Could not upload image');
      } finally {
        setUploading(false);
      }
    }
  };

  const toggleMember = (userId: string) => {
    if (currentUser && userId === currentUser.id) return;
    if (selectedMembers.includes(userId)) {
      setSelectedMembers(selectedMembers.filter(id => id !== userId));
    } else {
      setSelectedMembers([...selectedMembers, userId]);
    }
  };

  const handleCreate = async () => {
    if (!name.trim()) return;
    setLoading(true);
    await addGroup(name, image, selectedMembers);
    setLoading(false);
    router.back();
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="flex-row items-center justify-between px-6 py-4 border-b border-border">
        <TouchableOpacity onPress={() => router.back()}>
          <X size={24} className="text-foreground" />
        </TouchableOpacity>
        <Text className="text-foreground text-xl font-bold">Create Group</Text>
        <TouchableOpacity onPress={handleCreate} disabled={loading}>
          {loading ? (
            <ActivityIndicator size="small" color="#0d9488" />
          ) : (
            <Text className={`font-bold text-lg ${name.trim() ? 'text-primary' : 'text-muted-foreground'}`}>
              Done
            </Text>
          )}
        </TouchableOpacity>
      </View>

      <ScrollView className="flex-1 p-6">
        <View className="items-center mb-8">
          <TouchableOpacity 
            className="w-full h-40 bg-muted rounded-2xl items-center justify-center border border-dashed border-border mb-4 overflow-hidden"
            onPress={pickImage}
            disabled={uploading}
          >
            {uploading ? (
              <ActivityIndicator color="#0d9488" />
            ) : image ? (
              <Image source={{ uri: image }} className="w-full h-full" resizeMode="cover" />
            ) : (
              <View className="items-center">
                <Camera size={32} className="text-muted-foreground mb-2" />
                <Text className="text-muted-foreground">Tap to upload group cover</Text>
              </View>
            )}
          </TouchableOpacity>
          <TextInput
            placeholder="Group Name"
            placeholderTextColor="#a8a29e"
            className="text-foreground text-2xl font-semibold text-center w-full"
            value={name}
            onChangeText={setName}
            autoFocus
          />
        </View>

        <View className="mb-4">
          <Text className="text-muted-foreground mb-2 font-medium uppercase text-xs tracking-widest">
            Search Friends
          </Text>
          <View className="relative">
            <View className="absolute left-3 top-3 z-10">
              <Search size={18} className="text-muted-foreground" />
            </View>
            <TextInput
              placeholder="Name or email..."
              placeholderTextColor="#78716c"
              className="bg-card text-foreground pl-10 pr-4 py-3 rounded-xl border border-border"
              value={search}
              onChangeText={setSearch}
            />
          </View>
        </View>

        <View className="bg-card rounded-2xl border border-border overflow-hidden mb-12">
          {users.map((user) => (
            <TouchableOpacity
              key={user._id}
              className="p-4 flex-row items-center justify-between border-b border-border"
              onPress={() => toggleMember(user._id)}
            >
              <View className="flex-row items-center gap-3">
                <Image source={{ uri: user.avatar }} className="w-10 h-10 rounded-full" />
                <View>
                  <Text className="text-foreground text-lg font-medium">{user.name}</Text>
                  <Text className="text-muted-foreground text-xs">{user.email}</Text>
                </View>
              </View>
              <View className={`w-6 h-6 rounded-full border items-center justify-center ${selectedMembers.includes(user._id) ? 'bg-primary border-primary' : 'border-border'}`}>
                {selectedMembers.includes(user._id) && <Check size={14} color="white" />}
              </View>
            </TouchableOpacity>
          ))}
          {users.length === 0 && !loading && (
            <View className="p-8 items-center">
              <Text className="text-muted-foreground">Search for users to add them</Text>
            </View>
          )}
          {loading && <ActivityIndicator color="#0d9488" className="my-4" />}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
