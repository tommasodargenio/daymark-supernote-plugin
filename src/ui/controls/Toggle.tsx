import React from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import {ui} from '../theme';

/** On/off switch drawn as a checkbox: e-ink friendly, no sliding animation. */
export function Toggle(props: {
  label: string;
  value: boolean;
  onChange(v: boolean): void;
}): React.JSX.Element {
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={props.label}
      accessibilityState={{checked: props.value}}
      style={styles.row}
      onPress={() => props.onChange(!props.value)}>
      <View style={[styles.box, props.value && ui.selected]}>
        {props.value && <Text style={[ui.optionText, ui.selectedText]}>✓</Text>}
      </View>
      <Text style={ui.optionText}>{props.label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {flexDirection: 'row', alignItems: 'center', minHeight: 56, marginBottom: 28},
  box: {
    width: 48,
    height: 48,
    borderWidth: 3,
    borderColor: '#000',
    marginRight: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
