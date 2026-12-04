import React from 'react';
import {Pressable, StyleProp, StyleSheet, Text, View, ViewStyle} from 'react-native';
import {ui} from '../theme';

/**
 * On/off switch without sliding animation (e-ink): a checkbox, or (variant "button")
 * a label over one On/Off button that lines up with Segmented columns.
 */
export function Toggle(props: {
  label: string;
  value: boolean;
  onChange(v: boolean): void;
  variant?: 'checkbox' | 'button';
  /** Extra style for the button variant's column. */
  style?: StyleProp<ViewStyle>;
}): React.JSX.Element {
  if (props.variant === 'button') {
    return (
      <View testID={`toggle-${props.label}`} style={[ui.row, props.style]}>
        <Text style={ui.label}>{props.label}</Text>
        <Pressable
          accessibilityRole="switch"
          accessibilityLabel={props.label}
          accessibilityState={{checked: props.value}}
          style={[ui.option, props.value && ui.selected]}
          onPress={() => props.onChange(!props.value)}>
          <Text style={[ui.optionText, props.value && ui.selectedText]}>
            {props.value ? 'On' : 'Off'}
          </Text>
        </Pressable>
      </View>
    );
  }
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
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 56,
    marginBottom: 28,
  },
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
