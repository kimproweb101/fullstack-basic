``` [폴더생성]
mkdir -p src/api src/boot src/stores src/validations src/composables \
         src/router src/layouts \
         src/components/common src/components/auth src/components/user src/components/post \
         src/pages/auth src/pages/user src/pages/post src/pages/error
```


``` [step 1]
touch src/api/apiClient.js \
      src/api/authApi.js \
      src/api/emailApi.js \
      src/api/postApi.js \
      src/api/userApi.js \
      src/boot/axios.js \
      src/boot/navigationGuard.js
```

``` [step 2]
touch src/stores/authStore.js \
      src/validations/authValidation.js \
      src/validations/postValidation.js \
      src/validations/userValidation.js \
      src/composables/useAuth.js \
      src/composables/useEmail.js \
      src/composables/usePosts.js \
      src/composables/useUsers.js
```

``` [step 3]
touch src/stores/authStore.js \
      src/validations/authValidation.js \
      src/validations/postValidation.js \
      src/validations/userValidation.js \
      src/composables/useAuth.js \
      src/composables/useEmail.js \
      src/composables/usePosts.js \
      src/composables/useUsers.js
```

``` [step 4]
touch src/router/routes.js \
      src/router/index.js \
      src/layouts/MainLayout.vue \
      src/layouts/AuthLayout.vue \
      src/components/common/AppHeader.vue \
      src/components/common/AppFooter.vue \
      src/components/common/BasePagination.vue
```

``` [step 5]
touch src/components/auth/UserLoginForm.vue \
      src/components/auth/UserRegisterForm.vue \
      src/components/auth/EmailVerificationForm.vue \
      src/pages/auth/UserLoginPage.vue \
      src/pages/auth/UserRegisterPage.vue \
      src/components/user/UserProfileCard.vue \
      src/components/user/UserEditForm.vue \
      src/components/user/AdminUserTable.vue \
      src/pages/user/UserProfilePage.vue \
      src/pages/user/AdminUserListPage.vue
```

``` [step 6]
touch src/components/post/PostList.vue \
      src/components/post/PostDetail.vue \
      src/components/post/PostEditorForm.vue \
      src/components/post/PostCard.vue \
      src/pages/post/PostIndexPage.vue \
      src/pages/post/PostDetailPage.vue \
      src/pages/post/PostCreatePage.vue \
      src/pages/post/PostEditPage.vue \
      src/pages/error/ErrorNotFound.vue \
      src/pages/error/ErrorUnauthorized.vue
```

