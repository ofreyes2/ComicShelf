import React from 'react';
import { View, Text, Pressable, Alert, Linking, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Key,
  Trash2,
  ExternalLink,
  Info,
  Database,
  ChevronRight,
} from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useComicStore } from '@/lib/comic-store';

function SettingsItem({
  icon,
  title,
  subtitle,
  onPress,
  destructive = false,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  onPress: () => void;
  destructive?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      className="flex-row items-center py-4 px-4 active:bg-zinc-800/50"
    >
      <View
        className={`w-10 h-10 rounded-xl items-center justify-center ${
          destructive ? 'bg-red-500/20' : 'bg-orange-500/20'
        }`}
      >
        {icon}
      </View>
      <View className="flex-1 ml-4">
        <Text
          className={`text-base font-medium ${
            destructive ? 'text-red-500' : 'text-white'
          }`}
        >
          {title}
        </Text>
        {subtitle && (
          <Text className="text-zinc-500 text-sm mt-0.5">{subtitle}</Text>
        )}
      </View>
      <ChevronRight size={20} color="#52525b" />
    </Pressable>
  );
}

export default function SettingsScreen() {
  const comics = useComicStore((s) => s.comics);
  const clearAll = useComicStore((s) => s.clearAll);

  const handleClearCollection = () => {
    if (comics.length === 0) {
      Alert.alert('Collection Empty', 'There are no comics to clear.');
      return;
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    Alert.alert(
      'Clear Collection',
      `Are you sure you want to remove all ${comics.length} comics from your collection? This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: () => {
            clearAll();
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          },
        },
      ]
    );
  };

  const handleApiKeyInfo = () => {
    Alert.alert(
      'Comic Vine API Key',
      'To search for comics automatically, you need a free API key from Comic Vine.\n\nGo to the ENV tab in Vibecode to add your API key as EXPO_PUBLIC_COMIC_VINE_API_KEY.',
      [
        { text: 'OK' },
        {
          text: 'Get API Key',
          onPress: () => Linking.openURL('https://comicvine.gamespot.com/api/'),
        },
      ]
    );
  };

  return (
    <View className="flex-1 bg-zinc-900">
      <LinearGradient colors={['#18181b', '#09090b']} style={{ flex: 1 }}>
        <SafeAreaView className="flex-1" edges={['top']}>
          {/* Header */}
          <View className="px-6 pt-4 pb-6">
            <Text className="text-zinc-400 text-sm">App</Text>
            <Text className="text-white text-3xl font-bold">Settings</Text>
          </View>

          <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
            {/* API Section */}
            <View className="mb-6">
              <Text className="text-zinc-500 text-xs uppercase tracking-wide px-6 mb-2">
                API Configuration
              </Text>
              <View className="bg-zinc-800/50 mx-4 rounded-2xl overflow-hidden">
                <SettingsItem
                  icon={<Key size={20} color="#f97316" />}
                  title="Comic Vine API Key"
                  subtitle="Required for automatic comic lookup"
                  onPress={handleApiKeyInfo}
                />
              </View>
            </View>

            {/* Data Section */}
            <View className="mb-6">
              <Text className="text-zinc-500 text-xs uppercase tracking-wide px-6 mb-2">
                Data
              </Text>
              <View className="bg-zinc-800/50 mx-4 rounded-2xl overflow-hidden">
                <SettingsItem
                  icon={<Database size={20} color="#f97316" />}
                  title="Collection Stats"
                  subtitle={`${comics.length} comics stored locally`}
                  onPress={() =>
                    Alert.alert(
                      'Local Storage',
                      'Your comics are stored on your device. In a future update, you can sync to a cloud database.'
                    )
                  }
                />
                <View className="h-px bg-zinc-700/50 mx-4" />
                <SettingsItem
                  icon={<Trash2 size={20} color="#ef4444" />}
                  title="Clear Collection"
                  subtitle="Remove all comics"
                  onPress={handleClearCollection}
                  destructive
                />
              </View>
            </View>

            {/* About Section */}
            <View className="mb-6">
              <Text className="text-zinc-500 text-xs uppercase tracking-wide px-6 mb-2">
                About
              </Text>
              <View className="bg-zinc-800/50 mx-4 rounded-2xl overflow-hidden">
                <SettingsItem
                  icon={<Info size={20} color="#f97316" />}
                  title="About Comic Vine"
                  subtitle="Comic data powered by Comic Vine"
                  onPress={() =>
                    Linking.openURL('https://comicvine.gamespot.com/')
                  }
                />
                <View className="h-px bg-zinc-700/50 mx-4" />
                <SettingsItem
                  icon={<ExternalLink size={20} color="#f97316" />}
                  title="Get API Key"
                  subtitle="Sign up for free at comicvine.gamespot.com"
                  onPress={() =>
                    Linking.openURL('https://comicvine.gamespot.com/api/')
                  }
                />
              </View>
            </View>

            {/* Footer */}
            <View className="items-center py-8">
              <Text className="text-zinc-600 text-sm">Comic Collector</Text>
              <Text className="text-zinc-700 text-xs mt-1">Version 1.0.0</Text>
            </View>
          </ScrollView>
        </SafeAreaView>
      </LinearGradient>
    </View>
  );
}
