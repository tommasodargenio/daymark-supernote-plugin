import React from 'react';
import {Pressable, StyleSheet, Text, TextStyle, View} from 'react-native';
import {ui} from '../theme';

/** "Font style" column: independent B (bold) and I (italic) switches, each drawn in its own style. */
export function StyleToggles(props: {
  bold: boolean;
  italic: boolean;
  onChange(patch: {bold?: boolean; italic?: boolean}): void;
}): React.JSX.Element {
  const button = (name: 'Bold' | 'Italic', glyph: string, on: boolean, look: TextStyle, onPress: () => void) => (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={name}
      accessibilityState={{checked: on}}
      style={[ui.option, on && ui.selected]}
      onPress={onPress}>
      <Text style={[ui.optionText, look, on && ui.selectedText]}>{glyph}</Text>
    </Pressable>
  );
  return (
    <View style={ui.row}>
      <Text style={ui.label}>Font style</Text>
      <View style={ui.options}>
        {button('Bold', 'B', props.bold, styles.bold, () => props.onChange({bold: !props.bold}))}
        {button('Italic', 'I', props.italic, styles.italic, () => props.onChange({italic: !props.italic}))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bold: {fontWeight: 'bold'},
  italic: {fontStyle: 'italic'},
});
