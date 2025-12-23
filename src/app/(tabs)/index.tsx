import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  Pressable,
  TextInput,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Plus, Search, BookOpen, SlidersHorizontal } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { useComicStore } from '@/lib/comic-store';
import type { Comic } from '@/lib/types';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function ComicCard({ comic, index, onPress }: { comic: Comic; index: number; onPress: () => void }) {
  const hasImage = comic.coverImage && comic.coverImage.length > 0;

  return (
    <AnimatedPressable
      entering={FadeInDown.delay(index * 50).springify()}
      onPress={onPress}
      className="flex-1 m-2 active:scale-95"
      style={{ maxWidth: '47%' }}
    >
      <View className="bg-zinc-800 rounded-2xl overflow-hidden">
        {/* Cover Image */}
        <View className="aspect-[2/3] bg-zinc-700">
          {hasImage ? (
            <Image
              source={{ uri: comic.coverImage }}
              className="w-full h-full"
              resizeMode="cover"
            />
          ) : (
            <View className="flex-1 items-center justify-center">
              <BookOpen size={48} color="#52525b" />
            </View>
          )}
        </View>

        {/* Info */}
        <View className="p-3">
          <Text
            className="text-white font-semibold text-sm"
            numberOfLines={2}
          >
            {comic.title}
          </Text>
          <Text className="text-orange-500 text-xs mt-1">
            #{comic.issueNumber}
          </Text>
        </View>
      </View>
    </AnimatedPressable>
  );
}

function EmptyState({ onScan }: { onScan: () => void }) {
  return (
    <View className="flex-1 items-center justify-center px-8 pt-20">
      <Animated.View entering={FadeInUp.springify()}>
        <View className="w-32 h-32 rounded-full bg-zinc-800 items-center justify-center mb-6">
          <BookOpen size={64} color="#f97316" />
        </View>
      </Animated.View>

      <Text className="text-white text-2xl font-bold text-center">
        Your Collection is Empty
      </Text>
      <Text className="text-zinc-400 text-center mt-2 mb-8">
        Start building your comic inventory by scanning barcodes or adding comics manually
      </Text>

      <Pressable
        onPress={onScan}
        className="bg-orange-500 px-8 py-4 rounded-full flex-row items-center active:opacity-80"
      >
        <Plus size={20} color="white" />
        <Text className="text-white font-semibold ml-2">Add Your First Comic</Text>
      </Pressable>
    </View>
  );
}

export default function CollectionScreen() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const comics = useComicStore((s) => s.comics);

  const filteredComics = searchQuery.trim()
    ? comics.filter(
        (c) =>
          c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          c.issueNumber.includes(searchQuery)
      )
    : comics;

  const handleScan = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push('/scanner');
  };

  const handleComicPress = (comic: Comic) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push({ pathname: '/comic/[id]', params: { id: comic.id } });
  };

  const onRefresh = () => {
    setRefreshing(true);
    // Just a visual feedback, data is already local
    setTimeout(() => setRefreshing(false), 500);
  };

  return (
    <View className="flex-1 bg-zinc-900">
      <LinearGradient
        colors={['#18181b', '#09090b']}
        style={{ flex: 1 }}
      >
        <SafeAreaView className="flex-1" edges={['top']}>
          {/* Header */}
          <View className="px-6 pt-4 pb-2">
            <View className="flex-row items-center justify-between mb-4">
              <View>
                <Text className="text-zinc-400 text-sm">My Collection</Text>
                <Text className="text-white text-3xl font-bold">Comics</Text>
              </View>
              <View className="flex-row items-center">
                <Text className="text-zinc-500 text-sm mr-4">
                  {comics.length} {comics.length === 1 ? 'issue' : 'issues'}
                </Text>
                <Pressable
                  onPress={handleScan}
                  className="w-12 h-12 rounded-full bg-orange-500 items-center justify-center active:opacity-80"
                >
                  <Plus size={24} color="white" />
                </Pressable>
              </View>
            </View>

            {/* Search Bar */}
            {comics.length > 0 && (
              <View className="bg-zinc-800 rounded-2xl px-4 py-3 flex-row items-center">
                <Search size={20} color="#71717a" />
                <TextInput
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  placeholder="Search your collection..."
                  placeholderTextColor="#71717a"
                  className="flex-1 ml-3 text-white text-base"
                />
                {searchQuery.length > 0 && (
                  <Pressable onPress={() => setSearchQuery('')}>
                    <Text className="text-orange-500">Clear</Text>
                  </Pressable>
                )}
              </View>
            )}
          </View>

          {/* Content */}
          {comics.length === 0 ? (
            <EmptyState onScan={handleScan} />
          ) : (
            <FlatList
              data={filteredComics}
              keyExtractor={(item) => item.id}
              numColumns={2}
              contentContainerStyle={{ padding: 12, paddingBottom: 100 }}
              showsVerticalScrollIndicator={false}
              refreshControl={
                <RefreshControl
                  refreshing={refreshing}
                  onRefresh={onRefresh}
                  tintColor="#f97316"
                />
              }
              renderItem={({ item, index }) => (
                <ComicCard
                  comic={item}
                  index={index}
                  onPress={() => handleComicPress(item)}
                />
              )}
              ListEmptyComponent={
                searchQuery ? (
                  <View className="items-center pt-20">
                    <Text className="text-zinc-400 text-center">
                      No comics match "{searchQuery}"
                    </Text>
                  </View>
                ) : null
              }
            />
          )}
        </SafeAreaView>
      </LinearGradient>
    </View>
  );
}
