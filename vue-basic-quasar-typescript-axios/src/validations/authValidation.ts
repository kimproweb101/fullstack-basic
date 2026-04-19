export const isRequired = (val: string | null): boolean | string =>
  (val !== null && val.trim() !== '') || '필수 입력 항목입니다.';

export const isValidEmail = (val: string): boolean | string => {
  const emailPattern =
    /^(?=[a-zA-Z0-9@._%+-]{6,254}$)[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return emailPattern.test(val) || '유효한 이메일 형식을 입력해주세요.';
};

export const isValidPassword = (val: string): boolean | string => {
  return (val && val.length >= 8) || '비밀번호는 8자리 이상이어야 합니다.';
};

export const isValidEmailCode = (val: string): boolean | string => {
  return (val && val.length === 6) || '6자리 인증번호를 입력해주세요.';
};
