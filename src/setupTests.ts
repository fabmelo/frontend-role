/// <reference types="node" />
import '@testing-library/jest-dom'

// Polyfills necessários para libs que usam Web APIs em ambiente Node/JSDOM
// Usamos node:util para TextEncoder/TextDecoder e aplicamos apenas se ausentes
import { TextEncoder, TextDecoder } from 'util'

if (typeof globalThis.TextEncoder === 'undefined') {
  globalThis.TextEncoder = TextEncoder as unknown as typeof globalThis.TextEncoder
}

if (typeof globalThis.TextDecoder === 'undefined') {
  globalThis.TextDecoder = TextDecoder as unknown as typeof globalThis.TextDecoder
}