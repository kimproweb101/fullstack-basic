<template>
  <footer class="app-footer">
    <div class="footer-content">
      <p>copyright &copy; codept</p>
    </div>
  </footer>
</template>

<style scoped>
.app-footer {
  border-top: 1px solid #e5e7eb;
  background-color: #f9fafb;
  padding: 2rem 0;
  margin-top: auto; /* 컨텐츠가 짧아도 하단에 고정되도록 */
}

.footer-content {
  text-align: center; /* 요구사항: 센터 정렬 */
  color: #6b7280;
  font-size: 0.875rem;
}

.footer-content p {
  margin: 0;
}
</style>