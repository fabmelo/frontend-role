/**
 * Tailwind configuration with brand colors as per design system (#E6D830 and #000000)
 */
module.exports = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          /**
           * Paleta baseada na logomarca (amarelo vibrante + preto carvão)
           * - primary: amarelo do escudo
           * - black: preto de textos/contornos
           * - surface: fundo claro neutro para melhor legibilidade em mobile
           * - accent: cinza escuro para ícones/linhas com menor ênfase
           */
          primary: '#E6D830',
          // Texto/base exatamente conforme especificação funcional
          black: '#000000',
          surface: '#F7F7F7',
          accent: '#2F2F2F',
        },
      },
    },
  },
  plugins: [],
}