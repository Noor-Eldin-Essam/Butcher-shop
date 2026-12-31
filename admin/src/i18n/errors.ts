import type { ApiErrorCode } from '../api/client.ts'

export const errorMessages: Record<ApiErrorCode, string> = {
  invalid_credentials: 'الإيميل أو كلمة السر غلط. راجعهم وجرّب تاني.',
  unauthenticated: 'لازم تدخل بحسابك الأول.',
  forbidden: 'الحساب ده مش حساب أدمن. لوحة الإدارة لصاحب المحل بس.',
  too_many_attempts: 'محاولات كتير غلط. استنى ربع ساعة وجرّب تاني.',
  unavailable: 'السيرفر مش بيرد دلوقتي. اتأكد من النت وجرّب تاني.',
  unexpected: 'حصلت مشكلة مش متوقعة. حدّث الصفحة وجرّب تاني.',
}
