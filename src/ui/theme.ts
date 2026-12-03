import {StyleSheet} from 'react-native';

/** E-ink: black, white and gray only; touch targets ≥ 48px; text ≥ 28px; no animation. */
export const ui = StyleSheet.create({
  row: {marginBottom: 16, marginRight: 40},
  label: {fontSize: 28, color: '#000', marginBottom: 10},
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
    marginBottom: 10,
    backgroundColor: '#fff',
  },
  selected: {backgroundColor: '#000'},
  optionText: {fontSize: 28, color: '#000'},
  selectedText: {color: '#fff'},
});
