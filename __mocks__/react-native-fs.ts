// Jest stand-in for react-native-fs (native module, Flow-typed source).
const RNFS = {
  exists: jest.fn(async () => false),
  readFile: jest.fn(async () => ''),
  writeFile: jest.fn(async () => undefined),
  moveFile: jest.fn(async () => undefined),
  unlink: jest.fn(async () => undefined),
};
export default RNFS;
