import React from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import type {Position} from '../../settings/types';
import {ui} from '../theme';
import {Toggle} from './Toggle';

const ROWS: Position[][] = [
  ['TL', 'TC', 'TR'],
  ['ML', 'C', 'MR'],
  ['BL', 'BC', 'BR'],
];

/** 3×3 page grid for where the date goes, or "Let me drag" (inserted centred). */
export function PositionGrid(props: {
  value: Position;
  onChange(p: Position): void;
}): React.JSX.Element {
  const drag = props.value === 'DRAG';
  return (
    <View style={ui.row}>
      <Text style={ui.label}>Position</Text>
      <View style={styles.page}>
        {ROWS.map(row => (
          <View key={row.join()} style={styles.gridRow}>
            {row.map(p => {
              const selected = p === props.value;
              return (
                <Pressable
                  key={p}
                  testID={`cell-${p}`}
                  accessibilityRole="button"
                  accessibilityLabel={p}
                  accessibilityState={{selected}}
                  style={[styles.cell, selected && ui.selected]}
                  onPress={() => props.onChange(p)}
                />
              );
            })}
          </View>
        ))}
      </View>
      <Toggle label="Let me drag" value={drag} onChange={on => props.onChange(on ? 'DRAG' : 'TL')} />
    </View>
  );
}

const styles = StyleSheet.create({
  page: {alignSelf: 'flex-start', borderWidth: 3, borderColor: '#000', padding: 6, marginBottom: 16},
  gridRow: {flexDirection: 'row'},
  cell: {width: 72, height: 72, margin: 6, borderWidth: 2, borderColor: '#888', backgroundColor: '#fff'},
});
