# Green Land of Persia — سرزمین سبز ایران

Starter playable prototype built with Expo + React Native + TypeScript.

## What's included
- Persian RTL-friendly interface and landscape layout
- Selectable list of all 31 provinces
- Province-specific climate and crop profiles
- Starter adjacency-based unlock progression (60 XP)
- 9 farm plots with timed planting and harvesting
- Coins, XP, inventory, and local save using AsyncStorage
- EAS profiles for Android APK preview and production AAB

## Important prototype notes
- Province adjacency is an initial hand-entered dataset. Validate it against an authoritative GIS dataset before publishing.
- This is a functional gameplay prototype, not a finished FarmVille-scale 3D game. It currently uses 2D interface elements and emoji placeholders; original 3D art, character animation, sound, balancing, testing, and backend/cloud saves are future work.
- Province switching currently creates a fresh set of plots; persistent separate farm saves per province are a planned next implementation step.

## Run
1. Install Node.js LTS.
2. In this folder run `npm install`.
3. Run `npx expo start`.
4. Scan the QR with Expo Go or run on an Android emulator.

## Build an installable Android APK
1. Create/sign in to an Expo account at https://expo.dev/.
2. Install EAS CLI: `npm install -g eas-cli`
3. Run `eas login`
4. In this folder run `eas build --platform android --profile preview`
5. Follow prompts. EAS will provide a build page and APK link when complete.

For store submission, use the production profile: `eas build --platform android --profile production` (AAB).
