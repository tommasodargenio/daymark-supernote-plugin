import {StyleSheet} from 'react-native';

/** E-ink: black, white and gray only; touch targets ≥ 56px; text ≥ 28px (the preview sample is exempt); no animation. */
export const ui = StyleSheet.create({
  row: {marginBottom: 10, marginRight: 40},
  label: {fontSize: 28, color: '#000', marginBottom: 6},
  options: {flexDirection: 'row', flexWrap: 'wrap'},
  option: {
    minHeight: 56,
    minWidth: 72,
    paddingHorizontal: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#000',
    marginRight: 10,
    marginBottom: 8,
    backgroundColor: '#fff',
  },
  selected: {backgroundColor: '#000'},
  optionText: {fontSize: 28, color: '#000'},
  selectedText: {color: '#fff'},
});
