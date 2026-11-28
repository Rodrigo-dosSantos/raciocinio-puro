/*
 * Raciocínio Puro — banco de exercícios.
 * Cada exercício é verificado no navegador: o código do usuário é executado
 * e o retorno da função é comparado com os valores esperados.
 */
const EXERCISES = [
  {
    id: 1,
    title: "Soma simples",
    level: "Iniciante",
    levelClass: "iniciante",
    fnName: "somar",
    statement:
      'Crie a função <code>somar(a, b)</code> que recebe dois números e retorna a soma deles.',
    examples: [
      { call: "somar(2, 3)", result: "5" },
      { call: "somar(-1, 1)", result: "0" },
    ],
    starter: "function somar(a, b) {\n  // seu código aqui\n}\n",
    tests: [
      { args: [2, 3], expected: 5 },
      { args: [-1, 1], expected: 0 },
      { args: [10, 0], expected: 10 },
      { args: [2.5, 1.5], expected: 4 },
    ],
    solution: "function somar(a, b) {\n  return a + b;\n}\n",
  },
  {
    id: 2,
    title: "Par ou ímpar",
    level: "Iniciante",
    levelClass: "iniciante",
    fnName: "ehPar",
    statement:
      'Crie a função <code>ehPar(n)</code> que retorna <code>true</code> se o número for par e <code>false</code> se for ímpar. Dica: use o operador de resto <code>%</code>.',
    examples: [
      { call: "ehPar(4)", result: "true" },
      { call: "ehPar(7)", result: "false" },
    ],
    starter: "function ehPar(n) {\n  // seu código aqui\n}\n",
    tests: [
      { args: [4], expected: true },
      { args: [7], expected: false },
      { args: [0], expected: true },
      { args: [-3], expected: false },
    ],
    solution: "function ehPar(n) {\n  return n % 2 === 0;\n}\n",
  },
  {
    id: 3,
    title: "Maior de três",
    level: "Iniciante",
    levelClass: "iniciante",
    fnName: "maiorDeTres",
    statement:
      "Crie a função <code>maiorDeTres(a, b, c)</code> que retorna o maior entre três números.",
    examples: [
      { call: "maiorDeTres(1, 2, 3)", result: "3" },
      { call: "maiorDeTres(9, 4, 5)", result: "9" },
    ],
    starter: "function maiorDeTres(a, b, c) {\n  // seu código aqui\n}\n",
    tests: [
      { args: [1, 2, 3], expected: 3 },
      { args: [9, 4, 5], expected: 9 },
      { args: [-1, -5, -2], expected: -1 },
      { args: [7, 7, 2], expected: 7 },
    ],
    solution:
      "function maiorDeTres(a, b, c) {\n  let maior = a;\n  if (b > maior) maior = b;\n  if (c > maior) maior = c;\n  return maior;\n}\n",
  },
  {
    id: 4,
    title: "Fatorial",
    level: "Intermediário",
    levelClass: "intermediario",
    fnName: "fatorial",
    statement:
      "Crie a função <code>fatorial(n)</code> que calcula o fatorial de <code>n</code> (<code>n!</code>). O fatorial de <code>0</code> é <code>1</code>. Exemplo: <code>5! = 5 × 4 × 3 × 2 × 1 = 120</code>.",
    examples: [
      { call: "fatorial(5)", result: "120" },
      { call: "fatorial(0)", result: "1" },
    ],
    starter: "function fatorial(n) {\n  // seu código aqui\n}\n",
    tests: [
      { args: [0], expected: 1 },
      { args: [1], expected: 1 },
      { args: [5], expected: 120 },
      { args: [7], expected: 5040 },
    ],
    solution:
      "function fatorial(n) {\n  let resultado = 1;\n  for (let i = 2; i <= n; i++) {\n    resultado *= i;\n  }\n  return resultado;\n}\n",
  },
  {
    id: 5,
    title: "Fibonacci",
    level: "Intermediário",
    levelClass: "intermediario",
    fnName: "fibonacci",
    statement:
      "Crie a função <code>fibonacci(n)</code> que retorna um array com os <code>n</code> primeiros números da sequência de Fibonacci, começando em <code>0</code> e <code>1</code>.",
    examples: [
      { call: "fibonacci(5)", result: "[0, 1, 1, 2, 3]" },
      { call: "fibonacci(1)", result: "[0]" },
    ],
    starter:
      "function fibonacci(n) {\n  const sequencia = [];\n  // seu código aqui\n  return sequencia;\n}\n",
    tests: [
      { args: [1], expected: [0] },
      { args: [2], expected: [0, 1] },
      { args: [5], expected: [0, 1, 1, 2, 3] },
      { args: [8], expected: [0, 1, 1, 2, 3, 5, 8, 13] },
    ],
    solution:
      "function fibonacci(n) {\n  const sequencia = [];\n  for (let i = 0; i < n; i++) {\n    if (i < 2) {\n      sequencia.push(i);\n    } else {\n      sequencia.push(sequencia[i - 1] + sequencia[i - 2]);\n    }\n  }\n  return sequencia;\n}\n",
  },
  {
    id: 6,
    title: "Inverter texto",
    level: "Intermediário",
    levelClass: "intermediario",
    fnName: "inverter",
    statement:
      "Crie a função <code>inverter(texto)</code> que retorna o texto de trás para frente.",
    examples: [
      { call: 'inverter("abc")', result: '"cba"' },
      { call: 'inverter("oi mundo")', result: '"odnum io"' },
    ],
    starter: "function inverter(texto) {\n  // seu código aqui\n}\n",
    tests: [
      { args: ["abc"], expected: "cba" },
      { args: ["lógica"], expected: "acigól" },
      { args: [""], expected: "" },
      { args: ["oi mundo"], expected: "odnum io" },
    ],
    solution:
      'function inverter(texto) {\n  return texto.split("").reverse().join("");\n}\n',
  },
  {
    id: 7,
    title: "Contar vogais",
    level: "Intermediário",
    levelClass: "intermediario",
    fnName: "contarVogais",
    statement:
      "Crie a função <code>contarVogais(texto)</code> que conta quantas vogais (<code>a</code>, <code>e</code>, <code>i</code>, <code>o</code>, <code>u</code>) existem no texto, sem diferenciar maiúsculas de minúsculas.",
    examples: [
      { call: 'contarVogais("banana")', result: "3" },
      { call: 'contarVogais("AEIOU")', result: "5" },
    ],
    starter: "function contarVogais(texto) {\n  // seu código aqui\n}\n",
    tests: [
      { args: ["banana"], expected: 3 },
      { args: ["computador"], expected: 4 },
      { args: ["AEIOU"], expected: 5 },
      { args: ["xyz"], expected: 0 },
      { args: ["Programar é divertido"], expected: 7 },
    ],
    solution:
      'function contarVogais(texto) {\n  const vogais = "aeiou";\n  let total = 0;\n  for (const letra of texto.toLowerCase()) {\n    if (vogais.includes(letra)) total++;\n  }\n  return total;\n}\n',
  },
  {
    id: 8,
    title: "Média da lista",
    level: "Avançado",
    levelClass: "avancado",
    fnName: "media",
    statement:
      "Crie a função <code>media(numeros)</code> que recebe um array de números e retorna a média. Se o array estiver vazio, retorne <code>0</code>.",
    examples: [
      { call: "media([10, 20, 30])", result: "20" },
      { call: "media([])", result: "0" },
    ],
    starter: "function media(numeros) {\n  // seu código aqui\n}\n",
    tests: [
      { args: [[10, 20, 30]], expected: 20 },
      { args: [[5]], expected: 5 },
      { args: [[2, 4]], expected: 3 },
      { args: [[]], expected: 0 },
      { args: [[1, 2, 3, 4]], expected: 2.5 },
    ],
    solution:
      "function media(numeros) {\n  if (numeros.length === 0) return 0;\n  let soma = 0;\n  for (const numero of numeros) {\n    soma += numero;\n  }\n  return soma / numeros.length;\n}\n",
  },
  {
    id: 9,
    title: "Número primo",
    level: "Avançado",
    levelClass: "avancado",
    fnName: "ehPrimo",
    statement:
      "Crie a função <code>ehPrimo(n)</code> que retorna <code>true</code> se <code>n</code> for primo e <code>false</code> caso contrário. Lembre-se: números menores que <code>2</code> não são primos.",
    examples: [
      { call: "ehPrimo(7)", result: "true" },
      { call: "ehPrimo(9)", result: "false" },
    ],
    starter: "function ehPrimo(n) {\n  // seu código aqui\n}\n",
    tests: [
      { args: [2], expected: true },
      { args: [7], expected: true },
      { args: [9], expected: false },
      { args: [1], expected: false },
      { args: [13], expected: true },
      { args: [25], expected: false },
    ],
    solution:
      "function ehPrimo(n) {\n  if (n < 2) return false;\n  for (let i = 2; i * i <= n; i++) {\n    if (n % i === 0) return false;\n  }\n  return true;\n}\n",
  },
  {
    id: 10,
    title: "FizzBuzz",
    level: "Avançado",
    levelClass: "avancado",
    fnName: "fizzbuzz",
    statement:
      'Crie a função <code>fizzbuzz(n)</code> que retorna um array de <code>1</code> até <code>n</code>: múltiplos de <code>3</code> viram <code>"Fizz"</code>, múltiplos de <code>5</code> viram <code>"Buzz"</code>, múltiplos de <code>3</code> e <code>5</code> viram <code>"FizzBuzz"</code> e os demais viram o número como string.',
    examples: [
      { call: "fizzbuzz(3)", result: '["1", "2", "Fizz"]' },
      { call: "fizzbuzz(5)", result: '["1", "2", "Fizz", "4", "Buzz"]' },
    ],
    starter:
      "function fizzbuzz(n) {\n  const resultado = [];\n  // seu código aqui\n  return resultado;\n}\n",
    tests: [
      { args: [3], expected: ["1", "2", "Fizz"] },
      { args: [5], expected: ["1", "2", "Fizz", "4", "Buzz"] },
      {
        args: [15],
        expected: [
          "1", "2", "Fizz", "4", "Buzz", "Fizz", "7", "8", "Fizz", "Buzz",
          "11", "Fizz", "13", "14", "FizzBuzz",
        ],
      },
    ],
    solution:
      'function fizzbuzz(n) {\n  const resultado = [];\n  for (let i = 1; i <= n; i++) {\n    if (i % 3 === 0 && i % 5 === 0) {\n      resultado.push("FizzBuzz");\n    } else if (i % 3 === 0) {\n      resultado.push("Fizz");\n    } else if (i % 5 === 0) {\n      resultado.push("Buzz");\n    } else {\n      resultado.push(String(i));\n    }\n  }\n  return resultado;\n}\n',
  },
];
