import { boot } from 'quasar/wrappers';
import apiClient from '../api/apiClient';
import type { AxiosInstance } from 'axios';

// Vue 인스턴스 전역 속성에 대한 타입 선언 확장
declare module '@vue/runtime-core' {
  interface ComponentCustomProperties {
    $axios: AxiosInstance;
    $api: AxiosInstance;
  }
}

export default boot(({ app }) => {
  app.config.globalProperties.$axios = apiClient;
  app.config.globalProperties.$api = apiClient;
});
