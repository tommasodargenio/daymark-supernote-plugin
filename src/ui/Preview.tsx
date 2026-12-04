import React from 'react';
import {StyleSheet, Text, View, ViewStyle, TextStyle} from 'react-native';
import {formatStamp} from '../format/formatStamp';
import {planBoxes} from '../layout/planBoxes';
import {FALLBACK_PAGE} from '../sdk/snNoteSdk';
import type {HeadingStyle, Settings} from '../settings/types';

/**
 * The device's heading styles (1 black, 2 gray-white, 3 gray-black, 4 shadow),
 * colours sampled from Manta screenshots (2026-12-04). Shadow is diagonal hatching.
 */
export const HEADING_LOOK: Record<HeadingStyle, ViewStyle & {color: string}> = {
  1: {backgroundColor: '#000', color: '#fff'},
  2: {backgroundColor: '#9d9d9d', color: '#fff'},
  3: {backgroundColor: '#c9c9c9', color: '#000'},
  4: {backgroundColor: '#fff', color: '#000', overflow: 'hidden'},
};

/** Hatch lines: enough to cover the widest preview box at this spacing. */
const HATCH_COUNT = 60;
const HATCH_SPACING = 8;

/** The shadow style's '////' hatching, clipped by the box behind the text. */
function Hatch(): React.JSX.Element {
  return (
    <>
      {Array.from({length: HATCH_COUNT}, (_, i) => (
        <View
          key={i}
          testID="preview-hatch-line"
          style={[styles.hatchLine, {left: i * HATCH_SPACING - 60}]}
        />
      ))}
    </>
  );
}

/**
 * Live preview built from the same formatStamp + planBoxes as the insert, so it can't drift.
 * A compact sample: real text, split and heading style; the size is not to scale.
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
    <View>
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
              {heading && settings.headingStyle === 4 && <Hatch />}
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
  hatchLine: {
    position: 'absolute',
    top: -40,
    width: 1.5,
    height: 140,
    backgroundColor: '#000',
    transform: [{rotate: '45deg'}],
  },
});
