// src/stores/index.ts
import { store } from 'quasar/wrappers';
import { createPinia } from 'pinia';

export default store((/* { ssrContext } */) => {
  const pinia = createPinia();

  // 필요한 경우 여기에 Pinia 플러그인을 추가할 수 있습니다.
  // pinia.use(SomePlugin);

  return pinia;
});
