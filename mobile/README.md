# Comic Collector

A mobile app to inventory your comic book collection by scanning barcodes or manual entry.

## Features

- **Barcode Scanner**: Scan UPC barcodes on comic books using your iPhone camera
- **Multi-Scan Mode**: Toggle to scan multiple comics in a row without navigating away
- **Manual Entry**: Enter barcodes manually or add comics without lookup
- **Comic Vine Integration**: Automatically fetches cover images, synopses, and details
- **Favorites**: Star your favorite comics to add them to a special Favorites shelf
- **Full-Screen Cover View**: Tap on any comic cover to view it in HD full-screen
- **Duplicate Detection**: Prevents adding the same comic twice
- **Local Storage**: All data stored on device with Zustand + AsyncStorage
- **Beautiful UI**: Dark theme with smooth animations

## Setup

### Comic Vine API Key (Required for auto-lookup)

1. Go to [comicvine.gamespot.com/api](https://comicvine.gamespot.com/api/)
2. Create a free account
3. Copy your API key
4. In Vibecode, go to the **ENV tab** and add:
   - Key: `EXPO_PUBLIC_COMICVINE_API_KEY`
   - Value: Your API key

Without the API key, you can still add comics manually.

## App Structure

```
src/
├── app/
│   ├── (tabs)/
│   │   ├── index.tsx      # Collection home screen
│   │   ├── favorites.tsx  # Favorites shelf
│   │   ├── settings.tsx   # Settings screen
│   │   └── _layout.tsx    # Tab navigation
│   ├── comic/
│   │   └── [id].tsx       # Comic detail view
│   ├── cover/
│   │   └── [id].tsx       # Full-screen cover viewer
│   ├── scanner.tsx        # Barcode scanner
│   └── _layout.tsx        # Root navigation
├── lib/
│   ├── types.ts           # TypeScript types
│   ├── comic-store.ts     # Zustand store for comics
│   └── comic-api.ts       # Comic Vine API functions
```

## How to Use

1. Tap the **+** button to add a comic
2. **Scan** the barcode on the comic, or
3. **Enter manually** if scanning doesn't work
4. Toggle **Multi-scan mode** to add multiple comics quickly
5. View your collection on the home screen
6. Tap any comic to see full details
7. Tap the **star** icon to add to Favorites
8. Tap the cover image to view it full-screen

## Tabs

- **Collection**: Your full comic inventory
- **Favorites**: Comics you've starred
- **Settings**: App settings and info
