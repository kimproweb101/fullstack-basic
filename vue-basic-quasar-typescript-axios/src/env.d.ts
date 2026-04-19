declare module '*.vue' {
  import type { DefineComponent } from 'vue';
  // {} 대신 Record<string, unknown>을, any 대신 unknown을 사용하여 엄격한 타입 규칙을 준수합니다.
  const component: DefineComponent<Record<string, unknown>, Record<string, unknown>, unknown>;
  export default component;
}

declare namespace NodeJS {
  interface ProcessEnv {
    NODE_ENV: string;
    VUE_ROUTER_MODE: 'hash' | 'history' | 'abstract' | undefined;
    VUE_ROUTER_BASE: string | undefined;
  }
}
