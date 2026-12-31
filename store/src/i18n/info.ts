import type { Language } from './language.ts'

export const INFO_PAGES = ['delivery', 'privacy', 'contact'] as const
export type InfoPage = (typeof INFO_PAGES)[number]

type InfoTexts = { title: string; intro: string; sections: { title: string; paragraphs: string[] }[] }

/** What the shop promises its customers. The owner has to agree to every change here. */
export const infoTexts: Record<Language, Record<InfoPage, InfoTexts>> = {
  ar: {
    delivery: {
      title: 'التوصيل والاسترجاع',
      intro: 'إزاي أوردرك بيوصل، وتعمل إيه لو فيه مشكلة.',
      sections: [
        {
          title: 'قبل التوصيل',
          paragraphs: [
            'بنكلّمك نأكد الأوردر، وبعدها بنقطّع اللحمة ونوزنها. السعر النهائي على الوزن الفعلي، وبيظهر في صفحة الأوردر قبل ما يخرج.',
            'تقدر تلغي الأوردر من صفحته قبل ما المحل يأكده. بعد التأكيد، كلّم المحل.',
          ],
        },
        {
          title: 'وقت الاستلام',
          paragraphs: ['بص على اللحمة والمندوب معاك. لو مش زي ما طلبت، رجّعها معاه ومش هتدفع تمنها.'],
        },
        {
          title: 'بعد الاستلام',
          paragraphs: [
            'اللحمة أكل طازة، فما بترجعش لو غيّرت رأيك بعد ما استلمتها.',
            'لو لقيت فيها عيب، كلّمنا في نفس اليوم وسيبها في التلاجة. هنغيّرها أو نرجّعلك فلوسك.',
          ],
        },
        {
          title: 'رجوع الفلوس',
          paragraphs: ['لو دفعت بتحويل وليك فلوس، بنرجّعها على نفس الحساب اللي حوّلت منه.'],
        },
      ],
    },
    privacy: {
      title: 'الخصوصية',
      intro: 'إيه اللي بنعرفه عنك، وبنستخدمه في إيه.',
      sections: [
        {
          title: 'البيانات اللي عندنا',
          paragraphs: [
            'اسمك وإيميلك وموبايلك، والعناوين اللي طلبت عليها، وأوردراتك، وصورة إيصال التحويل لو بعتّها.',
            'كلمة سرك بتتخزن متشفّرة، ومحدش يقدر يقراها، ولا إحنا.',
          ],
        },
        {
          title: 'بنستخدمها في إيه؟',
          paragraphs: [
            'عشان نجهّز الأوردر ونوصّله ونكلّمك بخصوصه، ونبعتلك لينك لو نسيت كلمة السر. مش بنبعت إعلانات.',
          ],
        },
        {
          title: 'مين بيشوفها؟',
          paragraphs: [
            'المحل، والمندوب اللي بيوصّلك بياخد اسمك وعنوانك وموبايلك. مش بنبيع بياناتك ولا بنديها لحد للإعلانات.',
            'الموقع شغال على سيرفرات شركات استضافة وتخزين وبريد، وبياناتك بتعدّي عليها. النسخ الاحتياطية بتتشفّر قبل ما تتخزن.',
          ],
        },
        {
          title: 'على جهازك',
          paragraphs: ['بنحفظ على جهازك إنك داخل بحسابك، واللي في السلة. مفيش أدوات بتتبّعك.'],
        },
        { title: 'بياناتك', paragraphs: ['لو عايز تعرف بياناتك اللي عندنا أو تصلّحها، كلّم المحل.'] },
      ],
    },
    contact: {
      title: 'كلّمنا',
      intro: 'لو عندك سؤال عن أوردر أو صنف، كلّم المحل ومعاك رقم الأوردر.',
      sections: [],
    },
  },
  en: {
    delivery: {
      title: 'Delivery and returns',
      intro: 'How your order reaches you, and what to do if something is wrong.',
      sections: [
        {
          title: 'Before delivery',
          paragraphs: [
            'We call you to confirm the order, then cut and weigh the meat. The final price is for the actual weight, and is shown on the order page before the order leaves.',
            'You can cancel from the order page until the shop confirms the order. After that, call the shop.',
          ],
        },
        {
          title: 'When it arrives',
          paragraphs: ['Look at the meat while the driver is with you. If it is not what you ordered, send it back and do not pay for it.'],
        },
        {
          title: 'After it arrives',
          paragraphs: [
            'Meat is fresh food, so we cannot take it back if you change your mind after receiving it.',
            'If you find something wrong with it, call us the same day and keep it in the fridge. We will replace it or return your money.',
          ],
        },
        {
          title: 'Refunds',
          paragraphs: ['If you paid by transfer and we owe you money, we return it to the account you paid from.'],
        },
      ],
    },
    privacy: {
      title: 'Privacy',
      intro: 'What we know about you, and what we use it for.',
      sections: [
        {
          title: 'What we have',
          paragraphs: [
            'Your name, email and mobile number, the addresses you ordered to, your orders, and the picture of your transfer receipt if you sent one.',
            'Your password is stored scrambled. Nobody can read it, and neither can we.',
          ],
        },
        {
          title: 'What we use it for',
          paragraphs: [
            'To prepare and deliver your order, to call you about it, and to send you a link if you forget your password. We do not send advertising.',
          ],
        },
        {
          title: 'Who sees it',
          paragraphs: [
            'The shop, and the driver, who gets your name, address and mobile number. We do not sell your details or give them to anybody for advertising.',
            'The site runs on the servers of hosting, storage and email companies, and your details pass through them. Backups are encrypted before they are stored.',
          ],
        },
        {
          title: 'On your device',
          paragraphs: ['We keep on your device that you are logged in, and what is in your cart. Nothing here tracks you.'],
        },
        { title: 'Your details', paragraphs: ['To know which details we have, or to correct them, call the shop.'] },
      ],
    },
    contact: {
      title: 'Contact us',
      intro: 'For a question about an order or a product, call the shop and have your order number ready.',
      sections: [],
    },
  },
}
