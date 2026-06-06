# Native File Variants

The workspace is expected to support React Native variants with `.native.ts`
and `.native.tsx` files when shared packages need platform-specific behavior.

For now, no shared package needs a native override. The convention is:

- Put portable default code in `thing.ts` or `thing.tsx`.
- Add mobile-specific behavior beside it as `thing.native.ts` or
  `thing.native.tsx`.
- Import the module through the stable path, for example
  `import { track } from "@zest/platform/analytics"`.
- Let Metro choose the native file for Expo. Web bundling should keep resolving
  the default file unless we explicitly add a Vite resolver rule later.

Do not add `.native.ts` files speculatively. Add them when a shared module has
a real platform split, such as secure storage, push notification registration,
or native-only analytics metadata.
