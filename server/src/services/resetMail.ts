export type Language = 'ar' | 'en'

const texts = {
  ar: {
    dir: 'rtl',
    subject: 'كلمة سر جديدة لحسابك في كيلو وربع',
    intro: 'وصلنا طلب كلمة سر جديدة لحسابك. دوس على اللينك واكتبها:',
    button: 'اعمل كلمة سر جديدة',
    note: 'اللينك شغال لمدة ساعة ولمرة واحدة. لو مش إنت اللي طلبت، تجاهل الرسالة، وكلمة سرك هتفضل زي ما هي.',
  },
  en: {
    dir: 'ltr',
    subject: 'A new password for your Kilo w Rob3 account',
    intro: 'We were asked for a new password for your account. Open this link and choose one:',
    button: 'Choose a new password',
    note: 'The link works once, for one hour. If you did not ask for it, ignore this message and your password stays as it is.',
  },
}

/** Without the customer's name: anybody can register somebody else's email, and would choose what it says here. */
export function getResetMail(link: string, language: Language) {
  const { dir, subject, intro, button, note } = texts[language]
  return {
    subject,
    text: `${intro}\n\n${link}\n\n${note}\n`,
    html: `<!doctype html><html lang="${language}" dir="${dir}"><body style="font-family:Tahoma,Arial,sans-serif;font-size:16px;line-height:1.7;color:#1c2b2b">
<p>${intro}</p>
<p><a href="${link}" style="display:inline-block;padding:10px 24px;border-radius:8px;background:#a3123a;color:#fff;font-weight:bold;text-decoration:none">${button}</a></p>
<p>${note}</p>
</body></html>`,
  }
}
