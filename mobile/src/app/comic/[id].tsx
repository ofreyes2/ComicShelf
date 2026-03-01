import React from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  Pressable,
  Alert,
  Dimensions,
} from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  Trash2,
  BookOpen,
  Calendar,
  Users,
  User,
  Barcode,
  Star,
  Edit3,
  Maximize2,
} from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { useComicStore } from '@/lib/comic-store';

const { width } = Dimensions.get('window');
const COVER_WIDTH = width * 0.6;
const COVER_HEIGHT = COVER_WIDTH * 1.5;

function InfoRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  if (!value || value.length === 0) return null;

  return (
    <View className="flex-row items-start py-3 border-b border-zinc-800">
      <View className="w-8">{icon}</View>
      <View className="flex-1 ml-2">
        <Text className="text-zinc-500 text-xs uppercase tracking-wide">
          {label}
        </Text>
        <Text className="text-white text-base mt-1">{value}</Text>
      </View>
    </View>
  );
}

export default function ComicDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const comics = useComicStore((s) => s.comics);
  const removeComic = useComicStore((s) => s.removeComic);
  const toggleFavorite = useComicStore((s) => s.toggleFavorite);

  const comic = comics.find((c) => c.id === id);

  if (!comic) {
    return (
      <View className="flex-1 bg-zinc-900 items-center justify-center">
        <Text className="text-white text-lg">Comic not found</Text>
        <Pressable
          onPress={() => router.back()}
          className="mt-4 bg-orange-500 px-6 py-3 rounded-full"
        >
          <Text className="text-white font-semibold">Go Back</Text>
        </Pressable>
      </View>
    );
  }

  const hasImage = comic.coverImage && comic.coverImage.length > 0;
  const isFavorite = comic.isFavorite ?? false;

  const handleDelete = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    Alert.alert(
      'Remove from Collection',
      `Are you sure you want to remove "${comic.title} #${comic.issueNumber}" from your collection?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => {
            removeComic(comic.id);
            router.back();
          },
        },
      ]
    );
  };

  const handleToggleFavorite = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    toggleFavorite(comic.id);
  };

  const handleCoverPress = () => {
    if (hasImage) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      router.push({ pathname: '/cover/[id]', params: { id: comic.id } });
    }
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '';
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <View className="flex-1 bg-zinc-900">
        <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
          {/* Hero Section */}
          <View className="relative">
            {/* Background Blur Effect */}
            {hasImage && (
              <View className="absolute inset-0 h-96">
                <Image
                  source={{ uri: comic.coverImage }}
                  style={{ width: '100%', height: '100%' }}
                  blurRadius={30}
                  resizeMode="cover"
                />
                <LinearGradient
                  colors={['transparent', '#18181b']}
                  style={{
                    position: 'absolute',
                    bottom: 0,
                    left: 0,
                    right: 0,
                    height: 200,
                  }}
                />
              </View>
            )}

            <SafeAreaView edges={['top']}>
              {/* Header */}
              <View className="flex-row items-center justify-between px-4 py-2">
                <Pressable
                  onPress={() => router.back()}
                  className="w-10 h-10 rounded-full bg-black/30 items-center justify-center active:opacity-80"
                >
                  <ArrowLeft size={24} color="white" />
                </Pressable>
                <View className="flex-row">
                  <Pressable
                    onPress={handleToggleFavorite}
                    className="w-10 h-10 rounded-full bg-black/30 items-center justify-center active:opacity-80 mr-2"
                  >
                    <Star
                      size={20}
                      color={isFavorite ? '#f59e0b' : 'white'}
                      fill={isFavorite ? '#f59e0b' : 'transparent'}
                    />
                  </Pressable>
                  <Pressable
                    onPress={handleDelete}
                    className="w-10 h-10 rounded-full bg-black/30 items-center justify-center active:opacity-80"
                  >
                    <Trash2 size={20} color="#ef4444" />
                  </Pressable>
                </View>
              </View>

              {/* Cover Image */}
              <Animated.View
                entering={FadeIn.duration(300)}
                className="items-center pt-4 pb-8"
              >
                <Pressable onPress={handleCoverPress} className="active:opacity-90">
                  <View
                    className="rounded-xl overflow-hidden shadow-2xl"
                    style={{
                      width: COVER_WIDTH,
                      height: COVER_HEIGHT,
                      shadowColor: '#000',
                      shadowOffset: { width: 0, height: 10 },
                      shadowOpacity: 0.5,
                      shadowRadius: 20,
                      elevation: 10,
                    }}
                  >
                    {hasImage ? (
                      <>
                        <Image
                          source={{ uri: comic.coverImage }}
                          style={{ width: '100%', height: '100%' }}
                          resizeMode="cover"
                        />
                        {/* Fullscreen hint */}
                        <View
                          style={{
                            position: 'absolute',
                            bottom: 8,
                            right: 8,
                            backgroundColor: 'rgba(0,0,0,0.5)',
                            borderRadius: 8,
                            padding: 6,
                          }}
                        >
                          <Maximize2 size={16} color="white" />
                        </View>
                      </>
                    ) : (
                      <View className="flex-1 bg-zinc-800 items-center justify-center">
                        <BookOpen size={64} color="#52525b" />
                        <Text className="text-zinc-500 mt-2">No Cover</Text>
                      </View>
                    )}
                  </View>
                </Pressable>
              </Animated.View>
            </SafeAreaView>
          </View>

          {/* Content */}
          <Animated.View
            entering={FadeInDown.delay(100).springify()}
            className="px-6 pb-12"
          >
            {/* Title */}
            <View className="items-center mb-6">
              <View className="flex-row items-center mb-2">
                {isFavorite && (
                  <Star size={20} color="#f59e0b" fill="#f59e0b" className="mr-2" />
                )}
                <Text className="text-white text-2xl font-bold text-center">
                  {comic.title}
                </Text>
              </View>
              <View className="bg-orange-500/20 px-4 py-1 rounded-full mt-2">
                <Text className="text-orange-500 font-semibold">
                  Issue #{comic.issueNumber}
                </Text>
              </View>
            </View>

            {/* Synopsis */}
            {comic.synopsis && comic.synopsis.length > 0 && (
              <View className="bg-zinc-800/50 rounded-2xl p-4 mb-6">
                <Text className="text-zinc-400 text-xs uppercase tracking-wide mb-2">
                  Synopsis
                </Text>
                <Text className="text-zinc-300 text-base leading-6">
                  {comic.synopsis.length > 500
                    ? `${comic.synopsis.substring(0, 500)}...`
                    : comic.synopsis}
                </Text>
              </View>
            )}

            {/* Details */}
            <View className="bg-zinc-800/50 rounded-2xl p-4">
              <Text className="text-zinc-400 text-xs uppercase tracking-wide mb-2">
                Details
              </Text>

              <InfoRow
                icon={<Calendar size={18} color="#71717a" />}
                label="Release Date"
                value={formatDate(comic.releaseDate)}
              />

              <InfoRow
                icon={<Barcode size={18} color="#71717a" />}
                label="Barcode"
                value={comic.barcode}
              />

              {comic.creators.writers.length > 0 && (
                <InfoRow
                  icon={<Edit3 size={18} color="#71717a" />}
                  label="Writers"
                  value={comic.creators.writers.join(', ')}
                />
              )}

              {comic.creators.artists.length > 0 && (
                <InfoRow
                  icon={<User size={18} color="#71717a" />}
                  label="Artists"
                  value={comic.creators.artists.join(', ')}
                />
              )}

              {comic.characters.length > 0 && (
                <InfoRow
                  icon={<Users size={18} color="#71717a" />}
                  label="Characters"
                  value={comic.characters.slice(0, 5).join(', ')}
                />
              )}

              <View className="flex-row items-start py-3">
                <View className="w-8">
                  <Calendar size={18} color="#71717a" />
                </View>
                <View className="flex-1 ml-2">
                  <Text className="text-zinc-500 text-xs uppercase tracking-wide">
                    Added to Collection
                  </Text>
                  <Text className="text-white text-base mt-1">
                    {formatDate(comic.addedAt)}
                  </Text>
                </View>
              </View>
            </View>
          </Animated.View>
        </ScrollView>
      </View>
    </>
  );
}
