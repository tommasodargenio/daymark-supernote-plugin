import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {ui} from '../theme';

/** A titled group of options side by side: each column is a label line over a button line. Wraps when narrow. */
export function OptionRow({title, children}: {title: string; children: React.ReactNode}): React.JSX.Element {
  return (
    <View style={styles.group}>
      <Text style={styles.title}>{title}</Text>
      <View testID={`option-row-${title}`} style={styles.columns}>
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  group: {marginBottom: 12, borderTopWidth: 2, borderTopColor: '#888', paddingTop: 12},
  title: {...ui.label, fontWeight: 'bold'},
  columns: {flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-start'},
});
