import React from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  Pressable,
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Star, BookOpen } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { useComicStore } from '@/lib/comic-store';
import type { Comic } from '@/lib/types';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function FavoriteCard({ comic, index, onPress }: { comic: Comic; index: number; onPress: () => void }) {
  const hasImage = comic.coverImage && comic.coverImage.length > 0;

  return (
    <AnimatedPressable
      entering={FadeInDown.delay(index * 50).springify()}
      onPress={onPress}
      className="flex-1 m-2 active:scale-95"
      style={{ maxWidth: '47%' }}
    >
      <View className="bg-zinc-800 rounded-2xl overflow-hidden border-2 border-amber-500/30">
        {/* Cover Image */}
        <View className="aspect-[2/3] bg-zinc-700 relative">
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
          {/* Star badge */}
          <View className="absolute top-2 right-2 bg-amber-500 rounded-full p-1.5">
            <Star size={14} color="white" fill="white" />
          </View>
        </View>

        {/* Info */}
        <View className="p-3">
          <Text
            className="text-white font-semibold text-sm"
            numberOfLines={2}
          >
            {comic.title}
          </Text>
          <Text className="text-amber-500 text-xs mt-1">
            #{comic.issueNumber}
          </Text>
        </View>
      </View>
    </AnimatedPressable>
  );
}

function EmptyState() {
  return (
    <View className="flex-1 items-center justify-center px-8 pt-20">
      <Animated.View entering={FadeInUp.springify()}>
        <View className="w-32 h-32 rounded-full bg-zinc-800 items-center justify-center mb-6">
          <Star size={64} color="#f59e0b" />
        </View>
      </Animated.View>

      <Text className="text-white text-2xl font-bold text-center">
        No Favorites Yet
      </Text>
      <Text className="text-zinc-400 text-center mt-2">
        Star your favorite comics to see them here
      </Text>
    </View>
  );
}

export default function FavoritesScreen() {
  const router = useRouter();
  const comics = useComicStore((s) => s.comics);

  const favorites = comics.filter((c) => c.isFavorite);

  const handleComicPress = (comic: Comic) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push({ pathname: '/comic/[id]', params: { id: comic.id } });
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
                <Text className="text-zinc-400 text-sm">Special Collection</Text>
                <View className="flex-row items-center">
                  <Star size={24} color="#f59e0b" fill="#f59e0b" />
                  <Text className="text-white text-3xl font-bold ml-2">Favorites</Text>
                </View>
              </View>
              <Text className="text-zinc-500 text-sm">
                {favorites.length} {favorites.length === 1 ? 'comic' : 'comics'}
              </Text>
            </View>
          </View>

          {/* Content */}
          {favorites.length === 0 ? (
            <EmptyState />
          ) : (
            <FlatList
              data={favorites}
              keyExtractor={(item) => item.id}
              numColumns={2}
              contentContainerStyle={{ padding: 12, paddingBottom: 100 }}
              showsVerticalScrollIndicator={false}
              renderItem={({ item, index }) => (
                <FavoriteCard
                  comic={item}
                  index={index}
                  onPress={() => handleComicPress(item)}
                />
              )}
            />
          )}
        </SafeAreaView>
      </LinearGradient>
    </View>
  );
}
