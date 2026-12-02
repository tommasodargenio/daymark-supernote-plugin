import React, {useState} from 'react';
import {Pressable, ScrollView, StyleSheet, Text, View} from 'react-native';
import {PluginManager} from 'sn-plugin-lib';
import {log, runStorageCheck} from './checks';

function Btn({label, onPress}: {label: string; onPress: () => void}) {
  return (
    <Pressable style={styles.btn} onPress={onPress}>
      <Text style={styles.btnText}>{label}</Text>
    </Pressable>
  );
}

function App(): React.JSX.Element {
  const [, setTick] = useState(0);
  const refresh = () => setTick(t => t + 1);

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <Btn label="Refresh" onPress={refresh} />
        <Btn label="Storage test" onPress={() => runStorageCheck().then(refresh)} />
        <Btn label="Clear" onPress={() => { log.length = 0; refresh(); }} />
        <Btn label="Close" onPress={() => PluginManager.closePluginView()} />
      </View>
      <ScrollView style={styles.log}>
        {log.map((line, i) => (
          <Text key={i} style={styles.line}>{line}</Text>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#fff', padding: 24},
  row: {flexDirection: 'row', flexWrap: 'wrap', marginBottom: 16},
  btn: {borderWidth: 2, borderColor: '#000', paddingHorizontal: 20, paddingVertical: 12, marginRight: 12, marginBottom: 8},
  btnText: {fontSize: 28, color: '#000'},
  log: {flex: 1},
  line: {fontSize: 20, color: '#000', marginBottom: 6},
});

export default App;
