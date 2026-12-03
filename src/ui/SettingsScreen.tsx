import React, {useCallback, useEffect, useState} from 'react';
import {Pressable, ScrollView, StyleSheet, Text, View} from 'react-native';
import {FileIO, loadSettings, saveSettings} from '../settings/store';
import {FONT_SIZES, Settings} from '../settings/types';
import {Preview} from './Preview';
import {closeView} from './ErrorView';
import {PositionGrid} from './controls/PositionGrid';
import {Segmented} from './controls/Segmented';
import {Toggle} from './controls/Toggle';
import {OptionRow} from './controls/OptionRow';
import {StyleToggles} from './controls/StyleToggles';
import {ui} from './theme';

const systemNow = () => new Date();

/** Every option, saved on each change, with a live preview. */
export function SettingsScreen({
  io,
  now = systemNow,
}: {
  io: FileIO;
  now?: () => Date;
}): React.JSX.Element {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [saveFailed, setSaveFailed] = useState(false);
  const [time, setTime] = useState(now);

  useEffect(() => {
    let live = true;
    loadSettings(io).then(s => live && setSettings(s));
    return () => {
      live = false;
    };
  }, [io]);

  // Redraw only as often as the preview can change: e-ink flashes on every repaint.
  const perSecond = !!settings && settings.showTime && settings.seconds;
  // Minute mode ticks on the minute, so the preview never shows a stale minute.
  useEffect(() => {
    const tick = () => setTime(now());
    tick();
    if (perSecond) {
      const id = setInterval(tick, 1000);
      return () => clearInterval(id);
    }
    let id: ReturnType<typeof setInterval> | undefined;
    const t = setTimeout(() => {
      tick();
      id = setInterval(tick, 60000);
    }, 60000 - (now().getTime() % 60000));
    return () => {
      clearTimeout(t);
      clearInterval(id);
    };
  }, [perSecond, now]);

  const update = useCallback(
    (patch: Partial<Settings>) => {
      setSettings(prev => {
        const next = {...(prev as Settings), ...patch};
        saveSettings(io, next).then(
          () => setSaveFailed(false),
          () => setSaveFailed(true),
        );
        return next;
      });
    },
    [io],
  );

  if (!settings) {
    return <Text style={[ui.label, styles.loading]}>Loading…</Text>;
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View testID="settings-header" style={styles.header}>
        <Text style={styles.title}>Daymark settings</Text>
        <Pressable
          accessibilityRole="button"
          style={styles.close}
          onPress={closeView}>
          <Text style={[ui.optionText, styles.noPad]}>Close</Text>
        </Pressable>
      </View>
      {saveFailed && <Text style={styles.error}>Couldn't save settings</Text>}

      <Text style={[ui.label, styles.bold]}>Position</Text>
      <View testID="settings-top" style={styles.top}>
        <PositionGrid
          showTitle={false}
          value={settings.position}
          onChange={position => update({position})}
        />
        <View testID="preview-frame" style={styles.frame}>
          <Preview settings={settings} now={time} />
        </View>
      </View>

      <OptionRow title="Date">
        <Segmented
          label="Order"
          options={[
            {value: 'DMY', label: 'DD-MM'},
            {value: 'MDY', label: 'MM-DD'},
          ]}
          value={settings.dateOrder}
          onChange={dateOrder => update({dateOrder})}
        />
        <Segmented
          label="Year"
          options={[
            {value: 4, label: '2026'},
            {value: 2, label: '26'},
          ]}
          value={settings.yearDigits}
          onChange={yearDigits => update({yearDigits})}
        />
        <Segmented
          label="Month"
          options={[
            {value: 'number', label: '12'},
            {value: 'short', label: 'Dec'},
            {value: 'long', label: 'December'},
          ]}
          value={settings.month}
          onChange={month => update({month})}
        />
        <Segmented
          label="Separator"
          options={[
            {value: '-', label: '-'},
            {value: '/', label: '/'},
            {value: ' ', label: 'space'},
          ]}
          value={settings.separator}
          onChange={separator => update({separator})}
        />
      </OptionRow>

      <OptionRow title="Text">
        <Segmented
          label="Size"
          options={FONT_SIZES.map(size => ({value: size, label: String(size)}))}
          value={settings.fontSize}
          onChange={fontSize => update({fontSize})}
        />
        <StyleToggles bold={settings.bold} italic={settings.italic} onChange={update} />
      </OptionRow>

      <OptionRow title="Time">
        <Toggle
          variant="button"
          label="Time"
          value={settings.showTime}
          onChange={showTime => update({showTime})}
        />
        {settings.showTime && (
          <>
            <Segmented
              label="Clock"
              options={[
                {value: '24h', label: '24h'},
                {value: '12h', label: '12h'},
              ]}
              value={settings.clock}
              onChange={clock => update({clock})}
            />
            <Toggle
              variant="button"
              label="Seconds"
              value={settings.seconds}
              onChange={seconds => update({seconds})}
            />
            <Segmented
              label="Placement"
              options={[
                {value: 'below', label: 'Below'},
                {value: 'right', label: 'Right'},
              ]}
              value={settings.timePlacement}
              onChange={timePlacement => update({timePlacement})}
            />
          </>
        )}
      </OptionRow>

      <OptionRow title="Heading">
        <Segmented
          label="Heading on"
          options={[
            {value: 'none', label: 'None'},
            {value: 'date', label: 'Date'},
            ...(settings.showTime
              ? [
                  {value: 'time' as const, label: 'Time'},
                  {value: 'both' as const, label: 'Both'},
                ]
              : []),
          ]}
          value={
            // Without the time, Time/Both insert the date as heading: show that.
            !settings.showTime && settings.heading !== 'none'
              ? 'date'
              : settings.heading
          }
          onChange={heading => update({heading})}
        />
        {settings.heading !== 'none' && (
          <Segmented
            label="Style"
            options={[
              {value: 1, label: 'Black'},
              {value: 2, label: 'Gray-white'},
              {value: 3, label: 'Gray-black'},
              {value: 4, label: 'Shadow'},
            ]}
            value={settings.headingStyle}
            onChange={headingStyle => update({headingStyle})}
          />
        )}
      </OptionRow>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {flex: 1, backgroundColor: '#fff'},
  content: {padding: 32},
  loading: {padding: 48},
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  title: {fontSize: 36, fontWeight: 'bold', color: '#000', includeFontPadding: false},
  noPad: {includeFontPadding: false},
  bold: {fontWeight: 'bold'},
  // One line: the preview takes what the grid leaves and wraps its own boxes when long.
  top: {flexDirection: 'row', alignItems: 'center'},
  frame: {
    flex: 1,
    minWidth: 0,
    borderWidth: 3,
    borderColor: '#000',
    padding: 12,
    marginBottom: 10,
  },
  error: {
    fontSize: 28,
    color: '#000',
    borderWidth: 3,
    borderColor: '#000',
    padding: 16,
    marginBottom: 12,
  },
  close: {
    borderWidth: 3,
    borderColor: '#000',
    paddingHorizontal: 40,
    minHeight: 56,
    justifyContent: 'center',
  },
});
