import { cssInterop } from 'nativewind';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';

// Lets the scroll view take className / contentContainerClassName.
cssInterop(KeyboardAwareScrollView, {
  className: 'style',
  contentContainerClassName: 'contentContainerStyle',
});

/**
 * A scroll view that keeps a focused text field above the keyboard, for
 * screens with a note field below the content.
 */
export const KeyboardScroll = KeyboardAwareScrollView;
