import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View, SafeAreaView, ScrollView } from 'react-native';
import { StatusBar } from 'expo-status-bar';

const BUTTONS = [
  ['C', 'DEL', '±', '÷'],
  ['7', '8', '9', '×'],
  ['4', '5', '6', '-'],
  ['1', '2', '3', '+'],
  ['0', '.', 'π', '^'],
  ['(', ')', 'e', 'abs'],
  ['sqrt', 'ln', 'log', 'exp'],
  ['sin', 'cos', 'tan', '='],
  ['RAD/DEG', '', '', '']
];

export default function App() {
  const [expression, setExpression] = useState('');
  const [mode, setMode] = useState('DEG');
  const [result, setResult] = useState('0');

  const funcs = {
    sin: x => mode === 'DEG' ? Math.sin((x * Math.PI) / 180) : Math.sin(x),
    cos: x => mode === 'DEG' ? Math.cos((x * Math.PI) / 180) : Math.cos(x),
    tan: x => mode === 'DEG' ? Math.tan((x * Math.PI) / 180) : Math.tan(x),
    sqrt: x => Math.sqrt(x),
    ln: x => Math.log(x),
    log: x => Math.log10(x),
    exp: x => Math.exp(x),
    abs: x => Math.abs(x)
  };

  const handlePress = value => {
    if (value === 'C') {
      setExpression('');
      setResult('0');
      return;
    }

    if (value === 'DEL') {
      setExpression(prev => prev.slice(0, -1));
      return;
    }

    if (value === '±') {
      setExpression(prev => {
        if (!prev) return '-';
        return prev.startsWith('-') ? prev.slice(1) : `-${prev}`;
      });
      return;
    }

    if (value === 'RAD/DEG') {
      setMode(prev => (prev === 'DEG' ? 'RAD' : 'DEG'));
      return;
    }

    if (value === '=') {
      calculateResult();
      return;
    }

    const functionButtons = ['sin', 'cos', 'tan', 'sqrt', 'ln', 'log', 'exp', 'abs'];
    if (functionButtons.includes(value)) {
      setExpression(prev => prev + `${value}(`);
      return;
    }

    setExpression(prev => prev + value);
  };

  const calculateResult = () => {
    if (!expression) {
      setResult('0');
      return;
    }

    try {
      let expr = expression
        .replace(/×/g, '*')
        .replace(/÷/g, '/')
        .replace(/π/g, `(${Math.PI})`)
        .replace(/\^/g, '**')
        .replace(/sin\(/g, 'funcs.sin(')
        .replace(/cos\(/g, 'funcs.cos(')
        .replace(/tan\(/g, 'funcs.tan(')
        .replace(/sqrt\(/g, 'funcs.sqrt(')
        .replace(/ln\(/g, 'funcs.ln(')
        .replace(/log\(/g, 'funcs.log(')
        .replace(/exp\(/g, 'funcs.exp(')
        .replace(/abs\(/g, 'funcs.abs(')
        .replace(/\be\b/g, `(${Math.E})`);

      // Auto-close unclosed parentheses
      let openCount = (expr.match(/\(/g) || []).length;
      let closeCount = (expr.match(/\)/g) || []).length;
      expr += ')'.repeat(openCount - closeCount);

      // Create mode-aware funcs for evaluation
      const evalFuncs = {
        sin: x => mode === 'DEG' ? Math.sin((x * Math.PI) / 180) : Math.sin(x),
        cos: x => mode === 'DEG' ? Math.cos((x * Math.PI) / 180) : Math.cos(x),
        tan: x => mode === 'DEG' ? Math.tan((x * Math.PI) / 180) : Math.tan(x),
        asin: x => mode === 'DEG' ? (Math.asin(x) * 180) / Math.PI : Math.asin(x),
        acos: x => mode === 'DEG' ? (Math.acos(x) * 180) / Math.PI : Math.acos(x),
        atan: x => mode === 'DEG' ? (Math.atan(x) * 180) / Math.PI : Math.atan(x),
        sqrt: x => Math.sqrt(x),
        ln: x => Math.log(x),
        log: x => Math.log10(x),
        exp: x => Math.exp(x),
        abs: x => Math.abs(x)
      };

      const evaluated = Function('funcs', 'Math', `return ${expr}`)(evalFuncs, Math);
      const formatted = Number.isFinite(evaluated) ? String(Number(evaluated.toPrecision(12)).toString()) : 'Error';

      setResult(formatted);
      setExpression(formatted);
    } catch (error) {
      setResult('Error');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      <View style={styles.header}>
        <Text style={styles.title}>Bada Calculator</Text>
        <Text style={styles.mode}>{mode}</Text>
      </View>

      <View style={styles.displayContainer}>
        <ScrollView horizontal contentContainerStyle={styles.displayScroll} showsHorizontalScrollIndicator={false}>
          <Text style={styles.displayExpression}>{expression || '0'}</Text>
        </ScrollView>
        <Text style={styles.displayResult}>{result}</Text>
      </View>

      <View style={styles.buttonsContainer}>
        {BUTTONS.map((row, rowIndex) => (
          <View style={styles.buttonRow} key={`row-${rowIndex}`}>
            {row.map(button => button ? (
              <TouchableOpacity
                key={button}
                style={[styles.button, button === '=' && styles.equalsButton]}
                onPress={() => handlePress(button)}
              >
                <Text style={[styles.buttonText, button === '=' && styles.equalsText]}>{button}</Text>
              </TouchableOpacity>
            ) : <View key={`empty-${rowIndex}`} style={styles.button} />)}
          </View>
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1d1f28',
    paddingHorizontal: 14,
    paddingTop: 16
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 14
  },
  title: {
    color: '#ffffff',
    fontSize: 24,
    fontWeight: '700'
  },
  mode: {
    color: '#a3a8ff',
    fontSize: 16,
    alignSelf: 'center'
  },
  displayContainer: {
    backgroundColor: '#222634',
    borderRadius: 24,
    padding: 24,
    marginBottom: 16,
    minHeight: 140,
    justifyContent: 'space-between'
  },
  displayScroll: {
    alignItems: 'flex-end'
  },
  displayExpression: {
    color: '#8a91b1',
    fontSize: 24,
    textAlign: 'right'
  },
  displayResult: {
    color: '#ffffff',
    fontSize: 44,
    textAlign: 'right',
    fontWeight: '700',
    marginTop: 12
  },
  buttonsContainer: {
    flex: 1,
    justifyContent: 'space-between'
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12
  },
  button: {
    flex: 1,
    marginHorizontal: 4,
    backgroundColor: '#2d3244',
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: 'center',
    justifyContent: 'center'
  },
  equalsButton: {
    backgroundColor: '#6c5ce7'
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '600'
  },
  equalsText: {
    color: '#ffffff'
  }
});
