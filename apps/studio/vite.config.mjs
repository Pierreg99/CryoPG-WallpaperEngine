import {defineConfig} from 'vite';
import {fileURLToPath} from 'node:url';
export default defineConfig({server:{port:5173,strictPort:true,fs:{allow:[fileURLToPath(new URL('../..',import.meta.url))]}},clearScreen:false});