import React from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import {PluginManager} from 'sn-plugin-lib';
import {setLastError, setMode} from './appState';

/** Leaves error mode (so the next open isn't a stale error), unmounts the screen and closes the view. */
export function closeView(): void {
  setLastError(null);
  setMode('closed');
  PluginManager.closePluginView();
}

/** Plain e-ink friendly message screen: black on white, large type, no animation. */
export function ErrorView({message}: {message: string}): React.JSX.Element {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Daymark</Text>
      <Text style={styles.message}>{message}</Text>
      <Pressable
        accessibilityRole="button"
        style={styles.button}
        onPress={closeView}>
        <Text style={styles.buttonText}>Close</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#fff', padding: 48, justifyContent: 'center'},
  title: {fontSize: 36, fontWeight: 'bold', color: '#000', marginBottom: 24},
  message: {fontSize: 32, color: '#000', marginBottom: 48},
  button: {
    alignSelf: 'flex-start',
    borderWidth: 3,
    borderColor: '#000',
    paddingHorizontal: 40,
    paddingVertical: 16,
    minHeight: 48,
  },
  buttonText: {fontSize: 32, color: '#000'},
});
