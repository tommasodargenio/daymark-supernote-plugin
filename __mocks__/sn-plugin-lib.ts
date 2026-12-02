// Jest stand-in for sn-plugin-lib (native TurboModules are unavailable in tests).
export const PluginManager = {
  init: jest.fn(),
  registerButton: jest.fn(async () => true),
  registerButtonListener: jest.fn(() => ({remove: jest.fn()})),
  registerConfigButton: jest.fn(async () => true),
  registerConfigButtonListener: jest.fn(() => ({remove: jest.fn()})),
  showPluginView: jest.fn(async () => true),
  closePluginView: jest.fn(async () => true),
  getPluginDirPath: jest.fn(async () => '/plugin'),
};

export const PluginCommAPI = {
  getPageDisplaySize: jest.fn(),
  lassoElements: jest.fn(),
};

export const PluginNoteAPI = {
  insertText: jest.fn(),
  setLassoTitle: jest.fn(),
};
