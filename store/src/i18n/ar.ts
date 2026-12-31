import type { ApiErrorCode } from '../api/client.ts'

export const ar = {
  documentTitle: 'كيلو وربع | لحمة بالكيلو',
  homeLink: 'كيلو وربع، الصفحة الرئيسية',

  catalogTitle: 'لحمتك بالكيلو',
  catalogIntro: 'اختار نوع اللحمة والتقطيعة. كل الأسعار دي للكيلو.',
  category: 'نوع اللحمة',
  variant: 'التقطيعة',
  all: 'الكل',
  shownProducts: 'عدد الأصناف',
  perKilo: 'للكيلو',
  soldOut: 'خلص',

  loading: 'بنحمّل…',
  loadErrorTitle: 'الصفحة ما فتحتش',
  loadErrorText: 'السيرفر مش بيرد دلوقتي. اتأكد من النت وجرّب تاني.',
  retry: 'حاول تاني',
  retrying: 'بنجرّب…',
  emptyTitle: 'مفيش أصناف دلوقتي',
  emptyText: 'بنجهّز الأصناف. ارجع بص علينا بعد شوية.',
  noResultsTitle: 'مفيش نتايج',
  noResultsText: 'مفيش صنف بنوع اللحمة والتقطيعة دول مع بعض.',
  clearFilters: 'امسح الفلاتر',

  notFoundTitle: 'الصفحة دي مش موجودة',
  notFoundText: 'ممكن الرابط يكون غلط أو قديم.',
  backHome: 'ارجع للرئيسية',

  loggedInAs: 'أهلاً',
  logIn: 'دخول',
  logOut: 'خروج',
  loginTitle: 'ادخل بحسابك',
  loggingIn: 'بندخّلك…',
  noAccount: 'لسه ما عندكش حساب؟',
  goToRegister: 'اعمل حساب',
  forgotPassword: 'نسيت كلمة السر؟ كلّم المحل، وهنعملك واحدة جديدة.',
  registerTitle: 'اعمل حساب',
  registerIntro: 'الحساب بيخليك تطلب وتتابع أوردراتك.',
  register: 'اعمل الحساب',
  registering: 'بنعمل الحساب…',
  haveAccount: 'عندك حساب؟',
  goToLogin: 'ادخل بيه',
  name: 'الاسم',
  email: 'الإيميل',
  phone: 'الموبايل',
  phoneHint: 'رقم مصري من 11 رقم، زي 01012345678. المندوب هيكلمك عليه.',
  password: 'كلمة السر',
  newPasswordHint: '8 حروف أو أرقام على الأقل.',

  errors: {
    invalid_credentials: 'الإيميل أو كلمة السر غلط. راجعهم وجرّب تاني.',
    unauthenticated: 'لازم تدخل بحسابك الأول.',
    too_many_attempts: 'محاولات كتير. استنى شوية، لحد ساعة، وجرّب تاني.',
    invalid_name: 'اكتب اسمك، لحد 80 حرف.',
    invalid_email: 'الإيميل ده مش مكتوب صح. راجعه.',
    invalid_phone: 'رقم الموبايل لازم يبقى 11 رقم وأوله 01.',
    invalid_password: 'كلمة السر لازم تبقى 8 حروف على الأقل، ومش طويلة أوي.',
    email_taken: 'الإيميل ده عليه حساب قبل كده. ادخل بيه.',
    unavailable: 'السيرفر مش بيرد دلوقتي. اتأكد من النت وجرّب تاني.',
    unexpected: 'حصلت مشكلة مش متوقعة. حدّث الصفحة وجرّب تاني.',
  } satisfies Record<ApiErrorCode, string>,
}

/** Every language has exactly these texts. A missing one stops the build. */
export type Texts = typeof ar
