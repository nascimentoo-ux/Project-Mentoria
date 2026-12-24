import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  server: {
    host: '127.0.0.1',
    port: 45217,
    strictPort: true,
    open: false,
    watch: {
      usePolling: true,
      interval: 200,
    },
    hmr: {
      host: '127.0.0.1',
      port: 45217,
      clientPort: 45217,
    },
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:43126',
        changeOrigin: true,
      },
    },
  },
  preview: {
    host: '127.0.0.1',
    port: 45217,
    strictPort: true,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:43126',
        changeOrigin: true,
      },
    },
  },
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index-v2.html'),
        pagamentoDemo: resolve(__dirname, 'pagamento/demo.html'),
        pagamentoIniciar: resolve(__dirname, 'pagamento/iniciar.html'),
        pagamentoMock: resolve(__dirname, 'pagamento/mock-checkout.html'),
        pagamentoPendente: resolve(__dirname, 'pagamento/pendente.html'),
        pagamentoSucesso: resolve(__dirname, 'pagamento/sucesso.html'),
        pagamentoErro: resolve(__dirname, 'pagamento/erro.html'),
        pagamentoRetorno: resolve(__dirname, 'pagamento/retorno.html'),
        questionario: resolve(__dirname, 'questionario/index.html'),
      },
    },
  },
});
