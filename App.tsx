/**
 * Daymark plugin view.
 *
 * @format
 */

import React, {useSyncExternalStore} from 'react';
import {getLastError, getMode, subscribe} from './src/ui/appState';
import {ErrorView} from './src/ui/ErrorView';

function App(): React.JSX.Element | null {
  const mode = useSyncExternalStore(subscribe, getMode);
  const lastError = useSyncExternalStore(subscribe, getLastError);

  if (mode === 'error') {
    return <ErrorView message={lastError ?? 'Something went wrong.'} />;
  }
  // Settings screen arrives with F6.
  return null;
}

export default App;
