// Code Converter Logic
function convertCode() {
  const codeInput = document.getElementById("codeInput");
  const output = document.getElementById("output");
  const modeSelect = document.getElementById("mode");
  const code = codeInput.value.trim();
  const mode = modeSelect.value;

  if (!code) {
    if (typeof setOutputText === 'function') {
      setOutputText("...");
    } else {
      output.textContent = "...";
    }
    return;
  }

  let converted = "";
  
  try {
    switch (mode) {
      case "cs2cpp":
        converted = convertCSharpToCpp(code);
        break;
      case "cpp2cs":
        converted = convertCppToCSharp(code);
        break;
      case "cs2py":
        converted = convertCSharpToPython(code);
        break;
      case "cpp2py":
        converted = convertCppToPython(code);
        break;
      case "py2cs":
        converted = convertPythonToCSharp(code);
        break;
      case "py2cpp":
        converted = convertPythonToCpp(code);
        break;
      case "auto":
        converted = autoDetectAndConvert(code);
        break;
      default:
        converted = code;
    }
  } catch (error) {
    converted = `Error: ${error.message}\n\nOriginal code:\n${code}`;
  }

  if (typeof setOutputText === 'function') {
    setOutputText(converted);
  } else {
    output.textContent = converted;
  }
}

// C# to C++ Converter - Simplified but more effective
function convertCSharpToCpp(code) {
  let result = code;
  
  // Step 1: Remove namespace wrapper
  result = result.replace(/namespace\s+\w+\s*\{/g, '');
  result = result.replace(/^\s*\}\s*$/gm, '');
  
  // Step 2: Remove using statements  
  result = result.replace(/using\s+[^;]+;/g, '');
  
  // Step 3: Add C++ includes
  if (!result.includes('#include')) {
    result = '#include <iostream>\n#include <string>\n#include <vector>\nusing namespace std;\n\n' + result;
  }
  
  // Step 4: Convert classes
  result = result.replace(/(public|private|internal)\s+class\s+(\w+)/g, 'class $2');
  
  // Step 5: Convert Main method
  result = result.replace(/public\s+static\s+void\s+Main\s*\([^)]*\)/g, 'int main()');
  
  // Step 6: Process line by line for better conversion
  const lines = result.split('\n');
  let output = [];
  let inClass = false;
  
  for (let line of lines) {
    let newLine = line;
    const trimmed = newLine.trim();
    
    // Detect class start
    if (trimmed.match(/^class\s+\w+/)) {
      inClass = true;
      output.push(trimmed + ' {');
      output.push('public:');
      continue;
    }
    
    // Detect class end
    if (trimmed === '}' || trimmed === '};') {
      if (inClass) {
        inClass = false;
        output.push('};');
        continue;
      }
    }
    
    // Remove access modifiers
    newLine = newLine.replace(/^\s*(public|private|protected|internal|static)\s+/g, '    ');
    
    // Convert string types
    newLine = newLine.replace(/\bstring\s+(\w+)/g, 'string $1');
    newLine = newLine.replace(/\bString\s+(\w+)/g, 'string $1');
    
    // Convert Console methods
    newLine = newLine.replace(/Console\.WriteLine\s*\(([^)]+)\)/g, 'cout << $1 << endl');
    newLine = newLine.replace(/Console\.Write\s*\(([^)]+)\)/g, 'cout << $1');
    newLine = newLine.replace(/Console\.ReadLine\s*\(\)/g, 'cin');
    
    // Convert string methods
    newLine = newLine.replace(/\.Length\b/g, '.length()');
    newLine = newLine.replace(/\.ToLower\(\)/g, '.toLower()');
    newLine = newLine.replace(/\.ToUpper\(\)/g, '.toUpper()');
    newLine = newLine.replace(/\.Substring\s*\(/g, '.substr(');
    
    // Convert arrays to vectors
    newLine = newLine.replace(/(\w+)\s*\[\s*\]/g, 'vector<$1>');
    
    // Convert method signatures (remove access modifiers already done above)
    newLine = newLine.replace(/static\s+(\w+)\s+(\w+)\s*\(/g, 'static $1 $2(');
    
    // Fix main return
    if (trimmed.includes('Main') && trimmed.includes('return')) {
      newLine = newLine.replace(/return\s*;/g, 'return 0;');
    }
    
    output.push(newLine);
  }
  
  result = output.join('\n');
  
  // Clean up multiple empty lines
  result = result.replace(/\n{3,}/g, '\n\n');
  
  return result;
}

