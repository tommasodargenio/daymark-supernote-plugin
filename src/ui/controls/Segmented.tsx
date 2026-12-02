import React from 'react';
import {Pressable, Text, View} from 'react-native';
import {ui} from '../theme';

export interface Option<T> {
  value: T;
  label: string;
}

/** One-of-several picker: a row of boxes, the chosen one filled black. */
export function Segmented<T extends string | number>(props: {
  label: string;
  options: Option<T>[];
  value: T;
  onChange(v: T): void;
}): React.JSX.Element {
  return (
    <View style={ui.row}>
      <Text style={ui.label}>{props.label}</Text>
      <View style={ui.options}>
        {props.options.map(o => {
          const selected = o.value === props.value;
          return (
            <Pressable
              key={String(o.value)}
              accessibilityRole="button"
              accessibilityLabel={o.label}
              accessibilityState={{selected}}
              style={[ui.option, selected && ui.selected]}
              onPress={() => props.onChange(o.value)}>
              <Text style={[ui.optionText, selected && ui.selectedText]}>{o.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
