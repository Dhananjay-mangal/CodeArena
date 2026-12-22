export const LANGUAGES = [
  { value: "c", label: "C" },
  { value: "cpp", label: "C++" },
  { value: "java", label: "Java" },
  { value: "python", label: "Python" },
  { value: "javascript", label: "JavaScript" },
];

export const LANGUAGE_LABELS = Object.fromEntries(
  LANGUAGES.map((lang) => [lang.value, lang.label])
);

export const STARTER_TEMPLATES = {
  c: `#include <stdio.h>

int main(void) {
    int t;
    if (scanf("%d", &t) != 1) return 0;
    while (t--) {
        // Read test case input and print output
    }
    return 0;
}
`,
  cpp: `#include <iostream>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int t;
    if (!(cin >> t)) return 0;
    while (t--) {
        // Read test case input and print output
    }
    return 0;
}
`,
  java: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int t = sc.nextInt();
        while (t-- > 0) {
            // Read test case input and print output
        }
    }
}
`,
  python: `import sys


def solve():
    data = sys.stdin.read().split()
    if not data:
        return
    t = int(data[0])
    idx = 1
    for _ in range(t):
        # Parse test case from data[idx...] and print output
        pass


if __name__ == "__main__":
    solve()
`,
  javascript: `"use strict";
const fs = require("fs");

function solve() {
  const data = fs.readFileSync(0, "utf8").trim().split(/\\s+/);
  if (!data[0]) return;
  const t = Number(data[0]);
  let idx = 1;
  for (let i = 0; i < t; i++) {
    // Parse test case from data[idx...] and print output
  }
}

solve();
`,
};
