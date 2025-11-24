/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html", // 根目录入口HTML
    "./index.tsx", // 根目录入口TSX
    "./App.tsx", // 根目录App组件
    "./components/**/*.{ts,tsx}", // components文件夹下的所有TS/TSX文件
    "./services/**/*.ts", // services文件夹下的所有TS文件（如果有Tailwind类名可保留，否则可移除）
  ],
  theme: {
    extend: {},
  },
  plugins: [],
};