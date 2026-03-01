import React from 'react';
import {
  View,
  Image,
  Pressable,
  Dimensions,
  StatusBar,
} from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { X } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { useComicStore } from '@/lib/comic-store';

const { width, height } = Dimensions.get('window');

export default function CoverViewerScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const comics = useComicStore((s) => s.comics);
  const comic = comics.find((c) => c.id === id);

  const handleClose = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.back();
  };

  if (!comic || !comic.coverImage) {
    router.back();
    return null;
  }

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar hidden />
      <View className="flex-1 bg-black">
        <Animated.View
          entering={FadeIn.duration(200)}
          className="flex-1 items-center justify-center"
        >
          <Image
            source={{ uri: comic.coverImage }}
            style={{ width, height }}
            resizeMode="contain"
          />
        </Animated.View>

        {/* Close button */}
        <Animated.View
          entering={FadeIn.delay(200)}
          exiting={FadeOut}
          style={{
            position: 'absolute',
            top: 60,
            right: 20,
          }}
        >
          <Pressable
            onPress={handleClose}
            className="w-12 h-12 rounded-full bg-black/40 items-center justify-center active:opacity-70"
          >
            <X size={28} color="white" />
          </Pressable>
        </Animated.View>
      </View>
    </>
  );
}
