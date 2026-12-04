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
  /** Off when the screen draws the "Position" title itself. */
  showTitle?: boolean;
}): React.JSX.Element {
  const drag = props.value === 'DRAG';
  const showTitle = props.showTitle ?? true;
  return (
    <View testID="position-grid" style={[ui.row, !showTitle && styles.inline]}>
      {showTitle && <Text style={[ui.label, styles.title]}>Position</Text>}
      <View testID="position-side" style={styles.side}>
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
        <Toggle
          variant="button"
          label="Let me drag"
          style={styles.centred}
          value={drag}
          onChange={on => props.onChange(on ? 'DRAG' : 'TL')}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  title: {fontWeight: 'bold'},
  side: {flexDirection: 'row', alignItems: 'center'},
  page: {borderWidth: 3, borderColor: '#000', padding: 4, marginRight: 24},
  inline: {marginRight: 0},
  // No bottom margin, so it centres on the grid.
  centred: {marginBottom: 0},
  gridRow: {flexDirection: 'row'},
  cell: {
    width: 56,
    height: 56,
    margin: 4,
    borderWidth: 2,
    borderColor: '#888',
    backgroundColor: '#fff',
  },
});
