import React from 'react';
import {StyleSheet, Text, View, ViewStyle, TextStyle} from 'react-native';
import {formatStamp} from '../format/formatStamp';
import {planBoxes} from '../layout/planBoxes';
import {FALLBACK_PAGE} from '../sdk/snNoteSdk';
import type {HeadingStyle, Settings} from '../settings/types';

/** Approximation of the device's heading styles (1 black, 2 gray-white, 3 gray-black, 4 shadow). */
export const HEADING_LOOK: Record<HeadingStyle, ViewStyle & {color: string}> = {
  1: {backgroundColor: '#000', color: '#fff'},
  2: {backgroundColor: '#ccc', color: '#000'},
  3: {backgroundColor: '#555', color: '#fff'},
  4: {
    backgroundColor: '#fff',
    color: '#000',
    borderRightWidth: 8,
    borderBottomWidth: 8,
    borderColor: '#555',
  },
};

/**
 * Live preview built from the same formatStamp + planBoxes as the insert, so it can't drift.
 * Shows the boxes full size, as they will read on the page.
 */
export function Preview({
  settings,
  now,
}: {
  settings: Settings;
  now: Date;
}): React.JSX.Element {
  // Position does not matter here; only the box texts and how they are split.
  const plan = planBoxes(formatStamp(now, settings), settings, FALLBACK_PAGE);
  const {color, ...headingBox} = HEADING_LOOK[settings.headingStyle];

  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>Preview</Text>
      <View
        testID="preview-sample"
        style={[
          styles.sample,
          settings.timePlacement === 'right' ? styles.row : styles.column,
        ]}>
        {plan.boxes.map((b, i) => {
          const heading = i === plan.headingIndex;
          const boxStyle: ViewStyle = heading
            ? {...styles.box, ...headingBox}
            : {...styles.box, backgroundColor: '#fff'};
          const textStyle: TextStyle = {
            ...styles.text,
            color: heading ? color : '#000',
            fontWeight: settings.bold ? 'bold' : 'normal',
            fontStyle: settings.italic ? 'italic' : 'normal',
          };
          return (
            <View key={i} testID={`preview-box-${i}`} style={boxStyle}>
              <Text
                testID={i === 0 ? 'preview-text' : `preview-text-${i}`}
                style={textStyle}>
                {b.text}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {},
  label: {fontSize: 28, color: '#000', marginBottom: 6},
  sample: {alignItems: 'flex-start'},
  row: {flexDirection: 'row', flexWrap: 'wrap'},
  column: {flexDirection: 'column'},
  box: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginRight: 10,
    marginBottom: 12,
  },
  text: {fontSize: 26},
});
