import { useEffect, useState } from "react";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";

const codeSets = [
  {
    language: "javascript",
    code: `// JavaScript - Fetch Users API
async function fetchUsers() {
  try {
    const res = await fetch("https://jsonplaceholder.typicode.com/users");
    const data = await res.json();

    data.forEach(user => {
      console.log(\`\${user.id}. \${user.name} (\${user.email})\`);
    });

    console.log("\\nTotal Users:", data.length);
  } catch (err) {
    console.error("Error:", err);
  }
}

fetchUsers();`,
    output: `1. Leanne Graham (leanne@gmail.com)
2. Ervin Howell (ervin@gmail.com)
3. Clementine Bauch (clem@gmail.com)

Total Users: 10`
  },

  {
    language: "python",
    code: `# Python - Fibonacci Series
def fibonacci(n):
    a, b = 0, 1
    series = []

    for _ in range(n):
        series.append(a)
        a, b = b, a + b

    return series

result = fibonacci(10)

for i, val in enumerate(result):
    print(f"{i}: {val}")

print("\\nLength:", len(result))`,
    output: `0: 0
1: 1
2: 1
3: 2
4: 3
5: 5
6: 8
7: 13
8: 21
9: 34

Length: 10`
  },

  {
    language: "java",
    code: `// Java - Prime Numbers
class PrimeCheck {
  public static void main(String[] args) {

    int count = 0;

    for(int num = 2; num <= 20; num++) {
      boolean isPrime = true;

      for(int i = 2; i <= Math.sqrt(num); i++) {
        if(num % i == 0) {
          isPrime = false;
          break;
        }
      }

      if(isPrime) {
        System.out.println(num);
        count++;
      }
    }

    System.out.println("\\nTotal Primes: " + count);
  }
}`,
    output: `2
3
5
7
11
13
17
19

Total Primes: 8`
  },

  {
    language: "cpp",
    code: `// C++ - Sum of Array
#include <iostream>
using namespace std;

int main() {
    int arr[] = {10, 20, 30, 40, 50};
    int size = 5;
    int sum = 0;

    for(int i = 0; i < size; i++) {
        sum += arr[i];
        cout << "Adding: " << arr[i] << endl;
    }

    cout << "\\nTotal Sum = " << sum << endl;

    return 0;
}`,
    output: `Adding: 10
Adding: 20
Adding: 30
Adding: 40
Adding: 50

Total Sum = 150`
  }
];

function CodeAnimation() {
  const [index, setIndex] = useState(0);
  const [displayCode, setDisplayCode] = useState("");
  const [displayOutput, setDisplayOutput] = useState("");

  useEffect(() => {
    let charIndex = 0;
    setDisplayCode("");
    setDisplayOutput("");

    const code = codeSets[index].code;

    const typing = setInterval(() => {
      charIndex++;
      setDisplayCode(code.slice(0, charIndex)); // ✅ smooth typing

      if (charIndex >= code.length) {
        clearInterval(typing);

        // show output
        setTimeout(() => {
          setDisplayOutput(codeSets[index].output);
        }, 700);

        // switch to next code
        setTimeout(() => {
          setIndex((prev) => (prev + 1) % codeSets.length);
        }, 3000);
      }
    }, 10);

    return () => clearInterval(typing);
  }, [index]);

  return (
    <div className="w-full h-full flex flex-col justify-between text-white">

      {/* CODE */}
      <div>
        <div className="text-xs uppercase tracking-widest text-slate-400 mb-2">
          CODE
        </div>

        <div className="w-full h-[400px] overflow-hidden rounded-xl bg-black p-3 shadow-[0_0_20px_rgba(59,130,246,0.2)]">
          <SyntaxHighlighter
            language={codeSets[index].language}
            style={vscDarkPlus}
            showLineNumbers
            wrapLongLines={false}
            customStyle={{
              background: "black",
              width: "100%",
              height: "100%",
              margin: 0,
              padding: "12px",
              fontSize: "12.5px",
              lineHeight: "1.5",
              overflow: "hidden"
            }}
            codeTagProps={{
              style: {
                whiteSpace: "pre",
                wordBreak: "normal"
              }
            }}
          >
            {displayCode}
<span className="animate-pulse text-green-400">|</span>
          </SyntaxHighlighter>
        </div>
      </div>

      {/* OUTPUT */}
      <div className="mt-2">
        <div className="text-xs uppercase tracking-widest text-green-400 mb-2">
          OUTPUT
        </div>

        <div className="h-[140px] bg-black text-green-400 p-3 text-xs overflow-hidden rounded-xl">
          <pre className="whitespace-pre-wrap">{displayOutput}</pre>
        </div>
      </div>

    </div>
  );
}

export default CodeAnimation;