// C++ to C# Converter - Improved Version
function convertCppToCSharp(code) {
  let result = code;
  
  // Remove includes and convert to using
  result = result.replace(/#include\s*<([^>]+)>/g, 'using System;');
  result = result.replace(/#include\s*"([^"]+)"/g, '// Included: $1');
  
  // Remove using namespace
  result = result.replace(/using\s+namespace\s+\w+;/g, '');
  
  // Add namespace wrapper
  if (!result.includes('namespace')) {
    result = 'using System;\n\nnamespace Program\n{\n    ' + result.replace(/\n/g, '\n    ') + '\n}';
  }
  
  // std::cout to Console.WriteLine
  result = result.replace(/cout\s*<<\s*([^;]+)\s*<<\s*endl/g, 'Console.WriteLine($1)');
  result = result.replace(/cout\s*<<\s*([^;]+);/g, 'Console.Write($1);');
  result = result.replace(/cin\s*>>/g, 'Console.ReadLine()');
  
  // std::string to string
  result = result.replace(/std::string/g, 'string');
  result = result.replace(/\bstring\s+(\w+)/g, 'string $1');
  
  // vector to array
  result = result.replace(/vector<(\w+)>/g, '$1[]');
  
  // Pointer to array (simple cases)
  result = result.replace(/(\w+)\s*\*\s*(\w+)/g, '$1[] $2');
  
  // Class with access modifiers
  result = result.replace(/^class\s+(\w+)/gm, 'public class $1');
  
  // Method signatures
  result = result.replace(/int\s+main\s*\([^)]*\)/g, 'public static void Main()');
  result = result.replace(/void\s+(\w+)\s*\(/g, 'public void $1(');
  result = result.replace(/static\s+(\w+)\s+(\w+)\s*\(/g, 'public static $1 $2(');
  
  // String methods
  result = result.replace(/\.length\(\)/g, '.Length');
  result = result.replace(/\.substr\s*\(/g, '.Substring(');
  
  // Access specifiers
  result = result.replace(/public:\s*/g, '');
  result = result.replace(/private:\s*/g, '');
  result = result.replace(/protected:\s*/g, '');
  
  return result;
}

// C# to Python Converter - Improved Version
function convertCSharpToPython(code) {
  let result = code;
  
  // Remove namespace
  result = result.replace(/namespace\s+\w+\s*{[\s\S]*?}/g, '');
  result = result.replace(/namespace\s+[^{]*{/g, '');
  
  // Remove using statements
  result = result.replace(/using\s+[^;]+;/g, '');
  
  // Remove braces and clean up
  let braceCount = 0;
  const lines = result.split('\n');
  let output = [];
  let indentLevel = 0;
  
  for (let line of lines) {
    const trimmed = line.trim();
    
    // Skip empty lines from namespace/using
    if (!trimmed || trimmed.match(/^(using|namespace)/)) {
      continue;
    }
    
    // Count braces to adjust indentation
    for (let char of trimmed) {
      if (char === '{') braceCount++;
      if (char === '}') {
        braceCount--;
        indentLevel = Math.max(0, indentLevel - 1);
      }
    }
    
    let cleanLine = trimmed.replace(/[{}]/g, '').trim();
    
    if (!cleanLine) continue;
    
    // Convert class
    if (cleanLine.match(/^(public|private|internal)?\s*class\s+\w+/)) {
      cleanLine = cleanLine.replace(/^(public|private|internal)?\s*class\s+(\w+).*/g, 'class $2:');
      indentLevel = 0;
    }
    // Convert method
    else if (cleanLine.match(/public\s+(void|int|string|bool)/)) {
      const methodMatch = cleanLine.match(/public\s+(\w+)\s+(\w+)\s*\(([^)]*)\)/);
      if (methodMatch) {
        const params = methodMatch[3] || '';
        cleanLine = `def ${methodMatch[2]}(self${params ? ', ' + params : ''}):`;
        indentLevel = 1;
      }
    }
    // Convert Console.WriteLine
    else if (cleanLine.includes('Console.WriteLine')) {
      cleanLine = cleanLine.replace(/Console\.WriteLine\s*\(([^)]+)\)/g, 'print($1)');
    }
    // Convert variable declarations
    else if (cleanLine.match(/^(int|string|bool|double|float)\s+\w+/)) {
      cleanLine = cleanLine.replace(/^(int|string|bool|double|float)\s+(\w+)\s*=?\s*(.*);?/g, '$2 = $3');
    }
    // Remove semicolons
    else {
      cleanLine = cleanLine.replace(/;$/, '');
    }
    
    // Add proper indentation
    const indent = '    '.repeat(indentLevel);
    output.push(indent + cleanLine);
    
    // Increase indent after class or def
    if (cleanLine.includes('class ') || cleanLine.includes('def ')) {
      indentLevel++;
    }
  }
  
  return output.join('\n');
}

// C++ to Python Converter
function convertCppToPython(code) {
  let result = code;
  
  // Remove includes
  result = result.replace(/#include[^\n]*\n/g, '');
  result = result.replace(/using\s+namespace[^\n]*\n/g, '');
  
  // Convert class
  result = result.replace(/class\s+(\w+)\s*{/g, 'class $1:');
  
  // Convert methods
  result = result.replace(/void\s+(\w+)\s*\(([^)]*)\)/g, '    def $1(self, $2):');
  result = result.replace(/int\s+(\w+)\s*\(([^)]*)\)/g, '    def $1(self, $2):');
  
  // Convert cout to print
  result = result.replace(/cout\s*<<\s*([^;]+)\s*<<\s*endl/g, '        print($1)');
  result = result.replace(/cout\s*<<\s*([^;]+);/g, '        print($1)');
  
  // Convert variables
  result = result.replace(/int\s+(\w+)\s*=\s*([^;]+);/g, '        $1 = $2');
  result = result.replace(/string\s+(\w+)\s*=\s*([^;]+);/g, '        $1 = $2');
  
  // Remove semicolons
  result = result.replace(/;/g, '');
  
  // Remove braces
  result = result.replace(/[{}]/g, '');
  
  return result;
}

// Python to C# Converter
function convertPythonToCSharp(code) {
  let result = code;
  
  // Add namespace and using
  result = 'using System;\n\nnamespace Program\n{\n    public class Program\n    {\n        ' + result;
  
  // Convert class
  result = result.replace(/class\s+(\w+):/g, 'public class $1\n        {');
  
  // Convert methods
  result = result.replace(/def\s+(\w+)\s*\(self[^)]*\):/g, 'public void $1()\n        {');
  result = result.replace(/def\s+(\w+)\s*\(self,\s*([^)]+)\):/g, 'public void $1($2)\n        {');
  
  // Convert print
  result = result.replace(/print\s*\(([^)]+)\)/g, 'Console.WriteLine($1);');
  
  // Convert variables
  result = result.replace(/(\w+)\s*=\s*(\d+)/g, 'int $1 = $2;');
  result = result.replace(/(\w+)\s*=\s*["']([^"']+)["']/g, 'string $1 = "$2";');
  
  // Add closing braces
  result += '\n        }\n    }\n}';
  
  return result;
}

// Python to C++ Converter
function convertPythonToCpp(code) {
  let result = code;
  
  // Add includes
  result = '#include <iostream>\n#include <string>\nusing namespace std;\n\n' + result;
  
  // Convert class
  result = result.replace(/class\s+(\w+):/g, 'class $1\n{');
  
  // Convert methods
  result = result.replace(/def\s+(\w+)\s*\(self[^)]*\):/g, '    void $1()\n    {');
  result = result.replace(/def\s+(\w+)\s*\(self,\s*([^)]+)\):/g, '    void $1($2)\n    {');
  
  // Convert print
  result = result.replace(/print\s*\(([^)]+)\)/g, '    cout << $1 << endl;');
  
  // Convert variables
  result = result.replace(/(\w+)\s*=\s*(\d+)/g, '    int $1 = $2;');
  result = result.replace(/(\w+)\s*=\s*["']([^"']+)["']/g, '    string $1 = "$2";');
  
  // Add closing braces
  result += '\n};';
  
  return result;
}

// Auto detect and convert
function autoDetectAndConvert(code) {
  if (code.includes('namespace') || code.includes('Console.WriteLine') || code.includes('public class')) {
    // C# detected
    return convertCSharpToCpp(code);
  } else if (code.includes('#include') || code.includes('std::cout') || code.includes('std::string') || code.includes('cout <<')) {
    // C++ detected
    return convertCppToCSharp(code);
  } else if (code.includes('def ') || code.includes('print(')) {
    // Python detected
    return convertPythonToCSharp(code);
  }
  return code;
}
