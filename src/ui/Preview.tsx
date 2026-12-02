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
  4: {backgroundColor: '#fff', color: '#000', borderRightWidth: 8, borderBottomWidth: 8, borderColor: '#555'},
};

const MAP_WIDTH = 300;

/**
 * Live preview built from the same formatStamp + planBoxes as the insert, so it can't drift.
 * A small page map shows where the boxes go; a full-size sample shows how they read
 * (a true-scale page would shrink the text to ~7px).
 */
export function Preview({settings, now}: {settings: Settings; now: Date}): React.JSX.Element {
  const page = FALLBACK_PAGE;
  const plan = planBoxes(formatStamp(now, settings), settings, page);
  const k = MAP_WIDTH / page.width;
  const {color, ...headingBox} = HEADING_LOOK[settings.headingStyle];

  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>Preview</Text>
      <View
        testID="preview-sample"
        style={[styles.sample, settings.timePlacement === 'right' ? styles.row : styles.column]}>
        {plan.boxes.map((b, i) => {
          const heading = i === 0;
          const boxStyle: ViewStyle = heading ? {...styles.box, ...headingBox} : {...styles.box, backgroundColor: '#fff'};
          const textStyle: TextStyle = {...styles.text, color: heading ? color : '#000'};
          return (
            <View key={i} testID={`preview-box-${i}`} style={boxStyle}>
              <Text testID={heading ? 'preview-text' : `preview-text-${i}`} style={textStyle}>
                {b.text}
              </Text>
            </View>
          );
        })}
      </View>
      <View testID="map-page" style={[styles.page, {width: MAP_WIDTH, height: page.height * k}]}>
        {plan.boxes.map((b, i) => (
          <View
            key={i}
            testID={`map-box-${i}`}
            style={[
              styles.mapBox,
              i === 0 && styles.mapHeading,
              {
                left: b.rect.left * k,
                top: b.rect.top * k,
                width: (b.rect.right - b.rect.left) * k,
                height: (b.rect.bottom - b.rect.top) * k,
              },
            ]}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {marginBottom: 28},
  label: {fontSize: 28, color: '#000', marginBottom: 10},
  sample: {alignItems: 'flex-start', marginBottom: 20},
  row: {flexDirection: 'row'},
  column: {flexDirection: 'column'},
  box: {paddingHorizontal: 16, paddingVertical: 8, marginRight: 12, marginBottom: 12},
  text: {fontSize: 36},
  page: {borderWidth: 3, borderColor: '#000', backgroundColor: '#fff'},
  mapBox: {position: 'absolute', borderWidth: 2, borderColor: '#000'},
  mapHeading: {backgroundColor: '#888'},
});
