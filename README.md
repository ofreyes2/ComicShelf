# Comic Collector

A mobile app to inventory your comic book collection by scanning barcodes or manual entry.

## Features

- **Barcode Scanner**: Scan UPC barcodes on comic books using your iPhone camera
- **Manual Entry**: Enter barcodes manually or add comics without lookup
- **Comic Vine Integration**: Automatically fetches cover images, synopses, and details
- **Local Storage**: All data stored on device with Zustand + AsyncStorage
- **Beautiful UI**: Dark theme with smooth animations

## Setup

### Comic Vine API Key (Required for auto-lookup)

1. Go to [comicvine.gamespot.com/api](https://comicvine.gamespot.com/api/)
2. Create a free account
3. Copy your API key
4. In Vibecode, go to the **ENV tab** and add:
   - Key: `EXPO_PUBLIC_COMIC_VINE_API_KEY`
   - Value: Your API key

Without the API key, you can still add comics manually.

## App Structure

```
src/
├── app/
│   ├── (tabs)/
│   │   ├── index.tsx      # Collection home screen
│   │   ├── settings.tsx   # Settings screen
│   │   └── _layout.tsx    # Tab navigation
│   ├── comic/
│   │   └── [id].tsx       # Comic detail view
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
4. View your collection on the home screen
5. Tap any comic to see full details

## Future Improvements

- Cloud sync support
- Cover recognition via camera
- Export collection data
- Search Comic Vine by title
- Collection value tracking
