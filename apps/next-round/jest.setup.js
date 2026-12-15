/* global jest */
// Native modules aren't available under Jest; use the library's own mock.
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

// @base-app/core's entry loads Firebase, which Jest can't run; tests only
// need its store helper.
jest.mock('@base-app/core', () =>
  require('../../packages/core/src/create-selectors')
);
