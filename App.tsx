/**
 * Daymark plugin view.
 *
 * @format
 */

import React, {useSyncExternalStore} from 'react';
import {getLastError, getMode, subscribe} from './src/ui/appState';
import {ErrorView} from './src/ui/ErrorView';

function App(): React.JSX.Element {
  const mode = useSyncExternalStore(subscribe, getMode);
  const lastError = useSyncExternalStore(subscribe, getLastError);

  if (mode === 'error') {
    return <ErrorView message={lastError ?? 'Something went wrong.'} />;
  }
  // Settings screen arrives with F6; until then a plain notice with Close.
  return <ErrorView message="Settings are coming in the next version." />;
}

export default App;
