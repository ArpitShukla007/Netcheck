# NetCheck

A network testing toolkit built with Expo and React Native. Test HTTP endpoints, WebSocket connections, and monitor network activity with detailed logging.

## Features

- **HTTP Testing**: Make GET, POST, PUT, PATCH, DELETE requests with custom headers and body
- **WebSocket Testing**: Connect to WebSocket servers, send/receive messages
- **Request History**: Browse and filter past requests and connections
- **Centralized Logging**: All network activity is logged with timestamps
- **Settings**: Configurable timeouts, history limits, and logging preferences

## Project Structure

```
Netcheck/
├── app/                    # Expo Router screens
│   ├── _layout.tsx         # Root layout
│   └── (tabs)/             # Tab navigation
│       ├── _layout.tsx     # Tab configuration
│       ├── index.tsx       # Home screen
│       ├── http.tsx        # HTTP testing
│       ├── websocket.tsx   # WebSocket testing
│       ├── history.tsx     # Request history
│       └── settings.tsx    # App settings
├── src/
│   ├── components/         # Reusable UI components
│   │   ├── Screen.tsx      # Safe area wrapper
│   │   ├── Card.tsx        # Card container
│   │   ├── PrimaryButton.tsx
│   │   ├── TextField.tsx
│   │   ├── ToggleRow.tsx
│   │   └── theme.ts        # Design tokens
│   ├── features/           # Feature modules
│   │   ├── http/           # HTTP feature
│   │   ├── ws/             # WebSocket feature
│   │   └── history/        # History feature
│   ├── lib/                # Utilities
│   │   ├── logger.ts       # Centralized logging
│   │   ├── storage.ts      # AsyncStorage wrapper
│   │   └── network.ts      # HTTP/WS helpers
│   └── types/              # Shared TypeScript types
└── assets/                 # App icons and images
```

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Expo CLI (`npm install -g expo-cli`)
- iOS Simulator (macOS) or Android Emulator

### Installation

```bash
# Clone the repository
cd Netcheck

# Install dependencies
npm install

# Start the development server
npx expo start
```

### Running the App

After running `npx expo start`:

- Press `i` to open in iOS Simulator
- Press `a` to open in Android Emulator
- Scan the QR code with Expo Go on your device

## Scripts

```bash
npm start          # Start Expo development server
npm run ios        # Start on iOS Simulator
npm run android    # Start on Android Emulator
npm run web        # Start in web browser
npm run lint       # Run ESLint
npm run lint:fix   # Fix ESLint issues
npm run format     # Format code with Prettier
npm run typecheck  # Run TypeScript type checking
```

## Architecture

### Design Principles

1. **TypeScript Everywhere**: Strict type checking, no `any` types
2. **Feature Modules**: Self-contained features with their own types and components
3. **Clean Architecture**: Separation of concerns between UI, business logic, and data
4. **Production-Ready**: Proper error handling, logging, and defensive coding

### Component Library

The `src/components/` directory contains a minimal design system:

- **Screen**: Safe area wrapper with optional scrolling
- **Card**: Elevated container for grouping content
- **PrimaryButton**: Main action button with loading/disabled states
- **TextField**: Text input with label, validation, and helper text
- **ToggleRow**: Toggle switch with label and description

### Utilities

- **Logger**: Centralized logging with size limits and real-time subscriptions
- **Storage**: Type-safe AsyncStorage wrapper with JSON serialization
- **Network**: HTTP client and WebSocket connection manager

## Tech Stack

- [Expo](https://expo.dev/) - React Native framework
- [expo-router](https://docs.expo.dev/router/introduction/) - File-based routing
- [TypeScript](https://www.typescriptlang.org/) - Type safety
- [AsyncStorage](https://react-native-async-storage.github.io/async-storage/) - Local persistence
- [ESLint](https://eslint.org/) + [Prettier](https://prettier.io/) - Code quality

## License

MIT
