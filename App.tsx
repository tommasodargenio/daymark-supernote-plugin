/**
 * Daymark plugin view.
 *
 * @format
 */

import React, {useSyncExternalStore} from 'react';
import {getLastError, getMode, subscribe} from './src/ui/appState';
import {ErrorView} from './src/ui/ErrorView';
import {SettingsScreen} from './src/ui/SettingsScreen';
import {rnfsIO} from './src/settings/rnfsIO';

function App(): React.JSX.Element | null {
  const mode = useSyncExternalStore(subscribe, getMode);
  const lastError = useSyncExternalStore(subscribe, getLastError);

  if (mode === 'closed') {
    return null;
  }
  if (mode === 'error') {
    return <ErrorView message={lastError ?? 'Something went wrong.'} />;
  }
  return <SettingsScreen io={rnfsIO} />;
}

export default App;
