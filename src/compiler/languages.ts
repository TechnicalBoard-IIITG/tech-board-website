// One table for the editor, the server route and the tests. `band` and `tone`
// recolor the paper on /programming. How each one compiles is in run.ts.
export type Language = {
  id: string, name: string, version: string, band: string, tone: string, indent: string, starter: string
}

export const languages: Language[] = [
  { id: 'cpp', name: 'C++', version: 'GCC 14, C++23', band: '#e6f3e2', tone: '#1c5a2c', indent: '    ', starter: `#include <iostream>
#include <string>

int main() {
    std::string name;
    std::getline(std::cin, name);
    std::cout << "Hello, " << name << "\\n";
}
` },
  { id: 'c', name: 'C', version: 'GCC 14, C23', band: '#ebebfc', tone: '#443f9c', indent: '    ', starter: `#include <stdio.h>

int main(void) {
    char name[100] = "";
    scanf("%99[^\\n]", name);
    printf("Hello, %s\\n", name);
}
` },
  { id: 'go', name: 'Go', version: '1.27', band: '#dbf3f2', tone: '#085a5f', indent: '\t', starter: `package main

import (
	"bufio"
	"fmt"
	"os"
)

func main() {
	in := bufio.NewScanner(os.Stdin)
	in.Scan()
	fmt.Println("Hello, " + in.Text())
}
` },
  { id: 'rust', name: 'Rust', version: '1.101, 2024 edition', band: '#fbe9dc', tone: '#8a3a0c', indent: '    ', starter: `use std::io;

fn main() {
    let mut name = String::new();
    io::stdin().read_line(&mut name).unwrap();
    println!("Hello, {}", name.trim_end());
}
` },
  { id: 'python', name: 'Python', version: '3.13', band: '#f8f0c9', tone: '#665000', indent: '    ', starter: `name = input()
print("Hello, " + name)
` },
  { id: 'java', name: 'Java', version: 'OpenJDK 25', band: '#fde6e7', tone: '#9c1f33', indent: '    ', starter: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        String name = in.hasNextLine() ? in.nextLine() : "";
        System.out.println("Hello, " + name);
    }
}
` },
  { id: 'typescript', name: 'TypeScript', version: '7.1 on Node 24', band: '#deeefc', tone: '#0b4f8a', indent: '  ', starter: `import { readFileSync } from 'node:fs'

const name: string = readFileSync(0, 'utf8').split('\\n')[0]
console.log('Hello, ' + name)
` },
  { id: 'csharp', name: 'C#', version: '14 on .NET 10', band: '#f8e5f7', tone: '#7c2a7d', indent: '    ', starter: `string name = Console.ReadLine() ?? "";
Console.WriteLine("Hello, " + name);
` },
  { id: 'assembly', name: 'x86-64 Assembly', version: 'NASM on Linux', band: '#e9eae8', tone: '#3f4a50', indent: '    ', starter: `section .data
hello:  db "Hello, "
section .bss
name:   resb 100
section .text
global _start
_start:
    mov eax, 0          ; read(0, name, 100)
    mov edi, 0
    mov rsi, name
    mov edx, 100
    syscall
    mov rbx, rax        ; how many bytes arrived
    mov eax, 1          ; write(1, hello, 7)
    mov edi, 1
    mov rsi, hello
    mov edx, 7
    syscall
    mov eax, 1          ; write(1, name, rbx)
    mov edi, 1
    mov rsi, name
    mov rdx, rbx
    syscall
    mov eax, 60         ; exit(0)
    mov edi, 0
    syscall
` },
]

export const maxSource = 50_000
export const maxInput = 10_000

export type Outcome = {
  status: 'ok' | 'compile' | 'runtime' | 'time' | 'memory' | 'output'
  stdout: string
  stderr: string
  // The exit code of a program that stopped by itself.
  code: number
  ms: number
}
