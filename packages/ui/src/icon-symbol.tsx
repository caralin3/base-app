// Fallback for using MaterialIcons on Android and web.

import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { type SFSymbol, type SymbolWeight } from 'expo-symbols';
import { type ComponentProps } from 'react';
import {
  type ColorValue,
  type OpaqueColorValue,
  type StyleProp,
  type TextStyle,
} from 'react-native';

type IconMapping = Record<
  SFSymbol,
  ComponentProps<typeof MaterialIcons>['name']
>;
export type IconSymbolName = keyof typeof MAPPING;
export type IconSymbolType = 'material' | 'community';

/**
 * Add your SF Symbols to Material Icons mappings here.
 * - see Material Icons in the [Icons Directory](https://icons.expo.fyi).
 * - see SF Symbols in the [SF Symbols](https://developer.apple.com/sf-symbols/) app.
 */
const MAPPING = {
  airplane: 'flight',
  'arrow.backward': 'arrow-back',
  'arrow.down.right': 'trending-down',
  'arrow.clockwise': 'refresh',
  'arrow.triangle.turn.up.right.diamond': 'directions',
  'arrow.right': 'trending-flat',
  'arrow.up.right': 'trending-up',
  'bag.fill': 'shopping-bag',
  'bed.double.fill': 'hotel',
  'bolt.fill': 'bolt',
  book: 'menu-book',
  bookmark: 'bookmark-outline',
  'bookmark.fill': 'bookmark',
  'books.vertical.fill': 'library-books',
  calendar: 'calendar-today',
  'car.fill': 'directions-car',
  'chart.bar.fill': 'bar-chart',
  checklist: 'checklist',
  checkmark: 'check',
  'checkmark.circle': 'check-circle-outline',
  'checkmark.circle.fill': 'check-circle',
  'checkmark.square': 'check-box',
  'chevron.down': 'expand-more',
  'chevron.left': 'chevron-left',
  'chevron.left.forwardslash.chevron.right': 'code',
  'chevron.right': 'chevron-right',
  clock: 'schedule',
  creditcard: 'credit-card',
  'doc.on.doc': 'content-copy',
  dollarsign: 'attach-money',
  ellipsis: 'more-vert',
  'eye.slash': 'visibility-off',
  'figure.walk': 'directions-walk',
  'flame.fill': 'local-fire-department',
  'fork.knife': 'restaurant',
  gearshape: 'settings',
  globe: 'public',
  heart: 'favorite-outline',
  'heart.fill': 'favorite',
  'house.fill': 'home',
  iphone: 'phone-android',
  lightbulb: 'lightbulb-outline',
  'line.3.horizontal': 'drag-indicator',
  link: 'link',
  'list.bullet': 'list',
  magnifyingglass: 'search',
  map: 'map',
  'mappin.and.ellipse': 'place',
  'music.note': 'music-note',
  'note.text': 'sticky-note-2',
  paintbrush: 'brush',
  'paperplane.fill': 'send',
  pencil: 'edit',
  person: 'person-outline',
  'person.2.fill': 'group',
  pin: 'push-pin',
  'person.fill': 'person',
  'play.circle': 'play-circle-outline',
  'play.fill': 'play-arrow',
  plus: 'add',
  'questionmark.circle': 'help-outline',
  'rectangle.on.rectangle.angled': 'style',
  scope: 'gps-fixed',
  sparkles: 'auto-awesome',
  'square.and.arrow.up': 'exit-to-app',
  'square.grid.2x2': 'grid-view',
  'text.badge.plus': 'playlist-add',
  'trash.fill': 'delete-outline',
  suitcase: 'luggage',
  timer: 'timer',
  xmark: 'close',
  'xmark.circle.fill': 'cancel',
} as IconMapping;

const COMMUNITY_MAPPING = {
  'arrow.up.arrow.down': 'sort',
  'chevron.down': 'chevron-down',
  envelope: 'email-outline',
  'eye.fill': 'eye',
  eye: 'eye-plus-outline',
  'line.3.horizontal.decrease.circle': 'filter',
  'house.fill': 'home-variant',
  'list.bullet.rectangle': 'view-list',
  'list.dash.header.rectangle': 'view-headline',
  slowmo: 'dots-circle',
  trash: 'trash-can-outline',
  tv: 'television-classic',
  'xmark.circle': 'close-circle-outline',
} as Partial<
  Record<SFSymbol, React.ComponentProps<typeof MaterialCommunityIcons>['name']>
>;

/**
 * An icon component that uses native SF Symbols on iOS, and Material Icons on Android and web.
 * This ensures a consistent look across platforms, and optimal resource usage.
 * Icon `name`s are based on SF Symbols and require manual mapping to Material Icons.
 */
export function IconSymbol({
  name,
  size = 24,
  color,
  style,
  type = 'material',
}: {
  name: IconSymbolName;
  size?: number;
  color: ColorValue;
  style?: StyleProp<TextStyle>;
  type?: IconSymbolType;
  weight?: SymbolWeight;
}) {
  // @expo/vector-icons hasn't widened its color prop to RN 0.88's ColorValue yet.
  const iconColor = color as string | OpaqueColorValue;

  if (type === 'community') {
    return (
      <MaterialCommunityIcons
        color={iconColor}
        size={size}
        name={COMMUNITY_MAPPING[name]}
        style={style}
      />
    );
  }

  return (
    <MaterialIcons
      color={iconColor}
      size={size}
      name={MAPPING[name]}
      style={style}
    />
  );
}
