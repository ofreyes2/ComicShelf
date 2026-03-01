import React, { useState } from 'react';
import { View, Text, Pressable, TextInput, ActivityIndicator, Alert, Keyboard, Switch } from 'react-native';
import { CameraView, useCameraPermissions, BarcodeScanningResult } from 'expo-camera';
import { useRouter } from 'expo-router';
import { useMutation } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';
import { Scan, Keyboard as KeyboardIcon, X, Search, Flashlight, Repeat } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { searchComicByBarcode, createManualComic } from '@/lib/comic-api';
import { useComicStore } from '@/lib/comic-store';

const COMIC_VINE_API_KEY = process.env.EXPO_PUBLIC_COMICVINE_API_KEY || '';

type InputMode = 'scan' | 'manual';

export default function ScannerScreen() {
  const router = useRouter();
  const [permission, requestPermission] = useCameraPermissions();
  const [mode, setMode] = useState<InputMode>('scan');
  const [manualBarcode, setManualBarcode] = useState('');
  const [manualTitle, setManualTitle] = useState('');
  const [manualIssue, setManualIssue] = useState('');
  const [scanned, setScanned] = useState(false);
  const [torch, setTorch] = useState(false);
  const [multiScanMode, setMultiScanMode] = useState(false);
  const [scanCount, setScanCount] = useState(0);

  const addComic = useComicStore((s) => s.addComic);
  const getComicByBarcode = useComicStore((s) => s.getComicByBarcode);
  const getComicById = useComicStore((s) => s.getComicById);

  const searchMutation = useMutation({
    mutationFn: async (barcode: string) => {
      if (!COMIC_VINE_API_KEY) {
        throw new Error('API key not configured');
      }
      const comic = await searchComicByBarcode(barcode, COMIC_VINE_API_KEY);
      return { comic, barcode };
    },
    onSuccess: ({ comic, barcode }) => {
      if (comic) {
        // Check if this exact comic (by ID) is already in collection
        const existingById = getComicById(comic.id);
        if (existingById) {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          Alert.alert(
            'Already in Collection',
            `${existingById.title} #${existingById.issueNumber} is already in your collection.`,
            [
              {
                text: 'View',
                onPress: () => router.push({ pathname: '/comic/[id]', params: { id: existingById.id } })
              },
              { text: 'Scan Again', onPress: () => setScanned(false) },
            ]
          );
          return;
        }

        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        addComic(comic);
        setScanCount((prev) => prev + 1);

        if (multiScanMode) {
          // In multi-scan mode, just show a quick confirmation and allow more scanning
          setScanned(false);
        } else {
          // Navigate to the comic detail
          router.push({ pathname: '/comic/[id]', params: { id: comic.id } });
        }
      } else {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        Alert.alert(
          'Comic Not Found',
          'Would you like to add it manually?',
          [
            { text: 'Cancel', onPress: () => setScanned(false) },
            {
              text: 'Add Manually',
              onPress: () => {
                setMode('manual');
                setManualBarcode(barcode);
                setScanned(false);
              }
            },
          ]
        );
      }
    },
    onError: (error) => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert('Error', error.message || 'Failed to search comic');
      setScanned(false);
    },
  });

  const handleBarCodeScanned = (result: BarcodeScanningResult) => {
    if (scanned) return;

    const { data } = result;
    setScanned(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    // Check if barcode already in collection
    const existing = getComicByBarcode(data);
    if (existing) {
      Alert.alert(
        'Already in Collection',
        `${existing.title} #${existing.issueNumber} is already in your collection.`,
        [
          { text: 'View', onPress: () => router.push({ pathname: '/comic/[id]', params: { id: existing.id } }) },
          { text: 'Scan Again', onPress: () => setScanned(false) },
        ]
      );
      return;
    }

    searchMutation.mutate(data);
  };

  const handleManualSearch = () => {
    Keyboard.dismiss();
    if (!manualBarcode.trim()) {
      Alert.alert('Error', 'Please enter a barcode');
      return;
    }

    const existing = getComicByBarcode(manualBarcode);
    if (existing) {
      Alert.alert(
        'Already in Collection',
        `${existing.title} #${existing.issueNumber} is already in your collection.`,
        [
          { text: 'View', onPress: () => router.push({ pathname: '/comic/[id]', params: { id: existing.id } }) },
          { text: 'OK', style: 'cancel' },
        ]
      );
      return;
    }

    searchMutation.mutate(manualBarcode);
  };

  const handleManualAdd = () => {
    Keyboard.dismiss();
    if (!manualTitle.trim()) {
      Alert.alert('Error', 'Please enter a title');
      return;
    }

    const comic = createManualComic(
      manualBarcode,
      manualTitle.trim(),
      manualIssue.trim() || '1'
    );

    addComic(comic);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.push({ pathname: '/comic/[id]', params: { id: comic.id } });
  };

  if (!permission) {
    return (
      <View className="flex-1 bg-zinc-900 items-center justify-center">
        <ActivityIndicator size="large" color="#f97316" />
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View className="flex-1 bg-zinc-900 items-center justify-center px-6">
        <View className="bg-zinc-800 rounded-3xl p-8 items-center">
          <Scan size={64} color="#f97316" />
          <Text className="text-white text-xl font-semibold mt-6 text-center">
            Camera Permission Required
          </Text>
          <Text className="text-zinc-400 text-center mt-2 mb-6">
            We need camera access to scan comic barcodes
          </Text>
          <Pressable
            onPress={requestPermission}
            className="bg-orange-500 px-8 py-4 rounded-full active:opacity-80"
          >
            <Text className="text-white font-semibold text-lg">Grant Access</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-zinc-900">
      {mode === 'scan' ? (
        <View className="flex-1">
          <CameraView
            style={{ flex: 1 }}
            facing="back"
            barcodeScannerSettings={{
              barcodeTypes: ['upc_a', 'upc_e', 'ean13', 'ean8', 'code128', 'code39'],
            }}
            onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
            enableTorch={torch}
          >
            {/* Overlay */}
            <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)' }}>
              {/* Header */}
              <View className="pt-16 px-6 flex-row justify-between items-center">
                <Pressable
                  onPress={() => router.back()}
                  className="w-12 h-12 rounded-full bg-black/50 items-center justify-center"
                >
                  <X size={24} color="white" />
                </Pressable>
                <Text className="text-white text-lg font-semibold">Scan Barcode</Text>
                <Pressable
                  onPress={() => setTorch(!torch)}
                  className={`w-12 h-12 rounded-full items-center justify-center ${torch ? 'bg-orange-500' : 'bg-black/50'}`}
                >
                  <Flashlight size={24} color="white" />
                </Pressable>
              </View>

              {/* Multi-scan toggle */}
              <View className="mx-6 mt-4 bg-black/40 rounded-2xl px-4 py-3 flex-row items-center justify-between">
                <View className="flex-row items-center">
                  <Repeat size={18} color="#f97316" />
                  <Text className="text-white ml-2">Multi-scan mode</Text>
                </View>
                <View className="flex-row items-center">
                  {multiScanMode && scanCount > 0 && (
                    <View className="bg-orange-500 rounded-full px-2 py-0.5 mr-2">
                      <Text className="text-white text-xs font-semibold">{scanCount} added</Text>
                    </View>
                  )}
                  <Switch
                    value={multiScanMode}
                    onValueChange={setMultiScanMode}
                    trackColor={{ false: '#3f3f46', true: '#f97316' }}
                    thumbColor="white"
                  />
                </View>
              </View>

              {/* Scanner Frame */}
              <View className="flex-1 items-center justify-center">
                <View className="w-72 h-48 relative">
                  {/* Corner indicators */}
                  <View className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-orange-500 rounded-tl-lg" />
                  <View className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-orange-500 rounded-tr-lg" />
                  <View className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-orange-500 rounded-bl-lg" />
                  <View className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-orange-500 rounded-br-lg" />

                  {/* Clear center area */}
                  <View
                    style={{
                      position: 'absolute',
                      top: 4,
                      left: 4,
                      right: 4,
                      bottom: 4,
                      backgroundColor: 'transparent',
                    }}
                  />
                </View>

                <Text className="text-white/80 text-center mt-6 px-8">
                  Position the barcode within the frame
                </Text>

                {searchMutation.isPending && (
                  <View className="mt-4 flex-row items-center">
                    <ActivityIndicator size="small" color="#f97316" />
                    <Text className="text-orange-500 ml-2">Searching...</Text>
                  </View>
                )}
              </View>

              {/* Bottom Controls */}
              <View className="pb-12 px-6">
                <Pressable
                  onPress={() => setMode('manual')}
                  className="bg-white/10 backdrop-blur-lg py-4 rounded-2xl flex-row items-center justify-center active:opacity-80"
                >
                  <KeyboardIcon size={20} color="white" />
                  <Text className="text-white font-medium ml-2">Enter Manually</Text>
                </Pressable>
              </View>
            </View>
          </CameraView>
        </View>
      ) : (
        <View className="flex-1">
          <LinearGradient
            colors={['#18181b', '#27272a', '#18181b']}
            style={{ flex: 1 }}
          >
            {/* Header */}
            <View className="pt-16 px-6 flex-row justify-between items-center">
              <Pressable
                onPress={() => router.back()}
                className="w-12 h-12 rounded-full bg-zinc-800 items-center justify-center"
              >
                <X size={24} color="white" />
              </Pressable>
              <Text className="text-white text-lg font-semibold">Manual Entry</Text>
              <View className="w-12" />
            </View>

            <View className="flex-1 px-6 pt-8">
              {/* Barcode Input */}
              <View className="mb-6">
                <Text className="text-zinc-400 text-sm mb-2 ml-1">Barcode / UPC</Text>
                <View className="bg-zinc-800 rounded-2xl px-4 py-4 flex-row items-center">
                  <Scan size={20} color="#71717a" />
                  <TextInput
                    value={manualBarcode}
                    onChangeText={setManualBarcode}
                    placeholder="Enter barcode number"
                    placeholderTextColor="#71717a"
                    keyboardType="number-pad"
                    className="flex-1 ml-3 text-white text-base"
                  />
                </View>
              </View>

              {/* Search Button */}
              <Pressable
                onPress={handleManualSearch}
                disabled={searchMutation.isPending}
                className="bg-orange-500 py-4 rounded-2xl flex-row items-center justify-center mb-8 active:opacity-80"
              >
                {searchMutation.isPending ? (
                  <ActivityIndicator size="small" color="white" />
                ) : (
                  <>
                    <Search size={20} color="white" />
                    <Text className="text-white font-semibold ml-2">Search Comic Vine</Text>
                  </>
                )}
              </Pressable>

              {/* Divider */}
              <View className="flex-row items-center mb-8">
                <View className="flex-1 h-px bg-zinc-700" />
                <Text className="text-zinc-500 mx-4">or add details manually</Text>
                <View className="flex-1 h-px bg-zinc-700" />
              </View>

              {/* Manual Title Input */}
              <View className="mb-4">
                <Text className="text-zinc-400 text-sm mb-2 ml-1">Title *</Text>
                <TextInput
                  value={manualTitle}
                  onChangeText={setManualTitle}
                  placeholder="e.g., Amazing Spider-Man"
                  placeholderTextColor="#71717a"
                  className="bg-zinc-800 rounded-2xl px-4 py-4 text-white text-base"
                />
              </View>

              {/* Issue Number Input */}
              <View className="mb-8">
                <Text className="text-zinc-400 text-sm mb-2 ml-1">Issue Number</Text>
                <TextInput
                  value={manualIssue}
                  onChangeText={setManualIssue}
                  placeholder="e.g., 1"
                  placeholderTextColor="#71717a"
                  keyboardType="number-pad"
                  className="bg-zinc-800 rounded-2xl px-4 py-4 text-white text-base"
                />
              </View>

              {/* Add Manually Button */}
              <Pressable
                onPress={handleManualAdd}
                className="bg-zinc-700 py-4 rounded-2xl items-center active:opacity-80"
              >
                <Text className="text-white font-semibold">Add Without Lookup</Text>
              </Pressable>

              {/* Switch to Scanner */}
              <Pressable
                onPress={() => setMode('scan')}
                className="mt-6 py-4 items-center active:opacity-80"
              >
                <Text className="text-orange-500 font-medium">Switch to Scanner</Text>
              </Pressable>
            </View>
          </LinearGradient>
        </View>
      )}
    </View>
  );
}
