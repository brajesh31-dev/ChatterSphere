import process from "node:process";
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()], base: process.env.PAGES_BUILD === "true" ? "/ChatterSphere/" : "/",
})
